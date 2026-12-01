package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.FmtsRequest;
import com.tradewatch.backend.dtos.FmtsResponse;
import com.tradewatch.backend.dtos.RegistrationRequest;
import com.tradewatch.backend.exceptions.InvalidRegistrationRequestException;
import com.tradewatch.backend.mappers.AppUserMapper;
import com.tradewatch.backend.mappers.ClientMapper;
import com.tradewatch.backend.models.AppUser;
import com.tradewatch.backend.models.Client;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClientServiceTest {

    @Mock
    private ClientMapper clientMapper;

    @Mock
    private AppUserMapper appUserMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private ClientService clientService;

    private RegistrationRequest registrationRequest;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(clientService, "fmtsUrl", "http://localhost:3000/fmts/client");
        registrationRequest = new RegistrationRequest();
        registrationRequest.setEmail("test@example.com");
        registrationRequest.setPassword("password");
        registrationRequest.setName("Test User");
        registrationRequest.setDateOfBirth("1990-01-01");
        registrationRequest.setCountry("US");
        registrationRequest.setPostalCode("12345");
        registrationRequest.setIdentificationType("PASSPORT");
        registrationRequest.setIdentificationValue("X12345");
    }

    @SuppressWarnings("unchecked")
    @Test
    void registerClient_successWithFmts() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.empty());
        FmtsResponse fmtsResponse = new FmtsResponse();
        fmtsResponse.setClientId("fmts-client-id");
        when(restTemplate.postForObject(anyString(), any(FmtsRequest.class), any(Class.class))).thenReturn(fmtsResponse);
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-password");

        Map<String, String> response = clientService.registerClient(registrationRequest);

        assertEquals("fmts-client-id", response.get("clientId"));
        verify(appUserMapper).insertUser(any(AppUser.class));
        verify(clientMapper).insertClient(any());
    }

    @SuppressWarnings("unchecked")
    @Test
    void registerClient_successFmtsFallback() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.empty());
        when(restTemplate.postForObject(anyString(), any(FmtsRequest.class), any(Class.class))).thenReturn(null);
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-password");

        Map<String, String> response = clientService.registerClient(registrationRequest);

        assertNotNull(response.get("clientId"));
        assertNotEquals("fmts-client-id", response.get("clientId"));
        verify(appUserMapper).insertUser(any(AppUser.class));
        verify(clientMapper).insertClient(any());
    }

    @Test
    void registerClient_emailAlreadyExists() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(new AppUser()));

        assertThrows(InvalidRegistrationRequestException.class, () -> {
            clientService.registerClient(registrationRequest);
        });
    }

    @Test
    void findUsersByEmail_userFound() {
        AppUser user = new AppUser();
        user.setEmail("test@example.com");
        when(appUserMapper.findByEmail("test@example.com")).thenReturn(Optional.of(user));

        List<AppUser> users = clientService.findUsersByEmail("test@example.com");

        assertEquals(1, users.size());
        assertEquals("test@example.com", users.get(0).getEmail());
    }

    @Test
    void findUsersByEmail_userNotFound() {
        when(appUserMapper.findByEmail("test@example.com")).thenReturn(Optional.empty());

        List<AppUser> users = clientService.findUsersByEmail("test@example.com");

        assertTrue(users.isEmpty());
    }

    @Test
    void findUsersByEmail_nullEmail() {
        when(appUserMapper.findAll()).thenReturn(Collections.singletonList(new AppUser()));

        List<AppUser> users = clientService.findUsersByEmail(null);

        assertEquals(1, users.size());
    }

    @Test
    void findUsersByEmail_emptyEmail() {
        when(appUserMapper.findAll()).thenReturn(Collections.singletonList(new AppUser()));

        List<AppUser> users = clientService.findUsersByEmail("");

        assertEquals(1, users.size());
    }

    @SuppressWarnings("unchecked")
    @Test
    void registerClient_fmtsException() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.empty());
        when(restTemplate.postForObject(anyString(), any(FmtsRequest.class), any(Class.class))).thenThrow(new RuntimeException("FMTS down"));
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-password");

        Map<String, String> response = clientService.registerClient(registrationRequest);

        assertNotNull(response.get("clientId"));
        verify(appUserMapper).insertUser(any(AppUser.class));
        verify(clientMapper).insertClient(any());
    }

    @SuppressWarnings("unchecked")
    @Test
    void registerClient_fmtsResponseNoClientId() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.empty());
        FmtsResponse fmtsResponse = new FmtsResponse();
        fmtsResponse.setClientId(null);
        when(restTemplate.postForObject(anyString(), any(FmtsRequest.class), any(Class.class))).thenReturn(fmtsResponse);
        when(passwordEncoder.encode(anyString())).thenReturn("encoded-password");

        Map<String, String> response = clientService.registerClient(registrationRequest);

        assertNotNull(response.get("clientId"));
        verify(appUserMapper).insertUser(any(AppUser.class));
        verify(clientMapper).insertClient(any());
    }

    @Test
    void registerClient_genericException() {
        when(appUserMapper.findByEmail(anyString())).thenThrow(new RuntimeException("Database down"));

        assertThrows(RuntimeException.class, () -> {
            clientService.registerClient(registrationRequest);
        });
    }

    @Test
    void updateUserBalance_success() {
        AppUser user = new AppUser();
        user.setClientId("client1");
        user.setBalance(BigDecimal.valueOf(100));
        when(appUserMapper.findByClientId("client1")).thenReturn(user);

        AppUser updatedUser = clientService.updateUserBalance("client1", BigDecimal.valueOf(50));

        ArgumentCaptor<BigDecimal> balanceCaptor = ArgumentCaptor.forClass(BigDecimal.class);
        verify(appUserMapper).updateBalance(eq("client1"), balanceCaptor.capture());

        assertEquals(0, new BigDecimal("150").compareTo(balanceCaptor.getValue()));
        assertEquals(0, new BigDecimal("150").compareTo(updatedUser.getBalance()));
    }

    @Test
    void updateUserBalance_userNotFound() {
        when(appUserMapper.findByClientId("client1")).thenReturn(null);

        assertThrows(IllegalArgumentException.class, () -> {
            clientService.updateUserBalance("client1", BigDecimal.valueOf(50));
        });
    }

    @Test
    void createClient_withVariousDateFormats() {
        ArgumentCaptor<Client> clientCaptor = ArgumentCaptor.forClass(Client.class);

        // Test with 'T' in date
        registrationRequest.setDateOfBirth("1990-01-01T12:00:00.000Z");
        clientService.registerClient(registrationRequest);
        verify(clientMapper, atLeastOnce()).insertClient(clientCaptor.capture());
        assertEquals("19900101", clientCaptor.getValue().getDateOfBirth());

        // Test with long date string
        registrationRequest.setDateOfBirth("1990-01-01-some-extra-text");
        clientService.registerClient(registrationRequest);
        verify(clientMapper, atLeastOnce()).insertClient(clientCaptor.capture());
        assertEquals("19900101", clientCaptor.getValue().getDateOfBirth());

        // Test with null date
        registrationRequest.setDateOfBirth(null);
        clientService.registerClient(registrationRequest);
        verify(clientMapper, atLeastOnce()).insertClient(clientCaptor.capture());
        assertEquals("", clientCaptor.getValue().getDateOfBirth());
    }

    @Test
    void createAppUser_withNullEmail() {
        ArgumentCaptor<AppUser> userCaptor = ArgumentCaptor.forClass(AppUser.class);
        registrationRequest.setEmail(null);
        clientService.registerClient(registrationRequest);
        verify(appUserMapper, atLeastOnce()).insertUser(userCaptor.capture());
        assertNull(userCaptor.getValue().getEmail());
    }
}