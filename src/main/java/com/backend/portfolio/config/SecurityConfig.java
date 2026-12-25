package com.backend.portfolio.config;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Value("${cors.allowed.origins:https://adityarawal.com,https://www.adityarawal.com}")
    private String[] allowedOrigins;

    @Value("${cors.allowed.methods:POST,OPTIONS,GET}")
    private String[] allowedMethods;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        List<String> origins = Arrays.stream(allowedOrigins)
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .collect(Collectors.toList());

        List<String> methods = Arrays.stream(allowedMethods)
                .map(String::trim)
                .filter(method -> !method.isEmpty())
                .collect(Collectors.toList());

        if (origins.size() == 1 && origins.get(0).equals("*")) {
            configuration.addAllowedOriginPattern("*");
        } else {
            configuration.setAllowedOrigins(origins);
        }

        configuration.setAllowedMethods(methods);
        configuration.setAllowedHeaders(List.of("Content-Type", "Accept"));
        configuration.setExposedHeaders(List.of(
                "X-Rate-Limit-Remaining",
                "X-Rate-Limit-Retry-After-Seconds"));
        configuration.setAllowCredentials(false);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
