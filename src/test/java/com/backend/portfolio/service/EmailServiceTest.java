package com.backend.portfolio.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Properties;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import com.backend.portfolio.dto.ContactRequest;

import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;

class EmailServiceTest {

    private JavaMailSender mailSender;
    private EmailService emailService;
    private ZonedDateTime sampleTime;

    @BeforeEach
    void setUp() {
        mailSender = mock(JavaMailSender.class);
        emailService = new EmailService(mailSender, new InputSanitizerService());
        ReflectionTestUtils.setField(emailService, "senderEmail", "ar.adityarawal@gmail.com");
        ReflectionTestUtils.setField(emailService, "receiverEmail", "ar.adityarawal@gmail.com");
        sampleTime = ZonedDateTime.of(2026, 12, 25, 21, 26, 21, 0, ZoneId.of("Asia/Kolkata"));
    }

    @Test
    void buildsHumanReadableHtmlWithPortfolioAirmailTheme() {
        String html = emailService.buildHtmlEmail(
                "Final Prod testing",
                "outboxaditya@gmail.com",
                null,
                "Subject Prod testing",
                "Line one.\nLine two with Quant & Fintech.",
                sampleTime);

        assertTrue(html.contains("#0a1120"));
        assertTrue(html.contains("#f7f1e3"));
        assertTrue(html.contains("#1e5db0"));
        assertTrue(html.contains("#d2352b"));
        assertTrue(html.contains("#f5c518"));
        assertTrue(html.contains("BENGALURU"));
        assertTrue(html.contains("25 DEC 26"));
        assertTrue(html.contains("25 Dec 2026, 9:26 PM IST"));
        assertTrue(html.contains("Line one.<br>Line two with Quant &amp; Fintech."));
        assertTrue(html.contains("Reply to Final"));
        assertTrue(html.contains("mailto:outboxaditya@gmail.com?subject=Re%3A%20Subject%20Prod%20testing"));
        assertFalse(html.contains("Phone"));
    }

    @Test
    void includesPhoneAndEscapesHtmlInUserContent() {
        String html = emailService.buildHtmlEmail(
                "O'Brien",
                "sender@example.com",
                "+91 98765 43210",
                "<b>Hello</b> & Welcome",
                "<script>alert(1)</script>2 < 3",
                sampleTime);

        assertTrue(html.contains("tel:+919876543210"));
        assertTrue(html.contains("O&#39;Brien"));
        assertTrue(html.contains("&lt;b&gt;Hello&lt;/b&gt; &amp; Welcome"));
        assertFalse(html.contains("<script>"));
        assertTrue(html.contains("&lt;script&gt;alert(1)&lt;/script&gt;2 &lt; 3"));
    }

    @Test
    void buildsCleanPlainTextFallback() {
        String text = emailService.buildPlainTextEmail(
                "O'Brien",
                "sender@example.com",
                "+91 98765 43210",
                "Quant & Fintech",
                "Hi Aditya,\nWould love to chat.",
                sampleTime);

        assertTrue(text.contains("From:     O'Brien"));
        assertTrue(text.contains("Reply to: sender@example.com"));
        assertTrue(text.contains("Phone:    +91 98765 43210"));
        assertTrue(text.contains("Received: 25 Dec 2026, 9:26 PM IST"));
        assertTrue(text.contains("Subject:  Quant & Fintech"));
        assertFalse(text.contains("&#39;"));
        assertFalse(text.contains("&amp;"));
    }

    @Test
    void sendsMultipartMimeMessageWithReplyToAndCleanSubject() throws Exception {
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        ContactRequest request = new ContactRequest(
                "O'Brien",
                "sender@example.com",
                null,
                "Quant & Fintech\r\nRole",
                "Hi Aditya, let's talk about a role.");

        emailService.sendContactEmail(request);

        verify(mailSender).send(mimeMessage);
        mimeMessage.saveChanges();
        assertEquals("New letter from O'Brien: Quant & Fintech Role", mimeMessage.getSubject());
        assertEquals("sender@example.com", mimeMessage.getReplyTo()[0].toString());
        assertTrue(mimeMessage.getContentType().startsWith("multipart/"));
        MimeMultipart outer = (MimeMultipart) mimeMessage.getContent();
        MimeMultipart related = (MimeMultipart) outer.getBodyPart(0).getContent();
        MimeMultipart alternative = (MimeMultipart) related.getBodyPart(0).getContent();
        String plainPart = alternative.getBodyPart(0).getContent().toString();
        String htmlPart = alternative.getBodyPart(1).getContent().toString();
        assertTrue(plainPart.contains("From:     O'Brien"));
        assertTrue(htmlPart.contains("O&#39;Brien"));
    }

    @Test
    void doesNotDoubleEscapePreSanitizedControllerInput() throws Exception {
        InputSanitizerService sanitizer = new InputSanitizerService();
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        ContactRequest request = new ContactRequest(
                sanitizer.sanitize("O'Brien"),
                "sender@example.com",
                null,
                sanitizer.sanitize("Quant & Fintech"),
                sanitizer.sanitize("Let's discuss R&D & pricing."));

        emailService.sendContactEmail(request);

        mimeMessage.saveChanges();
        assertEquals("New letter from O'Brien: Quant & Fintech", mimeMessage.getSubject());
        MimeMultipart outer = (MimeMultipart) mimeMessage.getContent();
        MimeMultipart related = (MimeMultipart) outer.getBodyPart(0).getContent();
        MimeMultipart alternative = (MimeMultipart) related.getBodyPart(0).getContent();
        String plainPart = alternative.getBodyPart(0).getContent().toString();
        String htmlPart = alternative.getBodyPart(1).getContent().toString();
        assertTrue(plainPart.contains("Let's discuss R&D & pricing."));
        assertTrue(htmlPart.contains("Let&#39;s discuss R&amp;D &amp; pricing."));
        assertFalse(htmlPart.contains("&amp;amp;"));
        assertFalse(htmlPart.contains("&amp;#39;"));
    }
}
