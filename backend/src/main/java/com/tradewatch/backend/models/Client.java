package com.tradewatch.backend.models;

import javax.annotation.processing.Generated;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a client.
 */
@Data
@Generated("Lombok")
@NoArgsConstructor
@AllArgsConstructor
public class Client {

    /**
     * The client's unique ID.
     */
    private String clientId;

    /**
     * The client's email address.
     */
    private String email;

    /**
     * The client's date of birth in YYYYMMDD format.
     */
    private String dateOfBirth;

    /**
     * The client's country of residence.
     */
    private String country;

    /**
     * The client's postal code.
     */
    private String postalCode;

    /**
     * The type of identification document (e.g., SSN, Aadhar).
     */
    private String identificationType;

    /**
     * The hashed value of the identification document.
     */
    private String identificationValue;
}
