package com.tradewatch.backend.models;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import javax.annotation.processing.Generated;

import java.math.BigDecimal;

/**
 * Represents an application user.
 */
@Data
@Generated("Lombok")
@NoArgsConstructor
@AllArgsConstructor
public class AppUser {

    /**
     * The client ID, linking the user to a client record.
     */
    private String clientId;

    /**
     * The user's email address.
     */
    private String email;

    /**
     * The user's hashed password.
     */
    private String passwordHash;

    /**
     * The user's account balance.
     */
    private BigDecimal balance;

    /**
     * The user's net worth.
     */
    private BigDecimal netWorth;

    /**
     * The user's overall gains.
     */
    private BigDecimal overallGains;

    /**
     * The user's full name.
     */
    private String name;
}
