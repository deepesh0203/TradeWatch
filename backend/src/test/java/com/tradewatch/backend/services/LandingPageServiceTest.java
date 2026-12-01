package com.tradewatch.backend.services;

import com.tradewatch.backend.mappers.LandingPageMapper;
import com.tradewatch.backend.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LandingPageServiceTest {

    private LandingPageMapper mapper;
    private LandingPageService service;

    @BeforeEach
    void setUp() {
        mapper = Mockito.mock(LandingPageMapper.class);
        service = new LandingPageService(mapper);
    }

    @Test
    void testGetProfileStats_ReturnsUser_WhenMapperReturnsUser() {
        // Arrange
        String clientId = "client123";
        User expectedUser = new User("test@example.com", "secret");

        when(mapper.getProfileStats(clientId)).thenReturn(expectedUser);

        // Act
        User actualUser = service.getProfileStats(clientId);

        // Assert
        assertNotNull(actualUser);
        assertEquals("test@example.com", actualUser.getEmail());
        assertEquals("secret", actualUser.getPassword());
        verify(mapper, times(1)).getProfileStats(clientId);
    }

    @Test
    void testGetProfileStats_ReturnsNull_WhenMapperReturnsNull() {
        // Arrange
        String clientId = "unknown";
        when(mapper.getProfileStats(clientId)).thenReturn(null);

        // Act
        User actualUser = service.getProfileStats(clientId);

        // Assert
        assertNull(actualUser);
        verify(mapper, times(1)).getProfileStats(clientId);
    }
}
