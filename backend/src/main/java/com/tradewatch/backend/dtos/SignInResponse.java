package com.tradewatch.backend.dtos;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Data Transfer Object for sign-in responses.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class SignInResponse {

    /**
     * The client ID from the main application.
     */
    @JsonProperty("clientid")
    private String clientId;

    /**
     * The client ID from the FMTS service.
     */
    @JsonProperty("fmtsClientid")
    private String fmtsClientId;

    /**
     * The token from the FMTS service.
     */
    private String token;
}
