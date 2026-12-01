package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.User;
import com.tradewatch.backend.services.LandingPageService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/landing")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:4200}")
public class LandingPageController {

    private final LandingPageService service;

    public LandingPageController(LandingPageService service) {
        this.service = service;
    }

    @GetMapping("/profile/{clientId}")
    public User getProfileStats(@PathVariable String clientId) {
        return service.getProfileStats(clientId);
    }
}

