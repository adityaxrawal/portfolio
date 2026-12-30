# Portfolio API (Spring Boot)

Spring Boot 3.5 REST API backing the contact form at [www.adityarawal.com](https://www.adityarawal.com), sending styled airmail HTML + plain-text emails through Gmail SMTP.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/contact` | Validates, sanitizes, rate-limits, and emails a contact submission. |
| `GET` | `/health` | Lightweight liveness check (`{"status":"ok"}`), not rate-limited. |

## Project Structure

```text
src/main/java/com/backend/portfolio/
├── PortfolioApplication.java
├── config/
│   ├── MailConfig.java                 # Gmail SMTP sender + explicit timeouts
│   ├── RateLimitConfig.java            # Bucket4j + Caffeine cache (per IP)
│   ├── SecurityConfig.java             # CORS allowlist & exposed headers
│   └── WebSecurityConfig.java          # CorsFilter + interceptor wiring
├── controller/
│   ├── ContactController.java
│   └── HealthController.java
├── dto/ContactRequest.java             # Bean Validation (Unicode names supported)
├── exception/GlobalExceptionHandler.java
├── interceptor/
│   ├── RateLimitInterceptor.java       # X-Forwarded-For resolution (Cloud Run GFE)
│   └── SecurityHeadersInterceptor.java # HSTS, CSP default-src 'none', nosniff, DENY
└── service/
    ├── EmailService.java               # Multipart HTML + plain-text MIME builder
    └── InputSanitizerService.java      # OWASP HTML stripping & targeted abuse checks
```

## Configuration (Environment Variables)

All secrets and environment-specific settings are injected at runtime (never committed):

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `8080` | HTTP server port |
| `SPRING_MAIL_HOST` | `smtp.gmail.com` | SMTP host |
| `SPRING_MAIL_PORT` | `587` | SMTP STARTTLS port |
| `SPRING_MAIL_USERNAME` | *(required)* | Gmail sender address |
| `SPRING_MAIL_PASSWORD` | *(required)* | Gmail App Password |
| `SPRING_MAIL_SSL_TRUST` | `smtp.gmail.com` | TLS trust host |
| `SPRING_MAIL_CONNECTION_TIMEOUT_MS` | `5000` | SMTP connect timeout |
| `SPRING_MAIL_TIMEOUT_MS` | `10000` | SMTP socket read timeout |
| `SPRING_MAIL_WRITE_TIMEOUT_MS` | `10000` | SMTP write timeout |
| `CONTACT_RECEIVER_EMAIL` | `ar.adityarawal@gmail.com` | Destination inbox |
| `RATE_LIMIT_CAPACITY` | `5` | Bucket size per IP |
| `RATE_LIMIT_REFILL_TOKENS` | `5` | Tokens refilled per window |
| `RATE_LIMIT_REFILL_DURATION` | `60` | Refill window in minutes |
| `RATE_LIMIT_CACHE_SIZE` | `10000` | Max cached IPs |
| `CORS_ALLOWED_ORIGINS` | `https://www.adityarawal.com,https://adityarawal.com` | Override to include `http://localhost:3000` for local FE testing |
| `CORS_ALLOWED_METHODS` | `POST,OPTIONS,GET` | Allowed HTTP methods |

## API Contract (`POST /contact`)

Request JSON:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "subject": "Hello",
  "message": "At least 10 characters, up to 2000."
}
```
Optional field: `phone` (7–15 digits after stripping formatting).

- **200 OK:** `{"success": true, "message": "Contact form submitted successfully. We will get back to you soon!"}`
- **400 Bad Request:** `{"success": false, "message": "Validation failed", "errors": ["field: reason"]}` (or `"Message content not allowed"` for blocked abuse/XSS payloads)
- **429 Too Many Requests:** `{"success": false, "message": "Rate limit exceeded...", "retryAfter": <seconds>}` with `X-Rate-Limit-Retry-After-Seconds` header
- **500 Internal Server Error:** generic error JSON (no internal stack trace or SMTP details exposed)

## Development & Tests

Requires Java 17 and Maven 3.6+:

```bash
mvn -B test
mvn spring-boot:run
```
