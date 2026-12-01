package com.tradewatch.backend.dtos;

import lombok.Data;

/**
 * Data Transfer Object for sign-in requests.
 */
@Data
public class SignInRequest {

    /**
     * The user's email address.
     */
    private String email;

    /**
     * The user's password.
     */
    private String password;
}
