package com.tradewatch.backend.dtos;

import lombok.Data;

/**
 * Data Transfer Object for responses from the FMTS service.
 */
@Data
public class FmtsResponse {

    /**
     * The client ID returned by the FMTS service.
     */
    private String clientId;

    /**
     * The user's email address.
     */
    private String email;

    /**
     * The token returned by the FMTS service.
     */
    private String token;
}
