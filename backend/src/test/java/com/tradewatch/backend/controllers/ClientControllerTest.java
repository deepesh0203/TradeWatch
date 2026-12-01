package com.tradewatch.backend.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradewatch.backend.dtos.RegistrationRequest;
import com.tradewatch.backend.exceptions.InvalidRegistrationRequestException;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.services.ClientService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ClientController.class)
class ClientControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @SuppressWarnings("removal")
    @MockBean
    private ClientService clientService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser
    void register_success() throws Exception {
        RegistrationRequest request = new RegistrationRequest();
        request.setEmail("test@example.com");
        request.setPassword("password");

        Map<String, String> response = Map.of("clientId", "123", "message", "Client registered successfully");

        when(clientService.registerClient(any(RegistrationRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(response)));
    }

    @Test
    @WithMockUser
    void register_invalidRequest() throws Exception {
        RegistrationRequest request = new RegistrationRequest();
        request.setEmail("test@example.com");
        request.setPassword("password");

        when(clientService.registerClient(any(RegistrationRequest.class)))
                .thenThrow(new InvalidRegistrationRequestException("Invalid registration request"));

        mockMvc.perform(post("/api/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void getUsersByEmail_withEmail() throws Exception {
        AppUser user = new AppUser();
        user.setEmail("test@example.com");
        List<AppUser> users = Collections.singletonList(user);

        when(clientService.findUsersByEmail("test@example.com")).thenReturn(users);

        mockMvc.perform(get("/api/users").param("email", "test@example.com"))
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(users)));
    }

    @Test
    @WithMockUser
    void getUsersByEmail_withoutEmail() throws Exception {
        AppUser user1 = new AppUser();
        user1.setEmail("test1@example.com");
        AppUser user2 = new AppUser();
        user2.setEmail("test2@example.com");
        List<AppUser> users = List.of(user1, user2);

        when(clientService.findUsersByEmail(null)).thenReturn(users);

        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(users)));
    }

    @Test
    @WithMockUser
    void updateBalance_success() throws Exception {
        String clientId = "123";
        BigDecimal amount = BigDecimal.valueOf(100);
        AppUser updatedUser = new AppUser();
        updatedUser.setClientId(clientId);
        updatedUser.setBalance(BigDecimal.valueOf(1100));

        when(clientService.updateUserBalance(eq(clientId), eq(amount))).thenReturn(updatedUser);

        mockMvc.perform(patch("/api/users/{clientId}/balance", clientId).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("amount", amount))))
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(updatedUser)));
    }

    @Test
    @WithMockUser
    void updateBalance_missingAmount() throws Exception {
        String clientId = "123";

        mockMvc.perform(patch("/api/users/{clientId}/balance", clientId).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of())))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void updateBalance_userNotFound() throws Exception {
        String clientId = "123";
        BigDecimal amount = BigDecimal.valueOf(100);

        when(clientService.updateUserBalance(eq(clientId), eq(amount))).thenThrow(new IllegalArgumentException("User not found"));

        mockMvc.perform(patch("/api/users/{clientId}/balance", clientId).with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("amount", amount))))
                .andExpect(status().isBadRequest());
    }
}