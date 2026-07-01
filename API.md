# API Reference

Base URL: `http://localhost:3000`

All protected endpoints require `Authorization: Bearer <token>`.  
All requests/responses are `application/json`.

---

## Identity

### Register

```bash
curl -X POST http://localhost:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "user@example.com",
    "password": "secret123",
    "brandId": "brand-acme"
  }'
```

**Response 201**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "brandId": "brand-acme"
}
```

---

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "user@example.com",
    "password": "secret123",
    "brandId": "brand-acme"
  }'
```

**Response 201**
```json
{
  "accessToken": "<jwt>"
}
```

---

### Logout

```bash
curl -X POST http://localhost:3000/auth/logout \
  -H 'Authorization: Bearer <jwt>'
```

**Response 200**
```json
{ "message": "Logged out" }
```

---

### Get profile

```bash
curl http://localhost:3000/profile/me \
  -H 'Authorization: Bearer <jwt>'
```

**Response 200**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "brandId": "brand-acme"
}
```

---

## PSP Webhooks

No JWT required — PSP providers call these from their servers.

```bash
curl -X POST http://localhost:3000/webhooks/psp/stripe \
  -H 'Content-Type: application/json' \
  -H 'x-brand-id: brand-acme' \
  -H 'x-idempotency-key: evt_stripe_001' \
  -d '{
    "eventType": "payment.completed",
    "payload": { "amount": 100, "currency": "USD" }
  }'
```

**Response 201**
```json
{
  "received": true,
  "eventId": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
}
```

Sending the same `x-idempotency-key` again returns the cached response — no duplicate event is created.

---

## GSP Webhooks

```bash
curl -X POST http://localhost:3000/webhooks/gsp/braintree \
  -H 'Content-Type: application/json' \
  -H 'x-brand-id: brand-acme' \
  -H 'x-idempotency-key: evt_bt_001' \
  -d '{
    "eventType": "settlement.completed",
    "payload": { "amount": 500, "currency": "EUR" }
  }'
```

**Response 201**
```json
{
  "received": true,
  "eventId": "a3f8b2d1-1234-5678-abcd-ef0123456789"
}
```

---

## Error format

All errors follow a consistent shape:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "idempotencyKey or brandId is required",
  "correlationId": "x-correlation-id-value"
}
```
