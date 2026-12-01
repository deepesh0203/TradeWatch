package com.tradewatch.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for client activity log.
 */
@Data

@NoArgsConstructor
@AllArgsConstructor
public class ClientActivityDto {

    private String clientId;

    private String activity;

    private String description;

    private LocalDateTime activityDate;
}
