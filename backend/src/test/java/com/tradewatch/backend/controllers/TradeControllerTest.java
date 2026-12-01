package com.tradewatch.backend.controllers;
import com.tradewatch.backend.models.*;
import com.tradewatch.backend.services.TradeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import java.math.BigDecimal;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class TradeControllerTest {

    private TradeController tradeController;

    @BeforeEach
    void setUp() {
        TradeService fakeService = new TradeService(null, null, null, null, null, null) {

            @Override
            public Optional<List<Price>> getPrices() {
                Price price = new Price();
                Instruments instrument = new Instruments();
                instrument.setInstrumentId("ABC123");
                instrument.setMinQuantity(BigDecimal.ONE);
                instrument.setMaxQuantity(BigDecimal.valueOf(100));

                price.setInstrument(instrument);
                price.setAskPrice(100.0);
                price.setBidPrice(99.0);
                return Optional.of(List.of(price));
            }

            @Override
            public ResponseEntity<?> executeTrade(OrderFMTS orderRequest) {
                if ("INVALID".equals(orderRequest.getInstrumentId())) {
                    return ResponseEntity.badRequest().body("Instrument not found");
                }
                if ("expiredClient".equals(orderRequest.getClientId())) {
                    return ResponseEntity.status(401).body("Session expired");
                }
                if ("S".equals(orderRequest.getDirection()) && orderRequest.getQuantity().intValue() > 10) {
                    return ResponseEntity.badRequest().body("Insufficient holdings");
                }
                if ("B".equals(orderRequest.getDirection()) && orderRequest.getQuantity().intValue() > 50) {
                    return ResponseEntity.badRequest().body("Insufficient balance");
                }

                Trade trade = new Trade();
                trade.setTradeId(UUID.randomUUID().toString());
                trade.setOrderId(orderRequest.getOrderId());
                trade.setInstrumentId(orderRequest.getInstrumentId());
                trade.setDirection(orderRequest.getDirection());
                trade.setQuantity(orderRequest.getQuantity());

                return ResponseEntity.ok(trade);
            }
        };

        tradeController = new TradeController(fakeService);
    }

    // ---------- Tests for getPrices() ----------
    @Test
    void testGetPrices_Positive() {
        Optional<List<Price>> prices = tradeController.getPrices();
        assertTrue(prices.isPresent());
        assertEquals("ABC123", prices.get().get(0).getInstrument().getInstrumentId());
    }

    @Test
    void testGetPrices_Empty() {
        TradeService emptyService = new TradeService(null, null, null, null, null, null) {
            @Override
            public Optional<List<Price>> getPrices() {
                return Optional.of(Collections.emptyList());
            }
        };
        tradeController = new TradeController(emptyService);

        Optional<List<Price>> prices = tradeController.getPrices();
        assertTrue(prices.isPresent());
        assertTrue(prices.get().isEmpty());
    }

    // ---------- Tests for executeTrade() ----------
    @Test
    void testExecuteTrade_Positive() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.valueOf(10));
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("B");
        order.setClientId("client1");
        order.setOrderId("ord1");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof Trade);
    }

    @SuppressWarnings("null")
    @Test
    void testExecuteTrade_InvalidInstrument() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("INVALID");
        order.setQuantity(BigDecimal.valueOf(5));
        order.setTargetPrice(BigDecimal.valueOf(50));
        order.setDirection("B");
        order.setClientId("client2");
        order.setOrderId("ord2");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Instrument not found"));
    }

    @SuppressWarnings("null")
    @Test
    void testExecuteTrade_InsufficientBalance() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.valueOf(100)); // too high
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("B");
        order.setClientId("client3");
        order.setOrderId("ord3");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Insufficient balance"));
    }

    @SuppressWarnings("null")
    @Test
    void testExecuteTrade_InsufficientHoldings() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.valueOf(20)); // more than allowed
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("S");
        order.setClientId("client4");
        order.setOrderId("ord4");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Insufficient holdings"));
    }

    @SuppressWarnings("null")
    @Test
    void testExecuteTrade_TokenExpired() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.valueOf(10));
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("B");
        order.setClientId("expiredClient");
        order.setOrderId("ord5");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(401, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Session expired"));
    }

    @Test
    void testExecuteTrade_QuantityAtMin() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.ONE); // min quantity
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("B");
        order.setClientId("client6");
        order.setOrderId("ord6");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(200, response.getStatusCode().value());
    }

    @Test
    void testExecuteTrade_QuantityAtMax() {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.valueOf(50)); // max allowed by fake service
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection("B");
        order.setClientId("client7");
        order.setOrderId("ord7");

        ResponseEntity<?> response = tradeController.executeTrade(order);
        assertEquals(200, response.getStatusCode().value());
    }

    // ---------- Tests for addToWatchlist() ----------
    @SuppressWarnings("null")
    @Test
    void testAddToWatchlist_Success() {
        Map<String, String> payload = new HashMap<>();
        payload.put("clientId", "client1");
        payload.put("instrumentId", "ABC123");

        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public void addToWatchlist(String clientId, String instrumentId) {
                // Simulate successful addition
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<Map<String, String>> response = tradeController.addToWatchlist(payload);
        assertEquals(200, response.getStatusCode().value());
        assertEquals("Instrument added successfully", response.getBody().get("message"));
    }

    @SuppressWarnings("null")
    @Test
    void testAddToWatchlist_InvalidClientId() {
        Map<String, String> payload = new HashMap<>();
        payload.put("clientId", "");
        payload.put("instrumentId", "ABC123");

        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public void addToWatchlist(String clientId, String instrumentId) {
                throw new IllegalArgumentException("Invalid clientId");
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<Map<String, String>> response = tradeController.addToWatchlist(payload);
        assertEquals(400, response.getStatusCode().value());
        assertEquals("Invalid clientId", response.getBody().get("message"));
    }

    // ---------- Tests for getWatchlist() ----------
    @SuppressWarnings("null")
    @Test
    void testGetWatchlist_Empty() {
        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public List<String> getWatchlist(String clientId) {
                return Collections.emptyList();
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<List<String>> response = tradeController.getWatchlist("client1");
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().isEmpty());
    }

    @SuppressWarnings("null")
    @Test
    void testGetWatchlist_Populated() {
        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public List<String> getWatchlist(String clientId) {
                return List.of("ABC123", "XYZ456");
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<List<String>> response = tradeController.getWatchlist("client1");
        assertEquals(200, response.getStatusCode().value());
        assertEquals(2, response.getBody().size());
        assertTrue(response.getBody().contains("ABC123"));
        assertTrue(response.getBody().contains("XYZ456"));
    }

    // ---------- Tests for removeFromWatchlist() ----------
    @SuppressWarnings("null")
    @Test
    void testRemoveFromWatchlist_Success() {
        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public void removeFromWatchlist(String clientId, String instrumentId) {
                // Simulate successful removal
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<Map<String, String>> response = tradeController.removeFromWatchlist("client1", "ABC123");
        assertEquals(200, response.getStatusCode().value());
        assertEquals("Instrument removed successfully", response.getBody().get("message"));
    }

    @SuppressWarnings("null")
    @Test
    void testRemoveFromWatchlist_InvalidInstrumentId() {
        TradeService mockService = new TradeService(null, null, null, null, null, null) {
            @Override
            public void removeFromWatchlist(String clientId, String instrumentId) {
                throw new IllegalArgumentException("Invalid instrumentId");
            }
        };
        tradeController = new TradeController(mockService);

        ResponseEntity<Map<String, String>> response = tradeController.removeFromWatchlist("client1", "INVALID");
        assertEquals(400, response.getStatusCode().value());
        assertEquals("Invalid instrumentId", response.getBody().get("message"));
    }
}
