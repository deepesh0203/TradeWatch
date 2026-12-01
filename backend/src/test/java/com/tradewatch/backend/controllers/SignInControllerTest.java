package com.tradewatch.backend.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradewatch.backend.dtos.LogoutRequest;
import com.tradewatch.backend.dtos.SignInRequest;
import com.tradewatch.backend.dtos.SignInResponse;
import com.tradewatch.backend.exceptions.InvalidCredentialsException;
import com.tradewatch.backend.services.ClientActivityService;
import com.tradewatch.backend.services.SignInService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SignInController.class)
class SignInControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @SuppressWarnings("removal")
    @MockBean
    private SignInService signInService;

    @SuppressWarnings("removal")
    @MockBean
    private ClientActivityService clientActivityService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser
    void signIn_success() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("test@example.com");
        request.setPassword("password");

        SignInResponse response = new SignInResponse();
        response.setClientId("client-id");
        response.setFmtsClientId("fmts-client-id");
        response.setToken("fmts-token");

        when(signInService.signIn(any(SignInRequest.class))).thenReturn(response);
        doNothing().when(clientActivityService).logActivity(any());

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(response)));
    }

    @Test
    @WithMockUser
    void signIn_invalidCredentials() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("test@example.com");
        request.setPassword("wrong-password");

        when(signInService.signIn(any(SignInRequest.class))).thenThrow(new InvalidCredentialsException("Invalid credentials"));

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void logout_success() throws Exception {
        LogoutRequest request = new LogoutRequest();
        request.setClientId("client-id");

        doNothing().when(clientActivityService).logActivity(any());

        mockMvc.perform(post("/api/logout").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().string("Logout logged successfully"));
    }

    @Test
    @WithMockUser
    void logout_missingClientId() throws Exception {
        LogoutRequest request = new LogoutRequest();

        mockMvc.perform(post("/api/logout").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("ClientId missing"));
    }

    @Test
    @WithMockUser
    void signIn_missingEmail() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setPassword("password");

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void signIn_missingPassword() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("test@example.com");

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void logout_invalidClientId() throws Exception {
        LogoutRequest request = new LogoutRequest();
        request.setClientId("invalid-client-id");

        doNothing().when(clientActivityService).logActivity(any());

        mockMvc.perform(post("/api/logout").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(content().string("Logout logged successfully"));
    }

    @Test
    @WithMockUser
    void signIn_unexpectedException() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("test@example.com");
        request.setPassword("password");

        when(signInService.signIn(any(SignInRequest.class))).thenThrow(new RuntimeException("Unexpected error"));

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isInternalServerError());
    }

    @Test
    @WithMockUser
    void signIn_emptyEmail() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("");
        request.setPassword("password");

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void signIn_emptyPassword() throws Exception {
        SignInRequest request = new SignInRequest();
        request.setEmail("test@example.com");
        request.setPassword("");

        mockMvc.perform(post("/api/signin").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void logout_emptyClientId() throws Exception {
        LogoutRequest request = new LogoutRequest();
        request.setClientId("");

        mockMvc.perform(post("/api/logout").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("ClientId missing"));
    }

    @Test
    @WithMockUser
    void logout_unexpectedException() throws Exception {
        LogoutRequest request = new LogoutRequest();
        request.setClientId("client-id");

        doThrow(new RuntimeException("Database down")).when(clientActivityService).logActivity(any());

        mockMvc.perform(post("/api/logout").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isInternalServerError())
                .andExpect(content().string("Failed to log logout"));
    }
}