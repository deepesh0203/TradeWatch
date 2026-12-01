package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.PortfolioMapper;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Trade;
import com.tradewatch.backend.models.Order;
import com.tradewatch.backend.mappers.OrderMapper;
import com.tradewatch.backend.dtos.HoldingDTO;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import java.math.BigDecimal;
import java.util.*;

@Service
public class PortfolioService {
    // Helper: Calculate gain/loss for a trade
    private BigDecimal calculateGainLoss(Trade trade, OrderMapper orderMapper) {
        BigDecimal execPrice = trade.getExecutionPrice();
        BigDecimal qty = trade.getQuantity();
        BigDecimal targetPrice = BigDecimal.ZERO;
        if (trade.getOrderId() != null) {
            Order order = orderMapper.findByOrderId(trade.getOrderId());
            if (order != null && order.getTargetPrice() != null) {
                targetPrice = order.getTargetPrice();
            }
        }
        if ("B".equalsIgnoreCase(trade.getDirection())) {
            return targetPrice.subtract(execPrice).multiply(qty);
        } else if ("S".equalsIgnoreCase(trade.getDirection())) {
            return execPrice.subtract(targetPrice).multiply(qty);
        }
        return BigDecimal.ZERO;
    }

    // Helper: Update net quantity for a trade
    private BigDecimal updateNetQty(BigDecimal currentQty, Trade trade) {
        BigDecimal qty = trade.getQuantity();
        if ("B".equalsIgnoreCase(trade.getDirection())) {
            return currentQty.add(qty);
        } else if ("S".equalsIgnoreCase(trade.getDirection())) {
            return currentQty.subtract(qty);
        }
        return currentQty;
    }

    // Helper: Insert or update summary
    private void upsertSummary(AppUser user, String clientId, BigDecimal initialInvestment, BigDecimal netWorth, BigDecimal totalGainLoss) {
        if (user == null) {
            user = new AppUser();
            user.setClientId(clientId);
            user.setBalance(initialInvestment);
            user.setNetWorth(netWorth);
            user.setOverallGains(totalGainLoss);
            mapper.insertSummary(user);
        } else {
            user.setNetWorth(netWorth);
            user.setOverallGains(totalGainLoss);
            mapper.updateSummary(user);
        }
    }

    private final PortfolioMapper mapper;
    private final OrderMapper orderMapper;
    private final ObjectMapper objectMapper = new ObjectMapper();
    @SuppressWarnings("unused")
    private final WebClient webClient;

    @Value("${fmts.instruments.url:http://localhost:3000/fmts/trades/instruments}")
    private String fmtsInstrumentsUrl;

    public PortfolioService(PortfolioMapper mapper, OrderMapper orderMapper) {
        this.mapper = mapper;
        this.orderMapper = orderMapper;
        this.webClient = WebClient.builder().baseUrl("http://localhost:3000").build();
    }

    // Compute and update portfolio summary
    public AppUser computeAndUpdatePortfolio(String clientId) {
        List<Trade> trades = mapper.getTradesByClientId(clientId);

        BigDecimal holdingsValue = BigDecimal.ZERO;
        Map<String, BigDecimal> instrumentQty = new HashMap<>();
        Map<String, BigDecimal> instrumentLatestPrice = new HashMap<>();
        BigDecimal totalGainLoss = BigDecimal.ZERO;
        BigDecimal initialInvestment = BigDecimal.valueOf(10000); // Default initial investment

        for (Trade trade : trades) {
            String instrumentId = trade.getInstrumentId();
            // Gain/Loss calculation
            BigDecimal gainLoss = calculateGainLoss(trade, orderMapper);
            totalGainLoss = totalGainLoss.add(gainLoss);

            // Holdings calculation
            BigDecimal netQty = instrumentQty.getOrDefault(instrumentId, BigDecimal.ZERO);
            netQty = updateNetQty(netQty, trade);
            instrumentQty.put(instrumentId, netQty);
            instrumentLatestPrice.put(instrumentId, trade.getExecutionPrice()); // assumes latest trade has latest price
        }

        for (Map.Entry<String, BigDecimal> entry : instrumentQty.entrySet()) {
            String instrumentId = entry.getKey();
            BigDecimal qty = entry.getValue();
            BigDecimal price = instrumentLatestPrice.getOrDefault(instrumentId, BigDecimal.ZERO);
            if (qty.compareTo(BigDecimal.ZERO) > 0) {
                holdingsValue = holdingsValue.add(qty.multiply(price));
            }
        }

        AppUser user = mapper.getSummaryByClientId(clientId);
        BigDecimal balance = user != null ? user.getBalance() : initialInvestment;
        // netWorth = holdingsValue + balance + gain/loss
        BigDecimal netWorth = holdingsValue.add(balance);

        upsertSummary(user, clientId, initialInvestment, netWorth, totalGainLoss);

        // Optionally, set overallReturns in user if AppUser has such a field
        
        return user;
    }

    // Return trades for holdings table
    public List<Trade> getHoldingsByClientId(String clientId) {
        return mapper.getTradesByClientId(clientId);
    }

    public AppUser getSummaryByClientId(String clientId) {
        return mapper.getSummaryByClientId(clientId);
    }

    public List<HoldingDTO> getHoldingsWithDescription(String clientId) {
        List<Trade> trades = mapper.getTradesByClientId(clientId);

        // Aggregate quantity and average buy price by instrumentId
        Map<String, BigDecimal> instrumentQty = new HashMap<>();
        Map<String, BigDecimal> instrumentExecPrice = new HashMap<>(); // latest price
        Map<String, BigDecimal> instrumentBuyQty = new HashMap<>();
        Map<String, BigDecimal> instrumentBuyTotal = new HashMap<>();

        for (Trade trade : trades) {
            String instrumentId = trade.getInstrumentId();
            BigDecimal qty = trade.getQuantity();
            BigDecimal execPrice = trade.getExecutionPrice();

            if ("B".equalsIgnoreCase(trade.getDirection())) {
                instrumentQty.put(instrumentId, instrumentQty.getOrDefault(instrumentId, BigDecimal.ZERO).add(qty));
                instrumentBuyQty.put(instrumentId, instrumentBuyQty.getOrDefault(instrumentId, BigDecimal.ZERO).add(qty));
                instrumentBuyTotal.put(instrumentId, instrumentBuyTotal.getOrDefault(instrumentId, BigDecimal.ZERO).add(execPrice.multiply(qty)));
            } else if ("S".equalsIgnoreCase(trade.getDirection())) {
                instrumentQty.put(instrumentId, instrumentQty.getOrDefault(instrumentId, BigDecimal.ZERO).subtract(qty));
            }
            instrumentExecPrice.put(instrumentId, execPrice); // latest price
        }

        List<HoldingDTO> holdings = new ArrayList<>();
        for (Map.Entry<String, BigDecimal> entry : instrumentQty.entrySet()) {
            String instrumentId = entry.getKey();
            BigDecimal quantity = entry.getValue();
            if (quantity.compareTo(BigDecimal.ZERO) <= 0) continue; // skip non-positive holdings

            // Fetch instrument description from FMTS server
            String description = fetchInstrumentDescription(instrumentId);
            BigDecimal executionPrice = instrumentExecPrice.get(instrumentId); // latest price

            // Calculate average buy price
            BigDecimal avgBuyPrice = BigDecimal.ZERO;
            if (instrumentBuyQty.containsKey(instrumentId) && instrumentBuyQty.get(instrumentId).compareTo(BigDecimal.ZERO) > 0) {
                avgBuyPrice = instrumentBuyTotal.get(instrumentId).divide(instrumentBuyQty.get(instrumentId), 6, java.math.RoundingMode.HALF_UP);
            }

            // Calculate gain/loss percent
            BigDecimal gainLossPercent = BigDecimal.ZERO;
            if (avgBuyPrice.compareTo(BigDecimal.ZERO) > 0) {
                gainLossPercent = executionPrice.subtract(avgBuyPrice)
                        .divide(avgBuyPrice, 6, java.math.RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100));
            }

            HoldingDTO dto = new HoldingDTO();
            dto.setInstrumentId(instrumentId);
            dto.setInstrumentDescription(description);
            dto.setQuantity(quantity);
            dto.setExecutionPrice(executionPrice); // now correctly set
            dto.setGainLossPercent(gainLossPercent);
            holdings.add(dto);
        }
        return holdings;
    }

    String fetchInstrumentDescription(String instrumentId) {
        try {
            String encodedId = URLEncoder.encode(instrumentId, StandardCharsets.UTF_8.toString());
            String url = fmtsInstrumentsUrl + "?instrumentId=" + encodedId;

            String responseBody = WebClient.create()
                    .get()
                    .uri(url)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            if (responseBody == null || responseBody.isEmpty()) {
                return "";
            }

            JsonNode node = objectMapper.readTree(responseBody);

            if (node.isArray()) {
                return handleArrayNode(node, instrumentId);
            }

            if (node.isObject()) {
                return handleObjectNode(node, instrumentId);
            }

            return "";
        } catch (Exception e) {
            // log error if needed
            return "";
        }
    }

    private String handleArrayNode(JsonNode node, String instrumentId) {
        for (JsonNode instrument : node) {
            if (instrument.has("instrumentId") && instrument.get("instrumentId").asText().equals(instrumentId)) {
                return extractDescription(instrument);
            }
        }
        // fallback to first element if exact match not found
        if (node.size() > 0) {
            return extractDescription(node.get(0));
        }
        return "";
    }

    private String handleObjectNode(JsonNode node, String instrumentId) {
        if (node.has("instrumentId") && node.get("instrumentId").asText().equals(instrumentId)) {
            return extractDescription(node);
        }
        // If instrumentId not present or doesn't match, try direct field
        return extractDescription(node);
    }

    // Helper method to extract instrument description from a JsonNode
    private String extractDescription(JsonNode instrumentNode) {
        if (instrumentNode == null) return "";
        if (instrumentNode.has("instrumentDescription")) {
            return instrumentNode.get("instrumentDescription").asText();
        }
        return "";
    }
}