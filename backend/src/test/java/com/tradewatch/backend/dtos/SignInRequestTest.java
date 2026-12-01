package com.tradewatch.backend.dtos;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SignInRequestTest {

    @Test
    void testSignInRequestGettersAndSetters() {
        // Create a SignInRequest instance
        SignInRequest signInRequest = new SignInRequest();

        // Set the values
        signInRequest.setEmail("test.email@example.com");
        signInRequest.setPassword("password123");

        // Assert that the values are correctly set using getters
        assertEquals("test.email@example.com", signInRequest.getEmail());
        assertEquals("password123", signInRequest.getPassword());
    }
}
