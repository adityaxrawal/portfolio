package com.backend.portfolio;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Properties;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.servlet.MockMvc;

import com.backend.portfolio.interceptor.RateLimitInterceptor;
import com.github.benmanes.caffeine.cache.LoadingCache;

import io.github.bucket4j.Bucket;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;

@SpringBootTest
@AutoConfigureMockMvc
class PortfolioWebSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private LoadingCache<String, Bucket> rateLimitCache;

    @MockBean
    private JavaMailSender mailSender;

    @BeforeEach
    void resetBuckets() {
        rateLimitCache.invalidateAll();
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(Session.getInstance(new Properties())));
    }

    @Test
    void healthEndpointReturnsOkWithoutRateLimiting() throws Exception {
        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("ok")))
                .andExpect(header().string("Strict-Transport-Security", containsString("max-age=31536000")));
    }

    @Test
    void getOnContactReturns405WithAllowPost() throws Exception {
        mockMvc.perform(get("/contact"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(header().string("Allow", containsString("POST")))
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void unknownRouteReturns404Json() throws Exception {
        mockMvc.perform(get("/does-not-exist"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void invalidJsonReturns400() throws Exception {
        mockMvc.perform(post("/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{bad-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void unsupportedMediaTypeReturns415() throws Exception {
        mockMvc.perform(post("/contact")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("hello"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void corsAllowsConfiguredOriginWithoutCredentialsAndExposesRateLimitHeaders() throws Exception {
        mockMvc.perform(options("/contact")
                        .header("Origin", "https://adityarawal.com")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://adityarawal.com"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));
    }

    @Test
    void corsExposesRetryAfterHeaderOnActualPost() throws Exception {
        mockMvc.perform(post("/contact")
                        .header("Origin", "https://adityarawal.com")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Aditya\",\"email\":\"visitor@example.com\",\"subject\":\"Hello\",\"message\":\"Testing CORS headers cleanly\"}"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Expose-Headers", containsString("X-Rate-Limit-Retry-After-Seconds")))
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void corsRejectsUnknownOrigin() throws Exception {
        mockMvc.perform(options("/contact")
                        .header("Origin", "https://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void resolveClientIPUsesRightMostForwardedAddressToPreventSpoofing() {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("X-Forwarded-For", "1.2.3.4, 203.0.113.42");
        request.setRemoteAddr("10.0.0.1");

        assertEquals("203.0.113.42", RateLimitInterceptor.resolveClientIP(request));
    }

    @Test
    void spoofedLeftHandForwardedForDoesNotBypassRateLimit() throws Exception {
        String payload = "{\"name\":\"Aditya\",\"email\":\"visitor@example.com\",\"subject\":\"Hello\",\"message\":\"Rate limit test message\"}";

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/contact")
                            .header("X-Forwarded-For", "198.51.100." + i + ", 203.0.113.77")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(post("/contact")
                        .header("X-Forwarded-For", "198.51.100.250, 203.0.113.77")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("X-Rate-Limit-Retry-After-Seconds"));
    }

    @Test
    void acceptsLegitimateTechAndRecruitingMessagesAndUnicodeNames() throws Exception {
        String payload = "{\"name\":\"José Dr. O'Brien\",\"email\":\"recruiter@example.com\",\"subject\":\"TypeScript & JavaScript role\",\"message\":\"Congratulations on launching VANTA! I loved the aspect of clean data: pipelines and would like to chat.\"}";

        mockMvc.perform(post("/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));

        verify(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void suspiciousContentIsRejectedWith400() throws Exception {
        mockMvc.perform(post("/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"email\":\"visitor@example.com\",\"subject\":\"Hello\",\"message\":\"claim now lottery prize\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("not allowed")));
    }

    @Test
    void scriptTagIsRejectedWith400() throws Exception {
        mockMvc.perform(post("/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"email\":\"visitor@example.com\",\"subject\":\"Hello\",\"message\":\"<script>alert(1)</script> testing\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("not allowed")));
    }
}
