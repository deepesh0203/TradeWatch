package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.LandingPageMapper;
import com.tradewatch.backend.models.User;
import org.springframework.stereotype.Service;

@Service
public class LandingPageService {

    private final LandingPageMapper mapper;

    public LandingPageService(LandingPageMapper mapper) {
        this.mapper = mapper;
    }

    public User getProfileStats(String clientId) {
        return mapper.getProfileStats(clientId);
    }
}
