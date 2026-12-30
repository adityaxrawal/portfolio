package com.backend.portfolio.service;

import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.springframework.stereotype.Service;

@Service
public class InputSanitizerService {

    private final PolicyFactory policy;

    public InputSanitizerService() {
        // Create a policy that allows no HTML tags (strips all HTML)
        this.policy = new HtmlPolicyBuilder().toFactory();
    }

    public String sanitize(String input) {
        if (input == null) {
            return null;
        }
        
        // Remove HTML tags and normalize whitespace.
        // Plain-text rendering/HTML email output are contextually escaped separately,
        // so avoid stripping benign words like "data:" or "on=" in normal prose.
        return policy.sanitize(input).trim();
    }

    public boolean isValidEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return false;
        }
        
        // Basic email validation regex
        String emailRegex = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";
        return email.matches(emailRegex) && email.length() <= 254; // RFC 5321 limit
    }

    public boolean isValidPhoneNumber(String phone) {
        if (phone == null || phone.trim().isEmpty()) {
            return true; // Phone is optional
        }
        
        // Remove common phone number formatting
        String cleanPhone = phone.replaceAll("[\\s\\-\\(\\)\\+\\.]", "");
        
        // Check if it contains only digits and is reasonable length
        return cleanPhone.matches("\\d{7,15}"); // 7-15 digits is reasonable for phone numbers
    }

    private static final java.util.regex.Pattern[] SUSPICIOUS_PATTERNS = {
        java.util.regex.Pattern.compile("(?i)<\\s*(?:/\\s*)?script\\b"),
        java.util.regex.Pattern.compile("(?i)\\b(?:javascript|vbscript)\\s*:"),
        java.util.regex.Pattern.compile("(?i)\\bdata\\s*:\\s*text/html"),
        java.util.regex.Pattern.compile("(?i)\\bon(?:load|error|click|mouseover)\\s*="),
        java.util.regex.Pattern.compile("(?i)\\b(?:eval|document\\.cookie|window\\.location|document\\.write)\\s*\\(?"),
        java.util.regex.Pattern.compile("<%|%>"),
        java.util.regex.Pattern.compile("(?i)\\b(?:select\\s+\\*\\s+from|drop\\s+table|insert\\s+into|delete\\s+from|union\\s+select)\\b"),
        java.util.regex.Pattern.compile("(?i)(?:'\\s*or\\s*'1'\\s*=\\s*'1|admin'--)"),
        java.util.regex.Pattern.compile("(?i)\\b(?:viagra|casino\\s+bonus|lottery\\s+prize|claim\\s+now)\\b")
    };

    public boolean containsSuspiciousContent(String input) {
        if (input == null) {
            return false;
        }

        for (java.util.regex.Pattern pattern : SUSPICIOUS_PATTERNS) {
            if (pattern.matcher(input).find()) {
                return true;
            }
        }

        return false;
    }

    public boolean isReasonableLength(String input, int maxLength) {
        return input != null && input.length() <= maxLength;
    }
}