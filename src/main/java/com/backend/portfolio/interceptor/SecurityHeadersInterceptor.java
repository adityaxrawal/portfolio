package com.backend.portfolio.interceptor;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class SecurityHeadersInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Add security headers to all responses
        
        // Prevent clickjacking attacks
        response.setHeader("X-Frame-Options", "DENY");
        
        // Prevent MIME-sniffing attacks
        response.setHeader("X-Content-Type-Options", "nosniff");
        
        // Enforce HTTPS in production (Cloud Run terminates TLS)
        response.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
        
        // API-only responses should not execute scripts or be framed
        response.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
        
        // Referrer Policy
        response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        
        // Permissions Policy (formerly Feature Policy)
        response.setHeader("Permissions-Policy", 
            "geolocation=(), microphone=(), camera=(), payment=()");
        
        return true;
    }
}
