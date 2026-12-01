package com.tradewatch.backend.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

import javax.annotation.processing.Generated;

/**
 * Represents a client activity log entry in the database.
 */
@Data
@Generated("Lombok")
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientActivity {

    private String clientId;

    private String activity;

    private String description;

    private LocalDateTime activityDate;

}