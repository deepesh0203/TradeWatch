package com.tradewatch.backend.services;
import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenManager {
    private Map<String, String> tokenMap = new ConcurrentHashMap<>();

    public synchronized void setToken(String clientId, String token) {
        tokenMap.put(clientId, token);
    }

    public synchronized String getToken(String clientId) {
        return tokenMap.get(clientId);
    }

    public synchronized void clearToken(String clientId) {
        tokenMap.remove(clientId);
    }
}
