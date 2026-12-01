package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.FmtsRequest;
import com.tradewatch.backend.dtos.FmtsResponse;
import com.tradewatch.backend.dtos.RegistrationRequest;
import com.tradewatch.backend.exceptions.InvalidRegistrationRequestException;
import com.tradewatch.backend.mappers.AppUserMapper;
import com.tradewatch.backend.mappers.ClientMapper;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Client;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.UUID;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Service for handling client-related operations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ClientService {

    private final ClientMapper clientMapper;
    private final AppUserMapper appUserMapper;
    private final PasswordEncoder passwordEncoder;
    private final RestTemplate restTemplate;

    @Value("${fmts.url:http://localhost:3000/fmts/client}")
    private String fmtsUrl;

    /**
     * Registers a new client by calling the FMTS service to get a client ID.
     *
     * @param request the registration request containing the client and user details.
     * @return a map containing the new client's ID and a success message.
     * @throws InvalidRegistrationRequestException if the registration request is invalid.
     */
    @Transactional
    public Map<String, String> registerClient(RegistrationRequest request) {
        try {
            validateRegistrationRequest(request);

            if (appUserMapper.findByEmail(request.getEmail()).isPresent()) {
                throw new InvalidRegistrationRequestException("Email is already in use.");
            }

            log.info("Calling FMTS service to get new clientId for email: {}", request.getEmail());
            FmtsRequest fmtsRequest = new FmtsRequest("", request.getEmail());
            FmtsResponse fmtsResponse = null;
            String clientId = null;
            try {
                fmtsResponse = restTemplate.postForObject(fmtsUrl, fmtsRequest, FmtsResponse.class);
                if (fmtsResponse != null && StringUtils.hasText(fmtsResponse.getClientId())) {
                    clientId = fmtsResponse.getClientId();
                    log.info("Successfully received clientId: {} from FMTS service.", clientId);
                } else {
                    log.warn("FMTS service did not return a clientId for email: {}. Falling back to generated clientId.", request.getEmail());
                }
            } catch (Exception ex) {
                log.warn("FMTS service call failed for email: {}. Falling back to generated clientId. Error: {}", request.getEmail(), ex.toString());
            }

            if (clientId == null) {
                // Fallback for dev environments where FMTS is not available
                clientId = UUID.randomUUID().toString();
                log.info("Using generated fallback clientId: {}", clientId);
            }

            AppUser appUser = createAppUser(request, clientId);
            Client client = createClient(request, clientId);

            log.info("Inserting AppUser for email: {}", request.getEmail());
            appUserMapper.insertUser(appUser);
            log.info("Inserted AppUser for email: {}", request.getEmail());

            log.info("Inserting Client with clientId: {}", clientId);
            clientMapper.insertClient(client);
            log.info("Inserted Client with clientId: {}", clientId);

            Map<String, String> response = new HashMap<>();
            response.put("clientId", clientId);
            response.put("message", "Client registered successfully");
            return response;
        } catch (Exception e) {
            log.error("Error during client registration for email: {}", request.getEmail(), e);
            // rethrow to let Spring return 500, but log contains stacktrace
            throw e;
        }
    }

    /**
     * Validates the registration request.
     *
     * @param request the registration request to validate.
     * @throws InvalidRegistrationRequestException if the registration request is invalid.
     */
    private void validateRegistrationRequest(RegistrationRequest request) {
        // This method is now redundant if @Valid is used in the controller.
        // It can be kept for non-controller entry points or removed if not needed.
    }

    /**
     * Creates a new AppUser from the registration request.
     *
     * @param request  the registration request.
     * @param clientId the client ID.
     * @return the new AppUser.
     */
    private AppUser createAppUser(RegistrationRequest request, String clientId) {
        AppUser appUser = new AppUser();
        appUser.setClientId(clientId);
        appUser.setName(request.getName());
    // Store emails normalized to lowercase to make lookups predictable.
    String email = request.getEmail() == null ? null : request.getEmail().trim().toLowerCase(Locale.ROOT);
    appUser.setEmail(email);
    appUser.setPasswordHash(passwordEncoder.encode(request.getPassword()));
    // Give new users a starting balance of 10,000
    appUser.setBalance(BigDecimal.valueOf(10000));
    // With no holdings yet, initial netWorth equals starting balance
    appUser.setNetWorth(BigDecimal.valueOf(10000));
    appUser.setOverallGains(BigDecimal.ZERO);
        return appUser;
    }

    /**
     * Creates a new Client from the registration request.
     *
     * @param request  the registration request.
     * @param clientId the client ID.
     * @return the new Client.
     */
    private Client createClient(RegistrationRequest request, String clientId) {
        Client client = new Client();
        client.setClientId(clientId);
        client.setEmail(request.getEmail());
        // Normalize dateOfBirth to YYYYMMDD (8 chars). Incoming values may be YYYY-MM-DD or
        // full ISO timestamps (e.g. 1990-01-01T00:00:00.000Z). Extract date part then remove hyphens.
        String dobRaw = request.getDateOfBirth() == null ? "" : request.getDateOfBirth().trim();
        String datePart = dobRaw;
        int tIdx = dobRaw.indexOf('T');
        if (tIdx > 0) {
            datePart = dobRaw.substring(0, tIdx);
        }
        if (datePart.length() > 10) {
            datePart = datePart.substring(0, 10);
        }
        String formattedDate = datePart.replace("-", "");
        // Ensure we don't exceed the DB column length; truncate if necessary
        if (formattedDate.length() > 8) {
            formattedDate = formattedDate.substring(0, 8);
        }
        client.setDateOfBirth(formattedDate);
        client.setCountry(request.getCountry());
        client.setPostalCode(request.getPostalCode());
        client.setIdentificationType(request.getIdentificationType());
        client.setIdentificationValue(request.getIdentificationValue());
        return client;
    }

    /**
     * Finds users by email. Returns an empty list if email is null or not found.
     * This mirrors the json-server behavior that returned an array for the frontend.
     */
    public java.util.List<AppUser> findUsersByEmail(String email) {
        if (email == null || email.isEmpty()) {
            // Return all users when no email query param is provided (mimic json-server behavior)
            return appUserMapper.findAll();
        }
        return appUserMapper.findByEmail(email)
                .map(java.util.List::of)
                .orElseGet(java.util.Collections::emptyList);
    }

    /**
     * Updates the wallet balance for a user.
     *
     * @param clientId the ID of the user whose balance is to be updated.
     * @param amount the amount to add to the user's wallet.
     */
    @Transactional
public AppUser updateUserBalance(String clientId, BigDecimal amount) {
    AppUser user = appUserMapper.findByClientId(clientId); // returns AppUser
    if (user == null) {
        throw new IllegalArgumentException("User not found");
    }

    BigDecimal newBalance = user.getBalance().add(amount);
    user.setBalance(newBalance);

    appUserMapper.updateBalance(clientId, newBalance); // use mapper to persist
    log.info("Updated balance for user {}: new balance is {}", clientId, newBalance);

    user.setBalance(newBalance);
    return user;
}

}
