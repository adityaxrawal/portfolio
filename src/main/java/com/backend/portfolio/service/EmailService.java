package com.backend.portfolio.service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import com.backend.portfolio.dto.ContactRequest;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private static final ZoneId BENGALURU_ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter READABLE_TIMESTAMP_FORMAT =
            DateTimeFormatter.ofPattern("d MMM yyyy, h:mm a 'IST'", Locale.ENGLISH);
    private static final DateTimeFormatter POSTMARK_DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd MMM yy", Locale.ENGLISH);
    private static final String PORTFOLIO_URL = "https://www.adityarawal.com/";

    private final JavaMailSender mailSender;
    private final InputSanitizerService inputSanitizerService;

    @Value("${contact.receiver.email}")
    private String receiverEmail;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Autowired
    public EmailService(JavaMailSender mailSender, InputSanitizerService inputSanitizerService) {
        this.mailSender = mailSender;
        this.inputSanitizerService = inputSanitizerService;
    }

    public void sendContactEmail(ContactRequest contactRequest) {
        try {
            // Additional validation before sending
            if (!inputSanitizerService.isValidEmail(contactRequest.getEmail())) {
                logger.error("Invalid email format attempted: {}", contactRequest.getEmail());
                throw new RuntimeException("Invalid email format");
            }

            String cleanName = toPlainText(contactRequest.getName(), true);
            String cleanEmail = contactRequest.getEmail().trim();
            String cleanPhone = (contactRequest.getPhone() != null && !contactRequest.getPhone().trim().isEmpty())
                    ? toPlainText(contactRequest.getPhone(), true)
                    : null;
            String cleanSubject = toPlainText(contactRequest.getSubject(), true);
            String cleanMessage = toPlainText(contactRequest.getMessage(), false);
            ZonedDateTime receivedAt = ZonedDateTime.now(BENGALURU_ZONE);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());

            helper.setFrom(senderEmail);
            helper.setTo(receiverEmail);
            helper.setReplyTo(cleanEmail);
            helper.setSubject(buildEmailSubject(cleanName, cleanSubject));

            String plainText = buildPlainTextEmail(cleanName, cleanEmail, cleanPhone, cleanSubject, cleanMessage, receivedAt);
            String htmlBody = buildHtmlEmail(cleanName, cleanEmail, cleanPhone, cleanSubject, cleanMessage, receivedAt);
            helper.setText(plainText, htmlBody);

            mailSender.send(message);

            logger.info("Contact email sent successfully (domain={})",
                    cleanEmail.contains("@") ? cleanEmail.substring(cleanEmail.indexOf('@') + 1) : "unknown");

        } catch (org.springframework.mail.MailException | MessagingException e) {
            logger.error("Failed to send contact email: {}", e.getMessage());
            throw new RuntimeException("Failed to send contact email", e);
        } catch (IllegalArgumentException e) {
            logger.error("Invalid argument in email: {}", e.getMessage());
            throw new RuntimeException("Invalid email data", e);
        }
    }

    String buildEmailSubject(String name, String subject) {
        return "New letter from " + name + ": " + subject;
    }

    String buildPlainTextEmail(
            String name,
            String email,
            String phone,
            String subject,
            String message,
            ZonedDateTime receivedAt) {
        String formattedTime = receivedAt.format(READABLE_TIMESTAMP_FORMAT);

        StringBuilder body = new StringBuilder();
        body.append("New letter via adityarawal.com\n");
        body.append("================================\n\n");
        body.append("From:     ").append(name).append("\n");
        body.append("Reply to: ").append(email).append("\n");
        if (phone != null) {
            body.append("Phone:    ").append(phone).append("\n");
        }
        body.append("Received: ").append(formattedTime).append("\n");
        body.append("Subject:  ").append(subject).append("\n\n");
        body.append("Message\n");
        body.append("--------------------------------\n");
        body.append(message).append("\n\n");
        body.append("---\n");
        body.append("Sent from the contact form on ").append(PORTFOLIO_URL).append("\n");
        body.append("Reply to this email to respond directly to ").append(email).append(".");
        return body.toString();
    }

    String buildHtmlEmail(
            String name,
            String email,
            String phone,
            String subject,
            String message,
            ZonedDateTime receivedAt) {
        String safeName = HtmlUtils.htmlEscape(name);
        String safeFirstName = HtmlUtils.htmlEscape(extractFirstName(name));
        String safeEmail = HtmlUtils.htmlEscape(email);
        String safePhone = phone != null ? HtmlUtils.htmlEscape(phone) : null;
        String safeSubject = HtmlUtils.htmlEscape(subject);
        String safeMessageHtml = HtmlUtils.htmlEscape(message)
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .replace("\n", "<br>");

        String readableTime = HtmlUtils.htmlEscape(receivedAt.format(READABLE_TIMESTAMP_FORMAT));
        String postmarkDate = HtmlUtils.htmlEscape(receivedAt.format(POSTMARK_DATE_FORMAT).toUpperCase(Locale.ENGLISH));
        String preheader = HtmlUtils.htmlEscape(buildPreheader(name, message));

        String encodedReplySubject = URLEncoder.encode("Re: " + subject, StandardCharsets.UTF_8)
                .replace("+", "%20");
        String replyMailto = "mailto:" + safeEmail + "?subject=" + encodedReplySubject;

        String phoneRow = safePhone != null
                ? "<tr>"
                + "<td style=\"padding:5px 12px 5px 0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8a6f4a;vertical-align:top;white-space:nowrap;\">Phone</td>"
                + "<td style=\"padding:5px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;color:#1c2540;vertical-align:top;\">"
                + "<a href=\"tel:" + safePhone.replaceAll("[^\\d+]", "") + "\" style=\"color:#1e5db0;text-decoration:none;font-weight:600;\">" + safePhone + "</a>"
                + "</td></tr>"
                : "";

        String airmailStripe = buildAirmailStripeRow();

        return "<!doctype html>"
                + "<html lang=\"en\">"
                + "<head>"
                + "<meta charset=\"utf-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                + "<meta name=\"color-scheme\" content=\"light dark\">"
                + "<title>" + safeSubject + "</title>"
                + "</head>"
                + "<body style=\"margin:0;padding:0;background-color:#0a1120;-webkit-font-smoothing:antialiased;\">"
                // Hidden inbox preview snippet
                + "<div style=\"display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;\">"
                + preheader
                + "&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;"
                + "</div>"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0a1120\" style=\"background-color:#0a1120;\">"
                + "<tr><td align=\"center\" style=\"padding:28px 16px 32px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"max-width:600px;width:100%;\">"

                // Top brand bar matching portfolio RouteNav logo (AR aditya)
                + "<tr><td style=\"padding:0 2px 14px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">"
                + "<tr>"
                + "<td align=\"left\" valign=\"middle\">"
                + "<a href=\"" + PORTFOLIO_URL + "\" style=\"text-decoration:none;display:inline-block;\">"
                + "<span style=\"display:inline-block;background-color:#1e5db0;color:#ffffff;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:13px;font-weight:700;padding:3px 8px;border-radius:3px;border-bottom:2px solid #0e3366;letter-spacing:0.04em;\">AR</span>"
                + "<span style=\"color:#eaf0fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;font-weight:700;padding-left:8px;\">aditya</span>"
                + "</a>"
                + "</td>"
                + "<td align=\"right\" valign=\"middle\" style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8dbbf2;\">"
                + "New Letter"
                + "</td>"
                + "</tr>"
                + "</table>"
                + "</td></tr>"

                // Airmail card wrapper
                + "<tr><td bgcolor=\"#f7f1e3\" style=\"background-color:#f7f1e3;border-radius:3px;overflow:hidden;border:1px solid #243452;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#f7f1e3\" style=\"background-color:#f7f1e3;\">"

                // Top airmail stripe
                + airmailStripe

                // Letterhead: To + Postmark
                + "<tr><td style=\"padding:26px 28px 18px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">"
                + "<tr>"
                + "<td align=\"left\" valign=\"top\">"
                + "<div style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8a6f4a;margin-bottom:4px;\">To</div>"
                + "<div style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:14px;font-weight:700;color:#1c2540;line-height:1.45;\">Aditya Rawal</div>"
                + "<div style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:12px;color:#6b5a44;line-height:1.45;\">Bengaluru 560103</div>"
                + "</td>"
                + "<td align=\"right\" valign=\"top\" style=\"width:120px;\">"
                + "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border:2px solid #7d8597;border-radius:3px;\">"
                + "<tr><td align=\"center\" style=\"padding:6px 10px;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;line-height:1.3;\">"
                + "<div style=\"font-size:9px;font-weight:700;letter-spacing:0.08em;color:#556075;\">BENGALURU</div>"
                + "<div style=\"font-size:11px;font-weight:700;color:#1c2540;margin-top:2px;\">" + postmarkDate + "</div>"
                + "</td></tr>"
                + "</table>"
                + "</td>"
                + "</tr>"
                + "</table>"
                + "</td></tr>"

                // Dashed divider
                + "<tr><td style=\"padding:0 28px;\">"
                + "<div style=\"border-top:2px dashed #c8bea9;font-size:0;line-height:0;\">&nbsp;</div>"
                + "</td></tr>"

                // Sender metadata
                + "<tr><td style=\"padding:18px 28px 10px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">"
                + "<tr>"
                + "<td style=\"width:88px;padding:5px 12px 5px 0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8a6f4a;vertical-align:top;white-space:nowrap;\">From</td>"
                + "<td style=\"padding:5px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;font-weight:700;color:#1c2540;vertical-align:top;\">" + safeName + "</td>"
                + "</tr>"
                + "<tr>"
                + "<td style=\"padding:5px 12px 5px 0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8a6f4a;vertical-align:top;white-space:nowrap;\">Reply to</td>"
                + "<td style=\"padding:5px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;color:#1c2540;vertical-align:top;word-break:break-all;\">"
                + "<a href=\"mailto:" + safeEmail + "\" style=\"color:#1e5db0;text-decoration:underline;font-weight:600;\">" + safeEmail + "</a>"
                + "</td>"
                + "</tr>"
                + phoneRow
                + "<tr>"
                + "<td style=\"padding:5px 12px 5px 0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8a6f4a;vertical-align:top;white-space:nowrap;\">Received</td>"
                + "<td style=\"padding:5px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;color:#556075;vertical-align:top;\">" + readableTime + "</td>"
                + "</tr>"
                + "</table>"
                + "</td></tr>"

                // Subject block
                + "<tr><td style=\"padding:14px 28px 4px;\">"
                + "<div style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8a6f4a;margin-bottom:4px;\">Subject</div>"
                + "<div style=\"font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:19px;font-weight:700;line-height:1.35;color:#1c2540;\">" + safeSubject + "</div>"
                + "</td></tr>"

                // Message block
                + "<tr><td style=\"padding:16px 28px 22px;\">"
                + "<div style=\"font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8a6f4a;margin-bottom:8px;\">Message</div>"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#fffdf6\" style=\"background-color:#fffdf6;border:1px solid #dfd6c2;border-left:4px solid #1e5db0;border-radius:3px;\">"
                + "<tr><td style=\"padding:16px 18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:1.7;color:#1c2540;word-break:break-word;\">"
                + safeMessageHtml
                + "</td></tr>"
                + "</table>"
                + "</td></tr>"

                // Action row matching .btn.gold
                + "<tr><td style=\"padding:0 28px 26px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-top:1px solid #ddd3be;\">"
                + "<tr><td style=\"padding-top:18px;\">"
                + "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">"
                + "<tr>"
                + "<td bgcolor=\"#f5c518\" style=\"background-color:#f5c518;border:2px solid #8a6e0a;border-bottom:4px solid #8a6e0a;border-radius:3px;\">"
                + "<a href=\"" + replyMailto + "\" style=\"display:inline-block;padding:10px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px;font-weight:700;color:#22113a;text-decoration:none;\">Reply to " + safeFirstName + "</a>"
                + "</td>"
                + "<td style=\"padding-left:14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;color:#6b5a44;line-height:1.4;\">"
                + "or simply hit Reply in your inbox"
                + "</td>"
                + "</tr>"
                + "</table>"
                + "</td></tr>"
                + "</table>"
                + "</td></tr>"

                // Bottom airmail stripe
                + airmailStripe

                + "</table>"
                + "</td></tr>"

                // Footer on night-sky backdrop
                + "<tr><td align=\"center\" style=\"padding:18px 12px 0;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:11px;line-height:1.6;color:#93a4c2;\">"
                + "Sent from the contact form on <a href=\"" + PORTFOLIO_URL + "\" style=\"color:#8dbbf2;text-decoration:none;\">adityarawal.com</a><br>"
                + readableTime + " &middot; Bengaluru"
                + "</td></tr>"

                + "</table>"
                + "</td></tr>"
                + "</table>"
                + "</body>"
                + "</html>";
    }

    private String buildAirmailStripeRow() {
        String[] colors = {
            "#d2352b", "#f7f1e3", "#1e5db0", "#f7f1e3",
            "#d2352b", "#f7f1e3", "#1e5db0", "#f7f1e3",
            "#d2352b", "#f7f1e3", "#1e5db0", "#f7f1e3",
            "#d2352b", "#f7f1e3", "#1e5db0", "#f7f1e3"
        };
        int[] widths = { 9, 4, 9, 3, 9, 4, 9, 3, 9, 4, 9, 3, 9, 4, 9, 3 };

        StringBuilder row = new StringBuilder();
        row.append("<tr><td style=\"padding:0;line-height:0;font-size:0;\">");
        row.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr>");
        for (int i = 0; i < colors.length; i++) {
            row.append("<td width=\"").append(widths[i]).append("%\" height=\"6\" bgcolor=\"")
                    .append(colors[i])
                    .append("\" style=\"background-color:").append(colors[i])
                    .append(";height:6px;line-height:6px;font-size:0;\">&nbsp;</td>");
        }
        row.append("</tr></table></td></tr>");
        return row.toString();
    }

    private String toPlainText(String input, boolean singleLine) {
        if (input == null) {
            return "";
        }
        String sanitized = inputSanitizerService.sanitize(input);
        String unescaped = HtmlUtils.htmlUnescape(sanitized);
        if (singleLine) {
            return unescaped.replaceAll("[\\r\\n]+", " ").trim();
        }
        return unescaped.trim();
    }

    private String extractFirstName(String name) {
        String trimmed = name.trim();
        int space = trimmed.indexOf(' ');
        return space > 0 ? trimmed.substring(0, space) : trimmed;
    }

    private String buildPreheader(String name, String message) {
        String flat = message.replaceAll("\\s+", " ").trim();
        String snippet = flat.length() > 90 ? flat.substring(0, 87) + "..." : flat;
        return name + " wrote: " + snippet;
    }
}