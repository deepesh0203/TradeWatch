package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.OrderWithStatus;
import com.tradewatch.backend.services.HistoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:4200}")
@RequestMapping("/api/history")
public class HistoryController {
    private static final Logger logger = LoggerFactory.getLogger(HistoryController.class);
    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping("/orders/{clientId}")
    public List<OrderWithStatus> getOrdersWithStatusByClientId(@PathVariable String clientId) {
        logger.info("Received request for order history with status for clientId: {}", clientId);
        try {
            List<OrderWithStatus> orders = historyService.getOrdersWithStatusByClientId(clientId);
            logger.info("Returning {} orders with status for clientId: {}", orders.size(), clientId);
            return orders;
        } catch (IllegalArgumentException e) {
            logger.error("Invalid clientId provided: {}", clientId, e);
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid clientId: " + clientId + ". " + e.getMessage(),
                e
            );
        }
    }
}
