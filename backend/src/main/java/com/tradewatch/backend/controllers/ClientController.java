package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.RegistrationRequest;
import com.tradewatch.backend.services.ClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import com.tradewatch.backend.models.AppUser;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Controller for handling client-related API endpoints.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class ClientController {

    private final ClientService clientService;

    /**
     * Registers a new client.
     *
     * @param registrationRequest the registration request containing the client and user details.
     * @return a ResponseEntity containing a map with the new client's ID and a success message.
     */
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@RequestBody RegistrationRequest registrationRequest) {
        return ResponseEntity.ok(clientService.registerClient(registrationRequest));
    }

    @GetMapping("/users")
    public ResponseEntity<java.util.List<com.tradewatch.backend.models.AppUser>> getUsersByEmail(@RequestParam(required = false) String email) {
        // Frontend expects an array result similar to json-server behavior
        java.util.List<com.tradewatch.backend.models.AppUser> users = clientService.findUsersByEmail(email);
        return ResponseEntity.ok(users);
    }

    /**
     * Updates the wallet balance for a user.
     *
     * @param clientId the ID of the user whose balance is to be updated.
     * @param amount the amount to add to the user's wallet.
     * @return a ResponseEntity indicating the success of the operation.
     */
    @PatchMapping("/users/{clientId}/balance")
public ResponseEntity<AppUser> updateBalance(
        @PathVariable String clientId,
        @RequestBody Map<String, BigDecimal> request) {

    BigDecimal amount = request.get("amount");
    if (amount == null) {
        return ResponseEntity.badRequest().build();
    }

    try {
        AppUser updatedUser = clientService.updateUserBalance(clientId, amount);
        return ResponseEntity.ok(updatedUser);
    } catch (IllegalArgumentException e) {
        return ResponseEntity.badRequest().build();
    }
}

}
