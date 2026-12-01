package com.tradewatch.backend.dtos;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class RegistrationRequestTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void testValidRegistrationRequest() {
        // Prepare valid data
        RegistrationRequest request = new RegistrationRequest();
        request.setName("John Doe");
        request.setEmail("john.doe@example.com");
        request.setPassword("password123");
        request.setDateOfBirth("1990-01-01");
        request.setCountry("USA");
        request.setPostalCode("12345");
        request.setIdentificationType("SSN");
        request.setIdentificationValue("666-45-6789");

        // Validate the object
        Set<ConstraintViolation<RegistrationRequest>> violations = validator.validate(request);

        // Assert that there are no violations
        assertTrue(violations.isEmpty());
    }

    @Test
    void testInvalidEmail() {
        // Prepare data with invalid email
        RegistrationRequest request = new RegistrationRequest();
        request.setName("John Doe");
        request.setEmail("invalid-email");
        request.setPassword("password123");
        request.setDateOfBirth("1990-01-01");
        request.setCountry("USA");
        request.setPostalCode("12345");
        request.setIdentificationType("SSN");
        request.setIdentificationValue("666-45-6789");

        // Validate the object
        Set<ConstraintViolation<RegistrationRequest>> violations = validator.validate(request);

        // Assert that the email field has a violation
        assertEquals(1, violations.size());
        assertEquals("Email should be valid.", violations.iterator().next().getMessage());
    }

    @Test
    void testMissingName() {
        // Prepare data with missing name
        RegistrationRequest request = new RegistrationRequest();
        request.setEmail("john.doe@example.com");
        request.setPassword("password123");
        request.setDateOfBirth("1990-01-01");
        request.setCountry("USA");
        request.setPostalCode("12345");
        request.setIdentificationType("SSN");
        request.setIdentificationValue("666-45-6789");

        // Validate the object
        Set<ConstraintViolation<RegistrationRequest>> violations = validator.validate(request);

        // Assert that the name field has a violation
        assertEquals(1, violations.size());
        assertEquals("Name is required.", violations.iterator().next().getMessage());
    }

    @Test
    void testMissingField() {
        // Prepare data with missing country
        RegistrationRequest request = new RegistrationRequest();
        request.setName("John Doe");
        request.setEmail("john.doe@example.com");
        request.setPassword("password123");
        request.setDateOfBirth("1990-01-01");
        request.setPostalCode("12345");
        request.setIdentificationType("SSN");
        request.setIdentificationValue("666-45-6789");

        // Validate the object
        Set<ConstraintViolation<RegistrationRequest>> violations = validator.validate(request);

        // Assert that the country field has a violation
        assertEquals(1, violations.size());
        assertEquals("Country is required.", violations.iterator().next().getMessage());
    }

}
