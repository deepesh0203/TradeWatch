package com.tradewatch.backend.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TokenManagerTest {

    private TokenManager tokenManager;

    @BeforeEach
    void setUp() {
        tokenManager = new TokenManager();
    }

    // Positive case: set and get token
    @Test
    void testSetAndGetToken() {
        tokenManager.setToken("client1", "token123");
        String token = tokenManager.getToken("client1");
        assertEquals("token123", token, "Token should match the value set");
    }

    // Negative case: get token for non-existing client
    @Test
    void testGetTokenForNonExistingClient() {
        String token = tokenManager.getToken("nonExistingClient");
        assertNull(token, "Token should be null for non-existing client");
    }

    // Edge case: overwrite existing token
    @Test
    void testOverwriteToken() {
        tokenManager.setToken("client1", "token123");
        tokenManager.setToken("client1", "newToken456");
        String token = tokenManager.getToken("client1");
        assertEquals("newToken456", token, "Token should be overwritten with new value");
    }

    // Edge case: clear token
    @Test
    void testClearToken() {
        tokenManager.setToken("client1", "token123");
        tokenManager.clearToken("client1");
        assertNull(tokenManager.getToken("client1"), "Token should be null after clearing");
    }

    // Edge case: clear non-existing token
    @Test
    void testClearNonExistingToken() {
        tokenManager.clearToken("nonExistingClient");
        assertNull(tokenManager.getToken("nonExistingClient"), "Token should remain null after clearing non-existing client");
    }

    // Edge case: empty string as clientId
    @Test
    void testEmptyClientId() {
        tokenManager.setToken("", "emptyToken");
        assertEquals("emptyToken", tokenManager.getToken(""), "Token should be retrievable for empty clientId");
        tokenManager.clearToken("");
        assertNull(tokenManager.getToken(""), "Token should be null after clearing empty clientId");
    }

    // Edge case: null clientId
    @Test
    void testNullClientId() {
        assertThrows(NullPointerException.class, () -> tokenManager.setToken(null, "nullToken"), "Setting null clientId should throw NPE");
        assertThrows(NullPointerException.class, () -> tokenManager.getToken(null), "Getting null clientId should throw NPE");
        assertThrows(NullPointerException.class, () -> tokenManager.clearToken(null), "Clearing null clientId should throw NPE");
    }
}
