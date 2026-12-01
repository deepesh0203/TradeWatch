package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.FmtsRequest;
import com.tradewatch.backend.dtos.FmtsResponse;
import com.tradewatch.backend.dtos.SignInRequest;
import com.tradewatch.backend.dtos.SignInResponse;
import com.tradewatch.backend.exceptions.InvalidCredentialsException;
import com.tradewatch.backend.mappers.AppUserMapper;
import com.tradewatch.backend.models.AppUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 * Service for handling user sign-in.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SignInService {

    private final AppUserMapper appUserMapper;
    private final PasswordEncoder passwordEncoder;
    private final RestTemplate restTemplate;
        private final TokenManager tokenManager;   


    @Value("${fmts.url:http://localhost:3000/fmts/client}")
    private String fmtsUrl;

    /**
     * Authenticates a user, calls the FMTS service, and returns a sign-in response.
     *
     * @param request the sign-in request containing the user's email and password.
     * @return a SignInResponse containing the client ID, FMTS client ID, and token.
     * @throws InvalidCredentialsException if the credentials are invalid.
     */
    public SignInResponse signIn(SignInRequest request) {
        String normalizedEmail = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase();
        log.info("Attempting to sign in user with email: {}", normalizedEmail);

        AppUser appUser = appUserMapper.findByEmail(normalizedEmail)
                .orElseThrow(() -> {
                    log.warn("Sign-in failed for email: {}. User not found.", normalizedEmail);
                    return new InvalidCredentialsException("Invalid email or password.");
                });

        if (!passwordEncoder.matches(request.getPassword(), appUser.getPasswordHash())) {
            log.warn("Sign-in failed for email: {}. Invalid password.", normalizedEmail);
            throw new InvalidCredentialsException("Invalid email or password.");
        }
        log.info("User authenticated successfully for email: {}. Calling FMTS service.", normalizedEmail);
        FmtsRequest fmtsRequest = new FmtsRequest("", normalizedEmail);
        FmtsResponse fmtsResponse = null;
        try {
            fmtsResponse = restTemplate.postForObject(fmtsUrl, fmtsRequest, FmtsResponse.class);
        } catch (Exception ex) {
            log.warn("FMTS service call failed for email: {}. Continuing without FMTS data. Error: {}", normalizedEmail, ex.toString());
        }

        if (fmtsResponse == null) {
            log.info("FMTS response is null or unavailable for email: {}. Returning sign-in response without FMTS metadata.", normalizedEmail);
            return new SignInResponse(appUser.getClientId(), null, null);
        }

        log.info("Successfully received response from FMTS service for email: {}.", normalizedEmail);
        tokenManager.setToken(appUser.getClientId(), fmtsResponse.getToken());
        log.info("Stored token for clientId: " + appUser.getClientId()+ " token: " + fmtsResponse.getToken());
        SignInResponse response = new SignInResponse();
        response.setClientId(appUser.getClientId());
        response.setFmtsClientId(fmtsResponse.getClientId());
        response.setToken(fmtsResponse.getToken());

        return response;
    }
}
