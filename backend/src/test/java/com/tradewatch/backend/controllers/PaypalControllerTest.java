package com.tradewatch.backend.controllers;

import com.paypal.api.payments.*;
import com.paypal.base.rest.APIContext;
import com.paypal.base.rest.PayPalRESTException;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.services.ClientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockedConstruction;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaypalControllerTest {

    @Mock
    private ClientService clientService;

    @Mock
    private Payment payment;

    private PaypalController paypalController;

    @BeforeEach
    void setUp() {
        paypalController = new PaypalController(clientService);
    }

    @Test
    void testCreatePayment_Success() throws Exception {
        Links links = new Links();
        links.setRel("approval_url");
        links.setHref("http://approval.url");

        try (MockedConstruction<Payment> mocked = Mockito.mockConstruction(Payment.class,
                (mock, context) -> {
                    Mockito.when(mock.create(any(APIContext.class))).thenReturn(mock);
                    Mockito.when(mock.getLinks()).thenReturn(Collections.singletonList(links));
                    Mockito.when(mock.getId()).thenReturn("paymentId");
                })) {

            Map<String, Object> response = paypalController.createPayment(10.0);

            assertEquals("http://approval.url", response.get("approval_url"));
            assertEquals("paymentId", response.get("id"));
        }
    }

    @Test
    void testCreatePayment_Success_NoApprovalUrl() throws Exception {
        try (MockedConstruction<Payment> mocked = Mockito.mockConstruction(Payment.class,
                (mock, context) -> {
                    Mockito.when(mock.create(any(APIContext.class))).thenReturn(mock);
                    Mockito.when(mock.getLinks()).thenReturn(Collections.emptyList());
                    Mockito.when(mock.getId()).thenReturn("paymentId");
                })) {

            Map<String, Object> response = paypalController.createPayment(10.0);

            assertNull(response.get("approval_url"));
            assertEquals("paymentId", response.get("id"));
        }
    }

    @Test
    void testCreatePayment_Exception() throws Exception {
        try (MockedConstruction<Payment> mocked = Mockito.mockConstruction(Payment.class,
                (mock, context) -> {
                    Mockito.when(mock.create(any(APIContext.class))).thenThrow(new PayPalRESTException("API Error"));
                })) {

            Map<String, Object> response = paypalController.createPayment(10.0);

            assertEquals("API Error", response.get("error"));
        }
    }

    // The executePayment tests can stay as they are, since executePayment uses newPayment() which you can override.
    @Test
    void testExecutePayment_Approved() throws PayPalRESTException {
        Transaction transaction = new Transaction();
        Amount amount = new Amount();
        amount.setTotal("10.00");
        transaction.setAmount(amount);
        AppUser appUser = new AppUser();
        appUser.setBalance(BigDecimal.valueOf(110.00));

        PaypalController controller = new PaypalController(clientService) {
            @Override
            protected Payment newPayment() {
                return payment;
            }
        };

        when(payment.execute(any(APIContext.class), any(PaymentExecution.class))).thenReturn(payment);
        when(payment.getState()).thenReturn("approved");
        when(payment.getTransactions()).thenReturn(Collections.singletonList(transaction));
        when(clientService.updateUserBalance("clientId", BigDecimal.valueOf(10.00))).thenReturn(appUser);

        Map<String, Object> response = controller.executePayment("paymentId", "payerId", "clientId");

        assertEquals("success", response.get("status"));
        assertEquals(BigDecimal.valueOf(110.00), response.get("balance"));
    }

    @Test
    void testExecutePayment_NotApproved() throws PayPalRESTException {
        PaypalController controller = new PaypalController(clientService) {
            @Override
            protected Payment newPayment() {
                return payment;
            }
        };

        when(payment.execute(any(APIContext.class), any(PaymentExecution.class))).thenReturn(payment);
        when(payment.getState()).thenReturn("failed");

        Map<String, Object> response = controller.executePayment("paymentId", "payerId", "clientId");

        assertEquals("fail", response.get("status"));
    }

    @Test
    void testExecutePayment_Exception() throws PayPalRESTException {
        PaypalController controller = new PaypalController(clientService) {
            @Override
            protected Payment newPayment() {
                return payment;
            }
        };

        when(payment.execute(any(APIContext.class), any(PaymentExecution.class))).thenThrow(new PayPalRESTException("Execution Error"));

        Map<String, Object> response = controller.executePayment("paymentId", "payerId", "clientId");

        assertEquals("fail", response.get("status"));
        assertEquals("Execution Error", response.get("error"));
    }
}
