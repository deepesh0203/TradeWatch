package com.tradewatch.backend.controllers;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.dtos.LogoutRequest;
import com.tradewatch.backend.dtos.SignInRequest;
import com.tradewatch.backend.dtos.SignInResponse;
import com.tradewatch.backend.exceptions.InvalidCredentialsException;
import com.tradewatch.backend.services.ClientActivityService;
import com.tradewatch.backend.services.SignInService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for handling user sign-in and sign-out.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SignInController {

    private final SignInService signInService;
    private final ClientActivityService clientActivityService;

    /**
     * Authenticates a user and returns a sign-in response.
     */
    @PostMapping("/signin")
    public ResponseEntity<SignInResponse> signIn(@RequestBody SignInRequest request) {
        try {
            if (request.getEmail() == null || request.getEmail().isEmpty()) {
                return ResponseEntity.badRequest().body(null);
            }
            if (request.getPassword() == null || request.getPassword().isEmpty()) {
                return ResponseEntity.badRequest().body(null);
            }

            SignInResponse response = signInService.signIn(request);

            // Log the sign-in activity
            ClientActivityDto activityDto = new ClientActivityDto();
            activityDto.setClientId(response.getClientId());
            activityDto.setActivity("LOGIN");
            activityDto.setDescription("User logged in successfully.");
            clientActivityService.logActivity(activityDto);

            return ResponseEntity.ok(response);
        } catch (InvalidCredentialsException e) {
            return ResponseEntity.status(401).build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    /**
     * Logs out a user and records the activity.
     */
    @PostMapping("/logout")
    public ResponseEntity<String> logout(@RequestBody LogoutRequest request) {
        try {
            String clientId = request.getClientId();
            if (clientId == null || clientId.isEmpty()) {
                return ResponseEntity.badRequest().body("ClientId missing");
            }

            ClientActivityDto activityDto = new ClientActivityDto();
            activityDto.setClientId(clientId);
            activityDto.setActivity("LOGOUT");
            activityDto.setDescription("User logged out successfully.");
            clientActivityService.logActivity(activityDto);

            return ResponseEntity.ok("Logout logged successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to log logout");
        }
    }
}
