package com.tradewatch.backend.exceptions;

import org.springframework.aot.generate.Generated;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Exception thrown when a user provides invalid credentials during sign-in.
 */
@Generated
@ResponseStatus(HttpStatus.UNAUTHORIZED)
public class InvalidCredentialsException extends RuntimeException {

    /**
     * Constructs a new InvalidCredentialsException with the specified detail message.
     *
     * @param message the detail message.
     */
    public InvalidCredentialsException(String message) {
        super(message);
    }
}
