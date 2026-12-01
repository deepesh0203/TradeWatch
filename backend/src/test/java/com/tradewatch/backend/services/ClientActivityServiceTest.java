package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.mappers.ClientActivityMapper;
import com.tradewatch.backend.models.ClientActivity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClientActivityServiceTest {

    @Mock
    private ClientActivityMapper clientActivityMapper;

    @InjectMocks
    private ClientActivityService clientActivityService;

    private ClientActivityDto clientActivityDto;

    @BeforeEach
    void setUp() {
        clientActivityDto = new ClientActivityDto();
        clientActivityDto.setClientId("test-client");
        clientActivityDto.setActivity("LOGIN");
        clientActivityDto.setDescription("User logged in");
    }

    @Test
    void logActivity_shouldBuildActivityAndCallMapper() {
        // Arrange
        ArgumentCaptor<ClientActivity> activityCaptor = ArgumentCaptor.forClass(ClientActivity.class);
        doNothing().when(clientActivityMapper).insertActivity(activityCaptor.capture());

        // Act
        clientActivityService.logActivity(clientActivityDto);

        // Assert
        verify(clientActivityMapper, times(1)).insertActivity(any(ClientActivity.class));

        ClientActivity capturedActivity = activityCaptor.getValue();
        assertEquals(clientActivityDto.getClientId(), capturedActivity.getClientId());
        assertEquals(clientActivityDto.getActivity(), capturedActivity.getActivity());
        assertEquals(clientActivityDto.getDescription(), capturedActivity.getDescription());
        assertNotNull(capturedActivity.getActivityDate());
    }

    @Test
    void getActivities_shouldCombineAndSortActivitiesFromMappers() {
        // Arrange
        String clientId = "test-client";
        LocalDateTime now = LocalDateTime.now();

        List<ClientActivityDto> clientActivities = new ArrayList<>(List.of(
                new ClientActivityDto(clientId, "LOGIN", "Logged in", now.minusHours(2)),
                new ClientActivityDto(clientId, "LOGOUT", "Logged out", now)
        ));

        List<ClientActivityDto> tradeActivities = List.of(
                new ClientActivityDto(clientId, "BUY", "Bought stock", now.minusHours(1))
        );

        when(clientActivityMapper.findClientActivities(clientId)).thenReturn(clientActivities);
        when(clientActivityMapper.findTradeActivities(clientId)).thenReturn(tradeActivities);

        // Act
        List<ClientActivityDto> result = clientActivityService.getActivities(clientId);

        // Assert
        assertEquals(3, result.size());
        assertEquals("LOGOUT", result.get(0).getActivity()); // most recent
        assertEquals("BUY", result.get(1).getActivity());
        assertEquals("LOGIN", result.get(2).getActivity()); // oldest

        verify(clientActivityMapper).findClientActivities(clientId);
        verify(clientActivityMapper).findTradeActivities(clientId);
    }

    @Test
    void getActivities_whenOneSourceIsEmpty_shouldReturnSortedList() {
        // Arrange
        String clientId = "test-client";
        LocalDateTime now = LocalDateTime.now();

        List<ClientActivityDto> clientActivities = new ArrayList<>(List.of(
                new ClientActivityDto(clientId, "LOGIN", "Logged in", now.minusHours(2)),
                new ClientActivityDto(clientId, "LOGOUT", "Logged out", now)
        ));

        when(clientActivityMapper.findClientActivities(clientId)).thenReturn(clientActivities);
        when(clientActivityMapper.findTradeActivities(clientId)).thenReturn(Collections.emptyList());

        // Act
        List<ClientActivityDto> result = clientActivityService.getActivities(clientId);

        // Assert
        assertEquals(2, result.size());
        assertEquals("LOGOUT", result.get(0).getActivity());
        assertEquals("LOGIN", result.get(1).getActivity());
    }

    @Test
    void getActivities_whenBothSourcesAreEmpty_shouldReturnEmptyList() {
        // Arrange
        String clientId = "test-client";
        when(clientActivityMapper.findClientActivities(clientId)).thenReturn(Collections.emptyList());
        when(clientActivityMapper.findTradeActivities(clientId)).thenReturn(Collections.emptyList());

        // Act
        List<ClientActivityDto> result = clientActivityService.getActivities(clientId);

        // Assert
        assertTrue(result.isEmpty());
    }
}