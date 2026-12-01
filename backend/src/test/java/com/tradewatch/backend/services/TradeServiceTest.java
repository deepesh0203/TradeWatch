package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.AppUserMapper;
import com.tradewatch.backend.mappers.OrderMapper;
import com.tradewatch.backend.mappers.TradeMapper;
import com.tradewatch.backend.models.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class TradeServiceTest {

    private TradeService tradeService;
    private TradeMapper tradeMapper;
    private OrderMapper orderMapper;
    private AppUserMapper appUserMapper;
    private RestTemplate restTemplate;
    private ObjectMapper objectMapper;
    private TokenManager tokenManager;

    private static final String DEFAULT_PRICE_JSON = """
            [
              {
                "askPrice": 100.0,
                "bidPrice": 99.0,
                "priceTimestamp": "2025-09-06T12:00:00Z",
                "instrument": {
                  "instrumentId": "ABC123",
                  "minQuantity": 1,
                  "maxQuantity": 50
                }
              }
            ]
            """;

    private static final String LARGE_MAX_PRICE_JSON = """
            [
              {
                "askPrice": 100.0,
                "bidPrice": 99.0,
                "priceTimestamp": "2025-09-06T12:00:00Z",
                "instrument": {
                  "instrumentId": "ABC123",
                  "minQuantity": 1,
                  "maxQuantity": 5000
                }
              }
            ]
            """;

    @BeforeEach
    void setUp() {
        tradeMapper = mock(TradeMapper.class);
        orderMapper = mock(OrderMapper.class);
        appUserMapper = mock(AppUserMapper.class);
        restTemplate = mock(RestTemplate.class);
        objectMapper = mock(ObjectMapper.class);
        tokenManager = mock(TokenManager.class);
        tradeService = new TradeService(restTemplate, objectMapper, tradeMapper, orderMapper, appUserMapper,
                tokenManager);
    }

    private Price defaultPrice() {
        Instruments instr = new Instruments();
        instr.setInstrumentId("ABC123");
        instr.setMinQuantity(BigDecimal.ONE);
        instr.setMaxQuantity(BigDecimal.valueOf(50));
        Price price = new Price();
        price.setInstrument(instr);
        price.setAskPrice(100);
        price.setBidPrice(99);
        return price;
    }

    private AppUser mockUser() {
        AppUser user = new AppUser();
        user.setBalance(BigDecimal.valueOf(10000));
        return user;
    }

    private OrderFMTS createOrder(String direction, BigDecimal quantity, String clientId, String orderId) {
        OrderFMTS order = new OrderFMTS();
        order.setInstrumentId("ABC123");
        order.setQuantity(quantity);
        order.setTargetPrice(BigDecimal.valueOf(100));
        order.setDirection(direction);
        order.setClientId(clientId);
        order.setOrderId(orderId);
        return order;
    }

    @SuppressWarnings("unchecked")
    private void mockPriceResponse(String json, Price price) throws Exception {
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok(json));
        when(objectMapper.readValue(anyString(), any(TypeReference.class)))
                .thenReturn(List.of(price));
    }

    private void mockUser(AppUser user) {
        when(appUserMapper.findByClientId(anyString())).thenReturn(user);
        when(appUserMapper.getBalance(anyString())).thenReturn(user.getBalance());
    }

    @Test
    void getNonEmptyPriceList() throws Exception {
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);

        Optional<List<Price>> prices = tradeService.getPrices();
        assertTrue(prices.isPresent());
        assertEquals("ABC123", prices.get().get(0).getInstrument().getInstrumentId());
    }

    @Test
    void getEmptyPriceList() throws Exception {
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenThrow(new RuntimeException("error"));
        Optional<List<Price>> prices = tradeService.getPrices();
        assertTrue(prices.isEmpty());
    }

    @Test
    void getPricesThrowsException() throws Exception {
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenThrow(new RuntimeException("unexpected"));
        Optional<List<Price>> prices = tradeService.getPrices();
        assertFalse(prices.isPresent() && prices.get() != null);
    }

    @SuppressWarnings("unchecked")
    @Test
    void getMultiplePricesList() throws Exception {
        Instruments instr = new Instruments();
        instr.setInstrumentId("XYZ789");
        instr.setMinQuantity(BigDecimal.ONE);
        instr.setMaxQuantity(BigDecimal.valueOf(100));
        Price price2 = new Price();
        price2.setInstrument(instr);
        price2.setAskPrice(200);
        price2.setBidPrice(190);

        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok(DEFAULT_PRICE_JSON));
        when(objectMapper.readValue(anyString(), any(TypeReference.class)))
                .thenReturn(List.of(defaultPrice(), price2));

        Optional<List<Price>> prices = tradeService.getPrices();
        assertTrue(prices.isPresent());
        assertEquals(2, prices.get().size());
    }

    @Test
    void returnsEmptyPriceWhenNullBodyIsPassed() throws Exception {
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok(null));

        Optional<List<Price>> prices = tradeService.getPrices();
        assertTrue(prices.isEmpty());
    }

    @SuppressWarnings("unchecked")
    @Test
    void returnsEmptyPriceWhenInvalidJsonIsPassed() throws Exception {
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok("{invalid}"));
        when(objectMapper.readValue(anyString(), any(TypeReference.class)))
                .thenThrow(new RuntimeException("JSON parse error"));

        Optional<List<Price>> prices = tradeService.getPrices();
        assertTrue(prices.isEmpty());
    }

    @Test
    void tradeExecutionSuccessCondition() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken("mockClient")).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        doNothing().when(tradeMapper).insertTrade(any());
        doNothing().when(appUserMapper).updateBalance(anyString(), any());

        Trade trade = new Trade();
        trade.setTradeId("T1");
        trade.setOrderId("ord1");
        when(objectMapper.readValue(anyString(), eq(Trade.class))).thenReturn(trade);
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenReturn("{\"tradeId\":\"T1\"}");

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody() instanceof Trade);
    }

    @SuppressWarnings("null")
    @Test
    void instrumentNotFoundWhenExecutingTrade() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        price.getInstrument().setInstrumentId("XYZ999"); // not matching
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Instrument not found"));
    }

    @SuppressWarnings("null")
    @Test
    void fetchPriceFailedWhenExecutingTrade() {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        when(restTemplate.exchange(anyString(), any(), any(), eq(String.class)))
                .thenThrow(new RuntimeException("fail"));
        mockUser(mockUser());

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(500, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Failed to fetch instrument prices"));
    }

    @SuppressWarnings("null")
    @Test
    void returnsErrorMsgWhenPriceDiffIsGreater() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        doNothing().when(tradeMapper).insertTrade(any());
        doNothing().when(appUserMapper).updateBalance(anyString(), any());
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenReturn(null);

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Price difference too high"));
    }

    @Test
    void tradeResponseNull() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        doNothing().when(tradeMapper).insertTrade(any());
        doNothing().when(appUserMapper).updateBalance(anyString(), any());
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenReturn("{}");
        when(objectMapper.readValue(anyString(), eq(Trade.class))).thenReturn(null);

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(202, response.getStatusCode().value());
    }

    @SuppressWarnings("null")
    @Test
    void testExecuteTrade_HttpClientErrorException() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        doNothing().when(tradeMapper).insertTrade(any());
        doNothing().when(appUserMapper).updateBalance(anyString(), any());
        // Simulate HttpClientErrorException
        org.springframework.web.client.HttpClientErrorException ex = new org.springframework.web.client.HttpClientErrorException(
                HttpStatus.NOT_ACCEPTABLE);
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenThrow(ex);

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(401, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Session expired"));
    }

    @Test
    void testExecuteTrade_HttpClientErrorExceptionOther() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        doNothing().when(tradeMapper).insertTrade(any());
        doNothing().when(appUserMapper).updateBalance(anyString(), any());
        org.springframework.web.client.HttpClientErrorException ex = new org.springframework.web.client.HttpClientErrorException(
                HttpStatus.BAD_REQUEST);
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenThrow(ex);

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
    }

    @Test
    void returnsExceptionIfTokenExpired() {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "expiredClient", "ord3");
        when(tokenManager.getToken("expiredClient")).thenReturn(null);

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(401, response.getStatusCode().value());
    }

    @Test
    void returnsExceptionOnInvalidQuantity() throws Exception {
        BigDecimal[] quantities = { BigDecimal.ZERO, BigDecimal.valueOf(51) };
        for (BigDecimal qty : quantities) {
            OrderFMTS order = createOrder("B", qty, "client1", "ordX");
            Price price = defaultPrice();
            mockPriceResponse(DEFAULT_PRICE_JSON, price);
            when(tokenManager.getToken(anyString())).thenReturn("fake-token");
            mockUser(mockUser());

            ResponseEntity<?> response = tradeService.executeTrade(order);
            assertEquals(400, response.getStatusCode().value());
        }
    }

    @Test
    void returnsExceptionOnInsufficientBalance() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.valueOf(1000), "mockClient", "ord7");
        Price price = defaultPrice();
        price.getInstrument().setMaxQuantity(BigDecimal.valueOf(5000));

        mockPriceResponse(LARGE_MAX_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
    }

    @Test
    void returnsExceptionOnInsufficientHoldings() throws Exception {
        OrderFMTS order = createOrder("S", BigDecimal.valueOf(20), "clientSell", "ord8");
        Price price = defaultPrice();

        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());

        when(tradeMapper.findTradesByClientId(anyString())).thenReturn(List.of());

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
    }

    @Test
    void verifyIfTradeIsInserted() {
        Trade trade = new Trade();
        trade.setTradeId("T100");
        trade.setOrderId("O200");

        tradeService.saveTrade(trade);

        verify(tradeMapper, times(1)).insertTrade(trade);
        verifyNoMoreInteractions(tradeMapper);
    }

    @Test
    void verifyIfOrderIsInserted() {
        Order order = new Order();
        order.setOrderId("O300");
        order.setInstrumentId("ABC123");
        order.setQuantity(BigDecimal.TEN);

        tradeService.saveOrder(order);

        verify(orderMapper, times(1)).insertOrder(order);
        verifyNoMoreInteractions(orderMapper);
    }

    @Test
    void executeSellTradeSuccess() throws Exception {
        OrderFMTS order = createOrder("S", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken("mockClient")).thenReturn("fake-token");

        AppUser user = mockUser();
        mockUser(user);

        Trade pastTrade = new Trade();
        pastTrade.setInstrumentId("ABC123");
        pastTrade.setDirection("B");
        pastTrade.setQuantity(BigDecimal.valueOf(20));
        when(tradeMapper.findTradesByClientId("mockClient")).thenReturn(List.of(pastTrade));

        Trade trade = new Trade();
        trade.setTradeId("T1");
        trade.setOrderId("ord1");
        when(objectMapper.readValue(anyString(), eq(Trade.class))).thenReturn(trade);
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenReturn("{\"tradeId\":\"T1\"}");

        ResponseEntity<?> response = tradeService.executeTrade(order);

        assertEquals(200, response.getStatusCode().value());
        verify(appUserMapper).updateBalance(eq("mockClient"), eq(new BigDecimal("11000")));
    }

    @SuppressWarnings("null")
    @Test
    void executeTradeGenericException() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        when(tokenManager.getToken("mockClient")).thenThrow(new RuntimeException("Generic Error"));

        ResponseEntity<?> response = tradeService.executeTrade(order);

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertTrue(response.getBody().toString().contains("Internal server error"));
    }

    @Test
    void addToWatchlistSuccess() {
        when(tradeMapper.existsInWatchlist("client1", "ABC123")).thenReturn(0);
        tradeService.addToWatchlist("client1", "ABC123");
        verify(tradeMapper).insertWatchlist("client1", "ABC123");
    }

    @Test
    void addToWatchlistAlreadyExists() {
        when(tradeMapper.existsInWatchlist("client1", "ABC123")).thenReturn(1);
        assertThrows(IllegalArgumentException.class, () -> {
            tradeService.addToWatchlist("client1", "ABC123");
        });
    }

    @Test
    void getWatchlistSuccess() {
        when(tradeMapper.getWatchlist("client1")).thenReturn(List.of("ABC123", "XYZ789"));
        List<String> watchlist = tradeService.getWatchlist("client1");
        assertEquals(2, watchlist.size());
    }

    @Test
    void removeFromWatchlistSuccess() {
        when(tradeMapper.existsInWatchlist("client1", "ABC123")).thenReturn(1);
        tradeService.removeFromWatchlist("client1", "ABC123");
        verify(tradeMapper).deleteFromWatchlist("client1", "ABC123");
    }

    @Test
    void removeFromWatchlistNotInList() {
        when(tradeMapper.existsInWatchlist("client1", "ABC123")).thenReturn(0);
        assertThrows(IllegalArgumentException.class, () -> {
            tradeService.removeFromWatchlist("client1", "ABC123");
        });
    }

    @SuppressWarnings("null")
    @Test
    void executeTradeInstrumentInPriceIsNull() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        price.setInstrument(null);
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Instrument not found"));
    }

    @SuppressWarnings("null")
    @Test
    void returnsErrorWhenFMTSReturnsNullString() throws Exception {
        OrderFMTS order = createOrder("B", BigDecimal.TEN, "mockClient", "ord1");
        Price price = defaultPrice();
        mockPriceResponse(DEFAULT_PRICE_JSON, price);
        when(tokenManager.getToken(anyString())).thenReturn("fake-token");
        mockUser(mockUser());
        doNothing().when(orderMapper).insertOrder(any());
        when(restTemplate.postForObject(anyString(), any(), eq(String.class))).thenReturn("null");

        ResponseEntity<?> response = tradeService.executeTrade(order);
        assertEquals(400, response.getStatusCode().value());
        assertTrue(response.getBody().toString().contains("Price difference too high"));
    }
}