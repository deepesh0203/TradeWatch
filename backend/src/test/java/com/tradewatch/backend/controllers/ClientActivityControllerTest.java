package com.tradewatch.backend.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.services.ClientActivityService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = ClientActivityController.class, excludeAutoConfiguration = {org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class})

class ClientActivityControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @SuppressWarnings("removal")
    @MockBean
    private ClientActivityService clientActivityService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void logActivity_ShouldCallServiceAndReturnCreated() throws Exception {
        // Arrange
        ClientActivityDto dto = new ClientActivityDto("client123", "LOGIN", "User logged in", LocalDateTime.now());

        // Act & Assert
        mockMvc.perform(post("/api/activity")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated());

        // Capture argument passed to service
        ArgumentCaptor<ClientActivityDto> captor = ArgumentCaptor.forClass(ClientActivityDto.class);
        verify(clientActivityService, times(1)).logActivity(captor.capture());

        ClientActivityDto captured = captor.getValue();
        assertThat(captured.getClientId()).isEqualTo("client123");
        assertThat(captured.getActivity()).isEqualTo("LOGIN");
        assertThat(captured.getDescription()).isEqualTo("User logged in");
    }

    @Test
    void getClientActivity_ShouldReturnListOfActivities() throws Exception {
        // Arrange
        List<ClientActivityDto> activities = List.of(
                new ClientActivityDto("client123", "LOGIN", "User logged in", LocalDateTime.now()),
                new ClientActivityDto("client123", "LOGOUT", "User logged out", LocalDateTime.now())
        );
        when(clientActivityService.getActivities("client123")).thenReturn(activities);

        // Act & Assert
        mockMvc.perform(get("/api/activity/client123")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.size()").value(2))
                .andExpect(jsonPath("$[0].activity").value("LOGIN"))
                .andExpect(jsonPath("$[1].activity").value("LOGOUT"));

        verify(clientActivityService, times(1)).getActivities("client123");
    }
}
