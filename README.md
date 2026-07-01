# Payment Backend

NestJS + TypeScript + PostgreSQL service demonstrating identity, PSP/GSP callback handling and tenant isolation.

## Quick Start (single command)

```bash
cp .env.example .env   # set JWT_SECRET to any random string
docker-compose up --build
```

App: `http://localhost:3000`  
Swagger UI: `http://localhost:3000/docs`

## Local development (without Docker)

```bash
docker-compose up db -d   # start only PostgreSQL
npm install
npm run start:dev
```

## Run tests

```bash
# requires DB running
docker-compose up db -d
npm test
```

## Environment variables

| Variable      | Description            | Default     |
| ------------- | ---------------------- | ----------- |
| `DB_HOST`     | PostgreSQL host        | `localhost` |
| `DB_PORT`     | PostgreSQL port        | `5433`      |
| `DB_USER`     | PostgreSQL user        | `postgres`  |
| `DB_PASSWORD` | PostgreSQL password    | `postgres`  |
| `DB_NAME`     | Database name          | `payment`   |
| `JWT_SECRET`  | Secret for JWT signing | —           |
| `PORT`        | App HTTP port          | `3000`      |

## Project structure

```
src/
  identity/            # Auth: register, login, logout, profile
  psp-callback-stub/   # PSP webhook handler with idempotency
  gsp-callback-stub/   # GSP webhook handler with idempotency
  common/              # Correlation-id middleware, logging interceptor, exception filter
  persistence/         # TypeORM entities (User, Session, RawEvent, IdempotencyKey)
```

## API

See [API.md](./API.md) for full request/response examples.
