package com.tradewatch.backend.controllers;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.paypal.api.payments.Amount;
import com.paypal.api.payments.Links;
import com.paypal.api.payments.Payer;
import com.paypal.api.payments.Payment;
import com.paypal.api.payments.PaymentExecution;
import com.paypal.api.payments.RedirectUrls;
import com.paypal.api.payments.Transaction;
import com.paypal.base.rest.APIContext;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.services.ClientService;

@RestController
@RequestMapping("/api/paypal")
public class PaypalController {

    private static final String CLIENT_ID = "AUpjngvWHf4g0QbTVPrRKUQFYKW2JLznVH7n4e79Scw4OecPiro24CdTn6YAM0BJ9Rc3wmkV8tsCB4-0";
    private static final String CLIENT_SECRET = "EHzbmpiw-yU3iYC5JYEx2u2xdYvYNmyROSsDm4coDKLdUv4wQynPP2MW3oUCpNDxRnV0VlNNr4h4-34v";
    private static final String MODE = "sandbox"; 
    private final ClientService clientService;

    public PaypalController(ClientService clientService) {
        this.clientService = clientService;
    }

    protected Payment newPayment() {
        return new Payment();
    }

    @PostMapping("/create-payment")
    public Map<String, Object> createPayment(@RequestParam double amount) {
        Map<String, Object> response = new HashMap<>();
        try {
            APIContext context = new APIContext(CLIENT_ID, CLIENT_SECRET, MODE);

            Amount amt = new Amount();
            amt.setCurrency("USD");
            amt.setTotal(String.format("%.2f", amount));

            Transaction transaction = new Transaction();
            transaction.setDescription("Wallet Recharge");
            transaction.setAmount(amt);

            List<Transaction> transactions = new ArrayList<>();
            transactions.add(transaction);

            Payer payer = new Payer();
            payer.setPaymentMethod("paypal");

            RedirectUrls redirectUrls = new RedirectUrls();
            redirectUrls.setCancelUrl("http://localhost:4200/payment?status=cancel");
            redirectUrls.setReturnUrl("http://localhost:4200/payment?status=success");
            Payment payment = new Payment();
            payment.setIntent("sale");
            payment.setPayer(payer);
            payment.setTransactions(transactions);
            payment.setRedirectUrls(redirectUrls);

            Payment createdPayment = payment.create(context);

            // extract approval URL
            for (Links link : createdPayment.getLinks()) {
                if (link.getRel().equals("approval_url")) {
                    response.put("approval_url", link.getHref());
                }
            }
            response.put("id", createdPayment.getId());

        } catch (Exception e) {
            response.put("error", e.getMessage());
        }
        return response;
    }

    @GetMapping("/execute-payment")
public Map<String, Object> executePayment(
        @RequestParam String paymentId, 
        @RequestParam String payerId,
        @RequestParam String clientId) {   // pass clientId to credit wallet
    Map<String, Object> response = new HashMap<>();
    try {
        APIContext context = new APIContext(CLIENT_ID, CLIENT_SECRET, MODE);

        Payment payment = newPayment();
        payment.setId(paymentId);

        PaymentExecution paymentExecution = new PaymentExecution();
        paymentExecution.setPayerId(payerId);

        Payment executedPayment = payment.execute(context, paymentExecution);

        if ("approved".equals(executedPayment.getState())) {
            // Update wallet here
            double amount = Double.parseDouble(
                executedPayment.getTransactions().get(0).getAmount().getTotal()
            );

            // Call your service to update user balance
            AppUser updatedUser = clientService.updateUserBalance(clientId, BigDecimal.valueOf(amount));

            response.put("status", "success");
            response.put("balance", updatedUser.getBalance());
        } else {
            response.put("status", "fail");
        }

    } catch (Exception e) {
        response.put("status", "fail");
        response.put("error", e.getMessage());
    }
    return response;
}
}