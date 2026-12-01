package com.tradewatch.backend.exceptions;

import org.springframework.aot.generate.Generated;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Exception thrown when a registration request is invalid.
 */
@Generated
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InvalidRegistrationRequestException extends RuntimeException {

    /**
     * Constructs a new InvalidRegistrationRequestException with the specified detail message.
     *
     * @param message the detail message.
     */
    public InvalidRegistrationRequestException(String message) {
        super(message);
    }
}
