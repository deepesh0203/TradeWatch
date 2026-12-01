package com.tradewatch.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * Data Transfer Object for requests to the FMTS service.
 */
@Data
@AllArgsConstructor
public class FmtsRequest {

    /**
     * The client ID (sent as empty).
     */
    private String clientId;

    /**
     * The user's email address.
     */
    private String email;
}
