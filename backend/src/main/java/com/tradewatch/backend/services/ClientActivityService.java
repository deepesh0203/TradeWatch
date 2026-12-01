package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.ClientActivityDto;
import com.tradewatch.backend.mappers.ClientActivityMapper;
import com.tradewatch.backend.models.ClientActivity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for handling client activity logging.
 */
@Service
@RequiredArgsConstructor
public class ClientActivityService {

    private final ClientActivityMapper clientActivityMapper;

    public void logActivity(ClientActivityDto clientActivityDto) {
        ClientActivity activity = ClientActivity.builder()
                .clientId(clientActivityDto.getClientId())
                .activity(clientActivityDto.getActivity())
                .description(clientActivityDto.getDescription())
                .activityDate(LocalDateTime.now())
                .build();
        clientActivityMapper.insertActivity(activity);
    }

    public List<ClientActivityDto> getActivities(String clientId) {
        List<ClientActivityDto> activities = clientActivityMapper.findClientActivities(clientId);
        List<ClientActivityDto> trades = clientActivityMapper.findTradeActivities(clientId);
        activities.addAll(trades);
        activities.sort((a, b) -> b.getActivityDate().compareTo(a.getActivityDate()));

        return activities;
    }
}