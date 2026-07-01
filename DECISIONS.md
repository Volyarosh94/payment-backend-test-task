# Architecture Decisions

## 1. Idempotency keys stored separately

**Decision:** `idempotency_keys` is its own table with a `response_snapshot` jsonb column. The `raw_events` table does not hold idempotency state.

**Why:** Separation of concerns — `raw_events` is an immutable event log; `idempotency_keys` is a lookup cache. If we later expire or archive idempotency keys on a different schedule, the event log remains untouched.

---

## 2. Raw events as an outbox (no balance update)

**Decision:** PSP and GSP callbacks only persist a `raw_event` record. No balance or ledger is updated in the same transaction.

**Why:** Payment processing requires an outbox/saga pattern. Updating a ledger in the same HTTP handler couples the webhook receiver to downstream failures. A separate processor can read `raw_events` where `processed_at IS NULL` and apply them transactionally — making retries safe and auditable.

---

## 3. Tenant isolation via `brandId`

**Decision:** Every DB query includes `WHERE brand_id = $brandId`. Identity endpoints accept `brandId` in the request body; webhook endpoints read it from the `x-brand-id` header.

**Why:** Webhooks come from external PSP/GSP servers that cannot be issued a JWT. The header is the only practical place to carry tenant identity. All queries are scoped so one tenant can never read or affect another's data.

---

## 4. Separate PSP and GSP modules

**Decision:** `psp-callback-stub` and `gsp-callback-stub` are independent NestJS modules with their own controller, service, and repository.

**Why:** They handle different event sources and may diverge in validation logic, HMAC secret management, or retry behaviour. Sharing a single module would couple their evolution and make it harder to add provider-specific logic later.

---

## 5. Correlation ID middleware

**Decision:** Every request gets a `x-correlation-id` header (generated if absent). The ID is echoed in the response and included in every log line.

**Why:** Distributed tracing without a full APM stack. When a PSP callback fails, the provider's retry will carry the same correlation ID, making it trivial to link all log lines for one logical flow.

---

## 6. `synchronize: true` in non-production

**Decision:** TypeORM `synchronize` is enabled when `NODE_ENV !== 'production'`.

**Why:** Speeds up development and test environments without manual migrations. In production this flag must be off; schema changes should go through versioned migrations.

---

## 7. Session invalidation via token hash

**Decision:** Store a SHA-256 hash of each JWT in a `sessions` table. On every authenticated request, `JwtStrategy.validate()` looks up the hash; logout deletes the row.

**Why:** JWT is stateless by design — once issued, a token is valid until expiry. Storing and checking a hash lets us invalidate tokens immediately on logout without shortening the expiry window or requiring a blocklist of arbitrary size.

**Trade-off:** One extra DB read per authenticated request. Acceptable at this scale; a Redis cache could reduce latency later.
