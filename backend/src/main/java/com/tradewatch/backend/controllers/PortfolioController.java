package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.services.PortfolioService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import com.tradewatch.backend.dtos.HoldingDTO;

@RestController
@RequestMapping("/api/portfolio")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:4200}")
public class PortfolioController {

    private final PortfolioService service;

    public PortfolioController(PortfolioService service) {
        this.service = service;
    }

    // Get summary for client
    
    @GetMapping("/summary/{clientId}")
    public AppUser getSummary(@PathVariable String clientId) {
        return service.computeAndUpdatePortfolio(clientId);
    }

    // Get holdings for client with description
    @GetMapping("/holdings/{clientId}")
    public List<HoldingDTO> getHoldings(@PathVariable String clientId) {
        return service.getHoldingsWithDescription(clientId);
    }
}
