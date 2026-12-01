package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.Price;
import com.tradewatch.backend.models.OrderFMTS;
import com.tradewatch.backend.services.TradeService;


import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trades")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:4200}")

public class TradeController {
    private static final Logger log = LoggerFactory.getLogger(TradeController.class);
    private TradeService service;

    public TradeController(TradeService service) {
        this.service = service;
    }

    @GetMapping("/prices")
    public Optional<List<Price>> getPrices() {
        log.info("Fetching prices");
        return service.getPrices();
    }

    /**
     * Executes a trade based on an incoming order.
     *
     * @param order the order request body containing order details and token.
     * @return ResponseEntity containing Trade on success, or error status.
     */
    /**
     * Executes a trade from a client order.
     *
     * @param order the client order
     * @param token the authentication token
     * @return the trade response or error code
     */
    @PostMapping("/trade")
    public ResponseEntity<?> executeTrade(@RequestBody OrderFMTS order) {
        return service.executeTrade(order);
    }

    @PostMapping("/watchlist")
    public ResponseEntity<Map<String, String>> addToWatchlist(@RequestBody Map<String, String> payload) {
        String clientId = payload.get("clientId");
        String instrumentId = payload.get("instrumentId");

        Map<String, String> response = new HashMap<>();

        try {
            service.addToWatchlist(clientId, instrumentId);
            response.put("message", "Instrument added successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/watchlist/{clientId}")
    public ResponseEntity<List<String>> getWatchlist(@PathVariable String clientId) {
        return ResponseEntity.ok(service.getWatchlist(clientId));
    }
    @DeleteMapping("/watchlist/{clientId}/{instrumentId}")
public ResponseEntity<Map<String, String>> removeFromWatchlist(
        @PathVariable String clientId,
        @PathVariable String instrumentId) {

    Map<String, String> response = new HashMap<>();
    try {
        service.removeFromWatchlist(clientId, instrumentId);
        response.put("message", "Instrument removed successfully");
        return ResponseEntity.ok(response);
    } catch (IllegalArgumentException e) {
        response.put("message", e.getMessage());
        return ResponseEntity.badRequest().body(response);
    }
}
}