package com.tradewatch.backend.services;

import com.tradewatch.backend.dtos.FmtsResponse;
import com.tradewatch.backend.dtos.SignInRequest;
import com.tradewatch.backend.dtos.SignInResponse;
import com.tradewatch.backend.exceptions.InvalidCredentialsException;
import com.tradewatch.backend.mappers.AppUserMapper;
import com.tradewatch.backend.models.AppUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SignInServiceTest {

    @Mock
    private AppUserMapper appUserMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private RestTemplate restTemplate;

    @Mock
    private TokenManager tokenManager;

    @InjectMocks
    private SignInService signInService;

    private SignInRequest signInRequest;
    private AppUser appUser;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(signInService, "fmtsUrl", "http://localhost:3000/fmts/client");

        signInRequest = new SignInRequest();
        signInRequest.setEmail("test@example.com");
        signInRequest.setPassword("password");

        appUser = new AppUser();
        appUser.setClientId("client-id");
        appUser.setEmail("test@example.com");
        appUser.setPasswordHash("encoded-password");
    }

    @Test
    void signIn_successWithFmts() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(appUser));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);

        FmtsResponse fmtsResponse = new FmtsResponse();
        fmtsResponse.setClientId("fmts-client-id");
        fmtsResponse.setToken("fmts-token");
        when(restTemplate.postForObject(anyString(), any(), any())).thenReturn(fmtsResponse);

        SignInResponse response = signInService.signIn(signInRequest);

        assertEquals("client-id", response.getClientId());
        assertEquals("fmts-client-id", response.getFmtsClientId());
        assertEquals("fmts-token", response.getToken());
        verify(tokenManager).setToken("client-id", "fmts-token");
    }

    @Test
    void signIn_successFmtsFallback() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(appUser));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);
        when(restTemplate.postForObject(anyString(), any(), any())).thenReturn(null);

        SignInResponse response = signInService.signIn(signInRequest);

        assertEquals("client-id", response.getClientId());
        assertNull(response.getFmtsClientId());
        assertNull(response.getToken());
    }

    @Test
    void signIn_userNotFound() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class, () -> {
            signInService.signIn(signInRequest);
        });
    }

    @Test
    void signIn_invalidPassword() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(appUser));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(false);

        assertThrows(InvalidCredentialsException.class, () -> {
            signInService.signIn(signInRequest);
        });
    }

    @Test
    void signIn_nullEmail() {
        signInRequest.setEmail(null);
        when(appUserMapper.findByEmail(eq(""))).thenReturn(Optional.empty());
        assertThrows(InvalidCredentialsException.class, () -> {
            signInService.signIn(signInRequest);
        });
    }

    @Test
    void signIn_fmtsException() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(appUser));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);
        when(restTemplate.postForObject(anyString(), any(), any())).thenThrow(new RuntimeException("FMTS is down"));

        SignInResponse response = signInService.signIn(signInRequest);

        assertEquals("client-id", response.getClientId());
        assertNull(response.getFmtsClientId());
        assertNull(response.getToken());
    }

    @Test
    void signIn_fmtsResponseWithNullToken() {
        when(appUserMapper.findByEmail(anyString())).thenReturn(Optional.of(appUser));
        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);

        FmtsResponse fmtsResponse = new FmtsResponse();
        fmtsResponse.setClientId("fmts-client-id");
        fmtsResponse.setToken(null);
        when(restTemplate.postForObject(anyString(), any(), any())).thenReturn(fmtsResponse);

        SignInResponse response = signInService.signIn(signInRequest);

        assertEquals("client-id", response.getClientId());
        assertEquals("fmts-client-id", response.getFmtsClientId());
        assertNull(response.getToken());
        verify(tokenManager).setToken("client-id", null);
    }
}
