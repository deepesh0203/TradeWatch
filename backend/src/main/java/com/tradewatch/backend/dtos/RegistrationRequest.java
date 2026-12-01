package com.tradewatch.backend.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Data Transfer Object for client registration.
 */
@Data
public class RegistrationRequest {

    /**
     * The user's full name.
     */
    @NotBlank(message = "Name is required.")
    private String name;

    /**
     * The user's email address.
     */
    @NotBlank(message = "Email is required.")
    @Email(message = "Email should be valid.")
    private String email;

    /**
     * The user's password.
     */
    @NotBlank(message = "Password is required.")
    private String password;

    /**
     * The user's date of birth in YYYY-MM-DD format.
     */
    @NotBlank(message = "Date of birth is required.")
    private String dateOfBirth;

    /**
     * The user's country of residence.
     */
    @NotBlank(message = "Country is required.")
    private String country;

    /**
     * The user's postal code.
     */
    @NotBlank(message = "Postal code is required.")
    private String postalCode;

    /**
     * The type of identification document (e.g., SSN, Aadhar).
     */
    @NotBlank(message = "Identification type is required.")
    private String identificationType;

    /**
     * The value of the identification document.
     */
    @NotBlank(message = "Identification value is required.")
    private String identificationValue;
}
