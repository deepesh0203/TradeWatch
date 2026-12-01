package com.tradewatch.backend.dtos;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LogOutRequestTest {

    @Test
    void testAllArgsConstructor() {
        // Prepare test data
        String clientId = "123";

        // Use the all-args constructor to initialize the DTO
        LogoutRequest logoutRequest = new LogoutRequest();
        logoutRequest.setClientId(clientId);

        // Assert that the value is correctly set
        assertEquals(clientId, logoutRequest.getClientId());
    }

    @Test
    void testEqualsAndHashCode() {
        // Create two equal LogoutRequest objects
        LogoutRequest request1 = new LogoutRequest();
        request1.setClientId("123");

        LogoutRequest request2 = new LogoutRequest();
        request2.setClientId("123");

        // Assert that both DTOs are equal
        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());

        // Create an object with a different clientId
        LogoutRequest request3 = new LogoutRequest();
        request3.setClientId("124");

        // Assert that the objects are not equal
        assertNotEquals(request1, request3);
        assertNotEquals(request1.hashCode(), request3.hashCode());
    }

    @Test
    void testToString() {
        // Prepare test data
        String clientId = "123";
        LogoutRequest logoutRequest = new LogoutRequest();
        logoutRequest.setClientId(clientId);

        // Assert that the toString method works as expected
        String expectedString = "LogoutRequest(clientId=123)";
        assertEquals(expectedString, logoutRequest.toString());
    }
}
