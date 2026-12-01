package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.services.ClientActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller for handling client activity logging.
 */
@RestController
@RequestMapping("/api/activity")
@RequiredArgsConstructor
public class ClientActivityController {

    private final ClientActivityService clientActivityService;

    /**
     * Logs a client activity.
     * @param clientActivityDto The activity details to log.
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void logActivity(@RequestBody ClientActivityDto clientActivityDto) {
        clientActivityService.logActivity(clientActivityDto);
    }

    @GetMapping("/{clientId}")
    public ResponseEntity<List<ClientActivityDto>> getClientActivity(@PathVariable String clientId) {
        List<ClientActivityDto> activities = clientActivityService.getActivities(clientId);
        return ResponseEntity.ok(activities);
    }
}