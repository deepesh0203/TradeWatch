package com.tradewatch.backend.dtos;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class FMTSResponseTest {

    @Test
    void testAllArgsConstructor() {
        // Prepare test data
        String clientId = "123";
        String email = "test@example.com";

        // Use the all-args constructor
        FmtsRequest fmtsRequest = new FmtsRequest(clientId, email);

        // Assert that the values are correctly set
        assertEquals(clientId, fmtsRequest.getClientId());
        assertEquals(email, fmtsRequest.getEmail());
    }

    @Test
    void testEqualsAndHashCode() {
        // Create two equal FmtsRequest objects
        FmtsRequest request1 = new FmtsRequest("123", "test@example.com");
        FmtsRequest request2 = new FmtsRequest("123", "test@example.com");

        // Assert that both DTOs are equal
        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());

        // Create an object with different values
        FmtsRequest request3 = new FmtsRequest("124", "another@example.com");

        // Assert that the objects are not equal
        assertNotEquals(request1, request3);
        assertNotEquals(request1.hashCode(), request3.hashCode());
    }

    @Test
    void testToString() {
        // Prepare test data
        String clientId = "123";
        String email = "test@example.com";
        FmtsRequest fmtsRequest = new FmtsRequest(clientId, email);

        // Assert that the toString method works as expected
        String expectedString = "FmtsRequest(clientId=123, email=test@example.com)";
        assertEquals(expectedString, fmtsRequest.toString());
    }
}
