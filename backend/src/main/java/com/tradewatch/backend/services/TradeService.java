package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.*;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Order;
import com.tradewatch.backend.models.OrderFMTS;
import com.tradewatch.backend.models.Price;
import com.tradewatch.backend.models.Trade;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class TradeService {
    private static final Logger log = LoggerFactory.getLogger(TradeService.class);

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final TradeMapper tradeMapper;
    private final OrderMapper orderMapper;
    private final AppUserMapper appUserMapper;
    private final TokenManager tokenManager;

    public TradeService(RestTemplate restTemplate,
            ObjectMapper objectMapper,
            TradeMapper tradeMapper,
            OrderMapper orderMapper,
            AppUserMapper appUserMapper,
            TokenManager tokenManager) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.tradeMapper = tradeMapper;
        this.orderMapper = orderMapper;
        this.appUserMapper = appUserMapper;
        this.tokenManager = tokenManager;
    }

    /**
     * Fetches the list of instrument prices from the FMTS service.
     */
    public Optional<List<Price>> getPrices() {
        String url = "http://localhost:3000/fmts/trades/prices";
        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    String.class);

            String json = response.getBody();
            List<Price> prices = objectMapper.readValue(json, new TypeReference<List<Price>>() {
            });
            log.info("Prices fetched: {}", prices);
            return Optional.ofNullable(prices);

        } catch (Exception e) {
            log.error("Error fetching prices", e);
            return Optional.empty();
        }
    }

    /**
     * Executes a trade by calling the FMTS service.
     */
    @Transactional
    public ResponseEntity<?> executeTrade(OrderFMTS orderRequest) {
        try {
            String clientId = orderRequest.getClientId();
            String token = tokenManager.getToken(clientId);
            if (token == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Session expired. Please login again.");
            }

            Optional<List<Price>> priceListOpt = getPrices();
            if (priceListOpt.isEmpty()) {
                return ResponseEntity.status(500).body("Failed to fetch instrument prices");
            }

            List<Price> prices = priceListOpt.get();
            Price instrumentPrice = prices.stream()
                    .filter(p -> p.getInstrument() != null &&
                            p.getInstrument().getInstrumentId().equals(orderRequest.getInstrumentId()))
                    .findFirst()
                    .orElse(null);

            if (instrumentPrice == null) {
                return ResponseEntity.badRequest().body("Instrument not found");
            }

            BigDecimal minQuantity = instrumentPrice.getInstrument().getMinQuantity();
            BigDecimal maxQuantity = instrumentPrice.getInstrument().getMaxQuantity();
            BigDecimal quantity = orderRequest.getQuantity();
            String direction = orderRequest.getDirection();

            if ("B".equals(direction) &&
                    (quantity.compareTo(minQuantity) < 0 || quantity.compareTo(maxQuantity) > 0)) {
                return ResponseEntity.badRequest().body("Quantity not within min/max range");
            }

            if ("S".equals(direction)) {
                List<Trade> pastTrades = tradeMapper.findTradesByClientId(orderRequest.getClientId());
                BigDecimal currentHoldings = pastTrades.stream()
                        .filter(t -> t.getInstrumentId().equals(orderRequest.getInstrumentId()))
                        .map(t -> "B".equals(t.getDirection()) ? t.getQuantity() : t.getQuantity().negate())
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

                if (quantity.compareTo(currentHoldings) > 0) {
                    return ResponseEntity.badRequest().body("Insufficient holdings to sell");
                }
            }

            AppUser user = appUserMapper.findByClientId(orderRequest.getClientId());
            BigDecimal totalCost = orderRequest.getTargetPrice().multiply(quantity);
            BigDecimal balance = appUserMapper.getBalance(orderRequest.getClientId());

            if ("B".equals(direction) && balance.compareTo(totalCost) < 0) {
                return ResponseEntity.badRequest().body("Insufficient balance");
            }

            Order order = new Order();
            order.setOrderId(orderRequest.getOrderId());
            order.setInstrumentId(orderRequest.getInstrumentId());
            order.setQuantity(orderRequest.getQuantity());
            order.setTargetPrice(orderRequest.getTargetPrice());
            order.setDirection(orderRequest.getDirection());
            order.setClientId(orderRequest.getClientId());

            orderMapper.insertOrder(order);

            // ---- Call FMTS trade endpoint with token ----
            String tradeUrl = "http://localhost:3000/fmts/trades/trade";
            orderRequest.setToken(token);
            HttpEntity<OrderFMTS> entity = new HttpEntity<>(orderRequest);
            String rawResponse = restTemplate.postForObject(tradeUrl, entity, String.class);

            if (rawResponse == null || rawResponse.equals("null")) {
                return ResponseEntity.badRequest().body("Price difference too high");
            }

            Trade trade = objectMapper.readValue(rawResponse, Trade.class);

            if (trade != null && trade.getTradeId() != null) {
                trade.setOrderId(orderRequest.getOrderId());
                tradeMapper.insertTrade(trade);
                if ("B".equals(direction)) {
                    user.setBalance(balance.subtract(totalCost));
                } else {
                    user.setBalance(balance.add(totalCost));
                }
                appUserMapper.updateBalance(orderRequest.getClientId(), user.getBalance());
                return ResponseEntity.ok(trade);
            } else {
                return ResponseEntity.status(202).build();
            }

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_ACCEPTABLE) {
                String clientId = orderRequest.getClientId();
                tokenManager.clearToken(clientId);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Session expired. Please login again.");
            }
            return ResponseEntity.status(e.getStatusCode()).build();
        } catch (Exception e) {
            log.error("Error executing trade", e);
            return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
        }
    }

    @Transactional
    public void saveTrade(Trade trade) {
        tradeMapper.insertTrade(trade);
    }

    @Transactional
    public void saveOrder(Order order) {
        orderMapper.insertOrder(order);
    }

    public void addToWatchlist(String clientId, String instrumentId) {
        if (tradeMapper.existsInWatchlist(clientId, instrumentId) > 0) {
            throw new IllegalArgumentException("Instrument already in watchlist");
        }
        tradeMapper.insertWatchlist(clientId, instrumentId);
    }

    public List<String> getWatchlist(String clientId) {
        return tradeMapper.getWatchlist(clientId);
    }
    public void removeFromWatchlist(String clientId, String instrumentId) {
    if (tradeMapper.existsInWatchlist(clientId, instrumentId) == 0) {
        throw new IllegalArgumentException("Instrument not in watchlist");
    }
    tradeMapper.deleteFromWatchlist(clientId, instrumentId);
}

}
