package com.tradewatch.backend.dtos;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SignInResponseTest {

    @Test
    void testNoArgsConstructor() {
        // Create an instance using the no-argument constructor
        SignInResponse signInResponse = new SignInResponse();

        // Assert that the fields are initialized to their default values (null for String)
        assertNull(signInResponse.getClientId());
        assertNull(signInResponse.getFmtsClientId());
        assertNull(signInResponse.getToken());
    }

    @Test
    void testAllArgsConstructor() {
        // Create an instance using the all-argument constructor
        SignInResponse signInResponse = new SignInResponse("12345", "67890", "sample-token");

        // Assert that the fields are correctly set
        assertEquals("12345", signInResponse.getClientId());
        assertEquals("67890", signInResponse.getFmtsClientId());
        assertEquals("sample-token", signInResponse.getToken());
    }

    @Test
    void testSignInResponseGettersAndSetters() {
        // Create a SignInResponse instance
        SignInResponse signInResponse = new SignInResponse();

        // Set values using setters
        signInResponse.setClientId("12345");
        signInResponse.setFmtsClientId("67890");
        signInResponse.setToken("sample-token");

        // Assert that the values are correctly set using getters
        assertEquals("12345", signInResponse.getClientId());
        assertEquals("67890", signInResponse.getFmtsClientId());
        assertEquals("sample-token", signInResponse.getToken());
    }

    @Test
    void testJsonSerialization() throws Exception {
        // Create an instance of SignInResponse
        SignInResponse signInResponse = new SignInResponse("12345", "67890", "sample-token");

        // Create ObjectMapper instance to convert the object into JSON
        ObjectMapper objectMapper = new ObjectMapper();

        // Convert SignInResponse object to JSON
        String json = objectMapper.writeValueAsString(signInResponse);

        // Verify the JSON string contains the expected keys and values
        assertTrue(json.contains("\"clientid\":\"12345\""));
        assertTrue(json.contains("\"fmtsClientid\":\"67890\""));
        assertTrue(json.contains("\"token\":\"sample-token\""));
    }

    @Test
    void testJsonDeserialization() throws Exception {
        // JSON string representing the SignInResponse object
        String json = "{\"clientid\":\"12345\",\"fmtsClientid\":\"67890\",\"token\":\"sample-token\"}";

        // Create ObjectMapper instance to convert the JSON back to an object
        ObjectMapper objectMapper = new ObjectMapper();

        // Deserialize JSON to SignInResponse object
        SignInResponse signInResponse = objectMapper.readValue(json, SignInResponse.class);

        // Assert that the deserialized object contains the correct values
        assertEquals("12345", signInResponse.getClientId());
        assertEquals("67890", signInResponse.getFmtsClientId());
        assertEquals("sample-token", signInResponse.getToken());
    }
}
