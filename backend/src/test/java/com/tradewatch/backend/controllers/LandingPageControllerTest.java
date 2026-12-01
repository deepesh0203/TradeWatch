package com.tradewatch.backend.controllers;

import com.tradewatch.backend.models.User;
import com.tradewatch.backend.services.LandingPageService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(LandingPageController.class)
@AutoConfigureMockMvc(addFilters = false)  // ✅ disables Spring Security filters for tests
class LandingPageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @SuppressWarnings("removal")
    @MockBean
    private LandingPageService service;

    @Test
    void testGetProfileStats_ReturnsUser() throws Exception {
        String clientId = "client123";
        User user = new User("test@example.com", "secret");

        // Mock service response
        when(service.getProfileStats(clientId)).thenReturn(user);

        // Perform GET request
        mockMvc.perform(get("/api/landing/profile/{clientId}", clientId)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("test@example.com"))
                .andExpect(jsonPath("$.password").value("secret"));
    }
}
