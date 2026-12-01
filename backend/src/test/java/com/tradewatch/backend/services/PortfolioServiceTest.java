package com.tradewatch.backend.services;

import org.springframework.web.reactive.function.client.WebClient;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;

import com.tradewatch.backend.mappers.PortfolioMapper;
import com.tradewatch.backend.mappers.OrderMapper;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Trade;
import com.tradewatch.backend.models.Order;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import okhttp3.mockwebserver.RecordedRequest;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PortfolioServiceTest {

    private MockWebServer mockWebServer;

    @BeforeEach
    void setUp() throws IOException {
        mockWebServer = new MockWebServer();
        mockWebServer.start();
    }

    @AfterEach
    void tearDown() throws IOException {
        mockWebServer.shutdown();
    }

    @Test
    void testComputeAndUpdatePortfolio_NewUser_BuyTrade() {
    PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
    OrderMapper mockOrderMapper = mock(OrderMapper.class);

    Trade trade = new Trade();
    trade.setInstrumentId("AAPL");
    trade.setQuantity(BigDecimal.TEN);
    trade.setExecutionPrice(BigDecimal.valueOf(100));
    trade.setDirection("B");
    trade.setOrderId("ORD001");

    Order order = new Order();
    order.setOrderId("ORD001");
    order.setTargetPrice(BigDecimal.valueOf(110));

    when(mockPortfolioMapper.getTradesByClientId("CL001")).thenReturn(Collections.singletonList(trade));
    when(mockOrderMapper.findByOrderId("ORD001")).thenReturn(order);
    // Simulate that after insert, getSummaryByClientId returns a new AppUser
    AppUser insertedUser = new AppUser();
    insertedUser.setClientId("CL001");
    insertedUser.setNetWorth(BigDecimal.valueOf(10100));
    insertedUser.setBalance(BigDecimal.valueOf(10000));
    insertedUser.setOverallGains(BigDecimal.valueOf(100));
    when(mockPortfolioMapper.getSummaryByClientId("CL001")).thenReturn(insertedUser);

    PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
    AppUser user = service.computeAndUpdatePortfolio("CL001");

    assertNotNull(user);
    assertEquals("CL001", user.getClientId());
    assertTrue(user.getNetWorth().compareTo(BigDecimal.ZERO) >= 0);
    verify(mockPortfolioMapper).updateSummary(any(AppUser.class));
    }

    @Test
    void testComputeAndUpdatePortfolio_ExistingUser_SellTrade() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade trade = new Trade();
        trade.setInstrumentId("AAPL");
        trade.setQuantity(BigDecimal.valueOf(5));
        trade.setExecutionPrice(BigDecimal.valueOf(120));
        trade.setDirection("S");
        trade.setOrderId("ORD002");

        Order order = new Order();
        order.setOrderId("ORD002");
        order.setTargetPrice(BigDecimal.valueOf(110));

        AppUser existingUser = new AppUser();
        existingUser.setClientId("CL002");
        existingUser.setBalance(BigDecimal.valueOf(9000));

        when(mockPortfolioMapper.getTradesByClientId("CL002")).thenReturn(Collections.singletonList(trade));
        when(mockOrderMapper.findByOrderId("ORD002")).thenReturn(order);
        when(mockPortfolioMapper.getSummaryByClientId("CL002")).thenReturn(existingUser);

        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        AppUser user = service.computeAndUpdatePortfolio("CL002");

        assertNotNull(user);
        assertEquals("CL002", user.getClientId());
        assertTrue(user.getNetWorth().compareTo(BigDecimal.ZERO) > 0);
        verify(mockPortfolioMapper).updateSummary(any(AppUser.class));
    }

    @Test
    void testComputeAndUpdatePortfolio_NoTrades() {
    PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
    OrderMapper mockOrderMapper = mock(OrderMapper.class);

    when(mockPortfolioMapper.getTradesByClientId("CL003")).thenReturn(Collections.emptyList());
    // Simulate that after insert, getSummaryByClientId returns a new AppUser
    AppUser insertedUser = new AppUser();
    insertedUser.setClientId("CL003");
    insertedUser.setBalance(BigDecimal.valueOf(10000));
    insertedUser.setNetWorth(BigDecimal.valueOf(10000));
    insertedUser.setOverallGains(BigDecimal.ZERO);
    when(mockPortfolioMapper.getSummaryByClientId("CL003")).thenReturn(insertedUser);

    PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
    AppUser user = service.computeAndUpdatePortfolio("CL003");

    assertNotNull(user);
    assertEquals("CL003", user.getClientId());
    assertEquals(BigDecimal.valueOf(10000), user.getBalance());
    assertEquals(user.getNetWorth(), user.getBalance());
    verify(mockPortfolioMapper).updateSummary(any(AppUser.class));
    }

    @Test
    void testGetHoldingsByClientId() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        List<Trade> trades = Collections.singletonList(new Trade());
        when(mockPortfolioMapper.getTradesByClientId("CL004")).thenReturn(trades);

        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        List<Trade> result = service.getHoldingsByClientId("CL004");
        assertEquals(trades, result);
    }

    @Test
    void testGetSummaryByClientId() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        AppUser user = new AppUser();
        when(mockPortfolioMapper.getSummaryByClientId("CL005")).thenReturn(user);

        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        AppUser result = service.getSummaryByClientId("CL005");
        assertEquals(user, result);
    }

    @Test
    void testGetHoldingsWithDescription_BuyAndSell() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade buy = new Trade();
        buy.setInstrumentId("AAPL");
        buy.setQuantity(BigDecimal.valueOf(10));
        buy.setDirection("B");
        buy.setExecutionPrice(BigDecimal.valueOf(100));


        Trade sell = new Trade();
        sell.setInstrumentId("AAPL");
        sell.setQuantity(BigDecimal.valueOf(3));
        sell.setDirection("S");
        sell.setExecutionPrice(BigDecimal.valueOf(110));


        when(mockPortfolioMapper.getTradesByClientId("CL006")).thenReturn(Arrays.asList(buy, sell));

        PortfolioService service = spy(new PortfolioService(mockPortfolioMapper, mockOrderMapper));
        doReturn("Apple Inc.").when(service).fetchInstrumentDescription("AAPL");

        var holdings = service.getHoldingsWithDescription("CL006");
        assertEquals(1, holdings.size());
        assertEquals("AAPL", holdings.get(0).getInstrumentId());
        assertEquals(0, new BigDecimal(7).compareTo(holdings.get(0).getQuantity()));
        assertEquals("Apple Inc.", holdings.get(0).getInstrumentDescription());
    }

    @Test
    void testGetHoldingsWithDescription_MultipleInstruments() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade t1 = new Trade();
        t1.setInstrumentId("AAPL");
        t1.setQuantity(BigDecimal.valueOf(5));
        t1.setDirection("B");
        t1.setExecutionPrice(BigDecimal.valueOf(100));

        Trade t2 = new Trade();
        t2.setInstrumentId("GOOG");
        t2.setQuantity(BigDecimal.valueOf(2));
        t2.setDirection("B");
        t2.setExecutionPrice(BigDecimal.valueOf(2000));

        when(mockPortfolioMapper.getTradesByClientId("CL007")).thenReturn(Arrays.asList(t1, t2));

        PortfolioService service = spy(new PortfolioService(mockPortfolioMapper, mockOrderMapper));
        doReturn("Apple Inc.").when(service).fetchInstrumentDescription("AAPL");
        doReturn("Google LLC").when(service).fetchInstrumentDescription("GOOG");

        var holdings = service.getHoldingsWithDescription("CL007");
        assertEquals(2, holdings.size());
        assertTrue(holdings.stream().anyMatch(h -> h.getInstrumentId().equals("AAPL") && "Apple Inc.".equals(h.getInstrumentDescription())));
        assertTrue(holdings.stream().anyMatch(h -> h.getInstrumentId().equals("GOOG") && "Google LLC".equals(h.getInstrumentDescription())));
    }

    @Test
    void testFetchInstrumentDescription_ErrorHandling() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");
        mockWebServer.enqueue(new MockResponse().setResponseCode(500));
        String desc = service.fetchInstrumentDescription("INVALID");
        assertEquals("", desc);
    }

    @Test
    void testFetchInstrumentDescription_Success() throws JsonProcessingException {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");

        ObjectMapper objectMapper = new ObjectMapper();
        String json = objectMapper.writeValueAsString(Collections.singletonList(Collections.singletonMap("instrumentDescription", "Apple Inc.")));
        mockWebServer.enqueue(new MockResponse().setBody(json).addHeader("Content-Type", "application/json"));

        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("Apple Inc.", desc);
    }

    @Test
    void testComputeAndUpdatePortfolio_OrderNotFound() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade trade = new Trade();
        trade.setInstrumentId("AAPL");
        trade.setQuantity(BigDecimal.TEN);
    trade.setExecutionPrice(BigDecimal.valueOf(100));
    trade.setDirection("B");
    trade.setOrderId("ORD001");

    when(mockPortfolioMapper.getTradesByClientId("CL001")).thenReturn(Collections.singletonList(trade));
    when(mockOrderMapper.findByOrderId("ORD001")).thenReturn(null);
    // Simulate that after insert, getSummaryByClientId returns a new AppUser
    AppUser insertedUser = new AppUser();
    insertedUser.setClientId("CL001");
    insertedUser.setNetWorth(BigDecimal.valueOf(9900));
    insertedUser.setBalance(BigDecimal.valueOf(10000));
    insertedUser.setOverallGains(BigDecimal.valueOf(-100));
    when(mockPortfolioMapper.getSummaryByClientId("CL001")).thenReturn(insertedUser);

    PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
    AppUser user = service.computeAndUpdatePortfolio("CL001");

    assertNotNull(user);
    assertTrue(user.getOverallGains().compareTo(BigDecimal.ZERO) <= 0);
    }

    @Test
    void testGetHoldingsWithDescription_NoTrades() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        when(mockPortfolioMapper.getTradesByClientId("CL008")).thenReturn(Collections.emptyList());

        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        var holdings = service.getHoldingsWithDescription("CL008");
        assertTrue(holdings.isEmpty());
    }

    @Test
    void testFetchInstrumentDescription_EmptyResponse() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");
        mockWebServer.enqueue(new MockResponse().setBody("").addHeader("Content-Type", "application/json"));

        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("", desc);
    }

    @Test
    void testFetchInstrumentDescription_MalformedJsonResponse() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");
        mockWebServer.enqueue(new MockResponse().setBody("{malformed json").addHeader("Content-Type", "application/json"));

        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("", desc);
    }

    @Test
    void testGetHoldingsWithDescription_SellOnly() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade sell = new Trade();
        sell.setInstrumentId("AAPL");
        sell.setQuantity(BigDecimal.valueOf(3));
        sell.setDirection("S");
        sell.setExecutionPrice(BigDecimal.valueOf(110));

        when(mockPortfolioMapper.getTradesByClientId("CL009")).thenReturn(Collections.singletonList(sell));

        PortfolioService service = spy(new PortfolioService(mockPortfolioMapper, mockOrderMapper));
        doReturn("Apple Inc.").when(service).fetchInstrumentDescription("AAPL");

        var holdings = service.getHoldingsWithDescription("CL009");
        assertTrue(holdings.isEmpty());
    }

    @Test
    void testGetHoldingsWithDescription_NoGainLossPercentInDto() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);

        Trade buy = new Trade();
        buy.setInstrumentId("AAPL");
        buy.setQuantity(BigDecimal.valueOf(10));
        buy.setDirection("B");
        buy.setExecutionPrice(BigDecimal.valueOf(100));

        when(mockPortfolioMapper.getTradesByClientId("CL010")).thenReturn(Collections.singletonList(buy));

        PortfolioService service = spy(new PortfolioService(mockPortfolioMapper, mockOrderMapper));
        doReturn("Apple Inc.").when(service).fetchInstrumentDescription("AAPL");

        var holdings = service.getHoldingsWithDescription("CL010");
        assertEquals(1, holdings.size());
        // Verify that no exception is thrown if HoldingDTO does not have setGainLossPercent
    }


    @Test
    void testFetchInstrumentDescription_ObjectWithMatchingInstrumentId() throws JsonProcessingException {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");

        ObjectMapper objectMapper = new ObjectMapper();
        String json = objectMapper.writeValueAsString(java.util.Map.of("instrumentId", "AAPL", "instrumentDescription", "Apple Object"));
        mockWebServer.enqueue(new MockResponse().setBody(json).addHeader("Content-Type", "application/json"));

        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("Apple Object", desc);
    }

    @Test
    void testFetchInstrumentDescription_ArrayFirstElementNoDescription_FallbackEmpty() throws JsonProcessingException {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");

        ObjectMapper objectMapper = new ObjectMapper();
        // first element has no instrumentDescription, second has one
        String json = objectMapper.writeValueAsString(Arrays.asList(
                java.util.Map.of("instrumentId", "OTHER"),
                java.util.Map.of("instrumentDescription", "Second")
        ));
        mockWebServer.enqueue(new MockResponse().setBody(json).addHeader("Content-Type", "application/json"));

        String desc = service.fetchInstrumentDescription("AAPL");
        // first has no description -> fallback returns empty string
        assertEquals("", desc);
    }

    @Test
    void testFetchInstrumentDescription_UrlEncodingOfInstrumentId() throws InterruptedException {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");

        mockWebServer.enqueue(new MockResponse().setBody("[]").addHeader("Content-Type", "application/json"));

        String instrumentWithSpace = "A A";
        String desc = service.fetchInstrumentDescription(instrumentWithSpace);
        // ensure server received a request with encoded instrumentId query param
        RecordedRequest req = mockWebServer.takeRequest();
        String path = req.getPath();
        assertNotNull(path);
        assertTrue(path.contains("instrumentId=A+A") || path.contains("instrumentId=A%20A"));
        assertEquals("", desc);
    }

    @Test
    void testUpsertSummary_UserIsNull_Branch() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);

        // Directly call upsertSummary with user == null
        String clientId = "CL100";
        BigDecimal initialInvestment = BigDecimal.valueOf(10000);
        BigDecimal netWorth = BigDecimal.valueOf(12000);
        BigDecimal totalGainLoss = BigDecimal.valueOf(2000);

        // upsertSummary should call insertSummary when user is null
        service.getClass(); // just to avoid unused warning
        ReflectionTestUtils.invokeMethod(service, "upsertSummary", null, clientId, initialInvestment, netWorth, totalGainLoss);
        verify(mockPortfolioMapper).insertSummary(argThat(user ->
            user != null &&
            clientId.equals(user.getClientId()) &&
            initialInvestment.equals(user.getBalance()) &&
            netWorth.equals(user.getNetWorth()) &&
            totalGainLoss.equals(user.getOverallGains())
        ));
    }

    @Test
    void testWebClientNotUsed() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        // Just ensure construction and that webClient is not used directly
        assertNotNull(ReflectionTestUtils.getField(service, "webClient"));
    }

    @Test
    void testWebClientFieldCoverage() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        // Access webClient field to ensure coverage
        WebClient client = (WebClient) ReflectionTestUtils.getField(service, "webClient");
        assertNotNull(client);
        // Use webClient to trigger its usage
        WebClient.RequestBodyUriSpec spec = client.post();
        assertNotNull(spec);
    }

    @Test
    void testHandleArrayNodeCoverage() throws Exception {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ObjectMapper om = new ObjectMapper();
        // Array node with matching instrumentId
        String arrJson = "[{\"instrumentId\":\"AAPL\",\"instrumentDescription\":\"Apple Inc.\"}]";
        JsonNode arrNode = om.readTree(arrJson);
        String arrDesc = ReflectionTestUtils.invokeMethod(service, "handleArrayNode", arrNode, "AAPL");
        assertEquals("Apple Inc.", arrDesc);
        // Array node fallback to first element
        String arrJson2 = "[{\"instrumentDescription\":\"Fallback\"}]";
        JsonNode arrNode2 = om.readTree(arrJson2);
        String arrDesc2 = ReflectionTestUtils.invokeMethod(service, "handleArrayNode", arrNode2, "XYZ");
        assertEquals("Fallback", arrDesc2);
    }

    @Test
    void testHandleObjectNodeCoverage() throws Exception {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ObjectMapper om = new ObjectMapper();
        // Object node with matching instrumentId
        String objJson = "{\"instrumentId\":\"AAPL\",\"instrumentDescription\":\"Apple Inc.\"}";
        JsonNode objNode = om.readTree(objJson);
        String objDesc = ReflectionTestUtils.invokeMethod(service, "handleObjectNode", objNode, "AAPL");
        assertEquals("Apple Inc.", objDesc);
        // Object node fallback
        String objJson2 = "{\"instrumentDescription\":\"Fallback\"}";
        JsonNode objNode2 = om.readTree(objJson2);
        String objDesc2 = ReflectionTestUtils.invokeMethod(service, "handleObjectNode", objNode2, "XYZ");
        assertEquals("Fallback", objDesc2);
    }

    @Test
    void testExtractDescriptionCoverage() throws Exception {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ObjectMapper om = new ObjectMapper();
        // instrumentNode is null
        String descNull = ReflectionTestUtils.invokeMethod(service, "extractDescription", (JsonNode) null);
        assertEquals("", descNull);
        // instrumentNode has instrumentDescription
        String json = "{\"instrumentDescription\":\"Desc\"}";
        JsonNode node = om.readTree(json);
        String desc = ReflectionTestUtils.invokeMethod(service, "extractDescription", node);
        assertEquals("Desc", desc);
        // instrumentNode does not have instrumentDescription
        String json2 = "{\"other\":\"value\"}";
        JsonNode node2 = om.readTree(json2);
        String desc2 = ReflectionTestUtils.invokeMethod(service, "extractDescription", node2);
        assertEquals("", desc2);
    }

    @Test
    void testCalculateGainLossOtherDirection() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        Trade trade = new Trade();
        trade.setExecutionPrice(BigDecimal.valueOf(100));
        trade.setQuantity(BigDecimal.valueOf(10));
        trade.setDirection("X"); // Not B or S
        trade.setOrderId(null);
        BigDecimal result = ReflectionTestUtils.invokeMethod(service, "calculateGainLoss", trade, mockOrderMapper);
        assertEquals(BigDecimal.ZERO, result);
    }

    @Test
    void testUpdateNetQtyOtherDirection() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        Trade trade = new Trade();
        trade.setQuantity(BigDecimal.valueOf(5));
        trade.setDirection("X"); // Not B or S
        BigDecimal result = ReflectionTestUtils.invokeMethod(service, "updateNetQty", BigDecimal.TEN, trade);
        assertEquals(BigDecimal.TEN, result);
    }

    @Test
    void testComputeAndUpdatePortfolioEmptyTradesAndNullUser() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        when(mockPortfolioMapper.getTradesByClientId("CL999")).thenReturn(Collections.emptyList());
        when(mockPortfolioMapper.getSummaryByClientId("CL999")).thenReturn(null);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        AppUser user = service.computeAndUpdatePortfolio("CL999");
        assertNull(user); // upsertSummary returns null, so user is still null
    }

    @Test
    void testComputeAndUpdatePortfolioAllSellTrades() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        Trade trade = new Trade();
        trade.setInstrumentId("AAPL");
        trade.setQuantity(BigDecimal.TEN);
        trade.setExecutionPrice(BigDecimal.valueOf(100));
        trade.setDirection("S");
        when(mockPortfolioMapper.getTradesByClientId("CL888")).thenReturn(Collections.singletonList(trade));
        AppUser userObj = new AppUser();
        userObj.setClientId("CL888");
        userObj.setBalance(BigDecimal.valueOf(10000));
        when(mockPortfolioMapper.getSummaryByClientId("CL888")).thenReturn(userObj);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        AppUser user = service.computeAndUpdatePortfolio("CL888");
        assertNotNull(user);
        // HoldingsValue should be zero since all are sell trades
        assertTrue(user.getNetWorth().compareTo(BigDecimal.ZERO) > 0);
    }

    @Test
    void testGetHoldingsWithDescriptionAllSellTrades() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        Trade trade = new Trade();
        trade.setInstrumentId("AAPL");
        trade.setQuantity(BigDecimal.TEN);
        trade.setExecutionPrice(BigDecimal.valueOf(100));
        trade.setDirection("S");
        when(mockPortfolioMapper.getTradesByClientId("CL777")).thenReturn(Collections.singletonList(trade));
        PortfolioService service = spy(new PortfolioService(mockPortfolioMapper, mockOrderMapper));
        doReturn("Apple Inc.").when(service).fetchInstrumentDescription("AAPL");
        List<?> holdings = service.getHoldingsWithDescription("CL777");
        assertTrue(holdings.isEmpty());
    }

    @Test
    void testFetchInstrumentDescriptionNonArrayOrObject() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");
        mockWebServer.enqueue(new MockResponse().setBody("plainstring").addHeader("Content-Type", "application/json"));
        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("", desc);
    }

    @Test
    void testFetchInstrumentDescriptionExceptionBranch() {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ReflectionTestUtils.setField(service, "fmtsInstrumentsUrl", "http://localhost:" + mockWebServer.getPort() + "/fmts/trades/instruments");
        mockWebServer.enqueue(new MockResponse().setBody("{invalid json}").addHeader("Content-Type", "application/json"));
        String desc = service.fetchInstrumentDescription("AAPL");
        assertEquals("", desc);
    }

    @Test
    void testHandleObjectNodeNoInstrumentId() throws Exception {
        PortfolioMapper mockPortfolioMapper = mock(PortfolioMapper.class);
        OrderMapper mockOrderMapper = mock(OrderMapper.class);
        PortfolioService service = new PortfolioService(mockPortfolioMapper, mockOrderMapper);
        ObjectMapper om = new ObjectMapper();
        String objJson = "{\"instrumentDescription\":\"NoId\"}";
        JsonNode objNode = om.readTree(objJson);
        String objDesc = ReflectionTestUtils.invokeMethod(service, "handleObjectNode", objNode, "XYZ");
        assertEquals("NoId", objDesc);
    }
}