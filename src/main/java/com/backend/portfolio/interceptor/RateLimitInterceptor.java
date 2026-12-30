package com.backend.portfolio.interceptor;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import com.github.benmanes.caffeine.cache.LoadingCache;

import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    @Autowired
    private LoadingCache<String, Bucket> rateLimitCache;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String clientIP = resolveClientIP(request);
        Bucket bucket = rateLimitCache.get(clientIP);
        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            response.addHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));
            return true;
        }

        long waitForRefill = Math.max(1L, probe.getNanosToWaitForRefill() / 1_000_000_000);

        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType("application/json");
        response.addHeader("X-Rate-Limit-Retry-After-Seconds", String.valueOf(waitForRefill));

        String jsonResponse = String.format(
                "{\"success\": false, \"message\": \"Rate limit exceeded. Please try again in %d seconds.\", \"retryAfter\": %d}",
                waitForRefill, waitForRefill);

        response.getWriter().write(jsonResponse);
        return false;
    }

    /**
     * Resolve client IP safely behind reverse proxies (e.g., Google Cloud Run / GFE).
     * Uses the right-most non-empty entry in X-Forwarded-For so caller-supplied
     * left-hand values cannot spoof a fresh rate-limit bucket.
     * Note: assumes Cloud Run terminates external traffic directly (single GFE hop).
     * If an additional internal LB/proxy is ever added in front, switch to the
     * hop-indexed entry corresponding to the edge proxy.
     */
    public static String resolveClientIP(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String[] parts = forwarded.split(",");
            for (int i = parts.length - 1; i >= 0; i--) {
                String candidate = parts[i].trim();
                if (!candidate.isEmpty() && !"unknown".equalsIgnoreCase(candidate)) {
                    return candidate;
                }
            }
        }

        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank() && !"unknown".equalsIgnoreCase(realIp)) {
            return realIp.trim();
        }

        return request.getRemoteAddr();
    }
}
