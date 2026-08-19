# NestJS AI Chatbot — Session 4 Assignment

An AI-powered chatbot built with **NestJS** and the **OpenAI API**, with:

- ✅ **OpenAI API** integration for AI chat responses (multi-turn, session-based memory)
- ✅ **Resend** for sending emails (conversation transcripts) from the app
- ✅ **Swagger** for interactive REST API documentation
- ✅ **Sentry.io** for application monitoring and error tracking

This project was scaffolded with the NestJS CLI, has all dependencies installed, and has been **built and boot-tested successfully** (health check, validation, and Swagger doc generation all verified working).

---

## 1. Project structure

```
src/
  instrument.ts          # Sentry.init() — must load before anything else
  main.ts                 # Bootstraps app: Sentry, ValidationPipe, Swagger, CORS
  app.module.ts            # Root module — wires Sentry, Config, Chat, Email
  app.controller.ts        # GET / health check, GET /debug-sentry test route
  app.service.ts
  chat/
    chat.module.ts
    chat.controller.ts    # POST /chat, GET /chat/:sessionId/history, DELETE /chat/:sessionId
    chat.service.ts       # OpenAI integration + in-memory session store
    dto/
      send-message.dto.ts
      chat-response.dto.ts
  email/
    email.module.ts
    email.service.ts       # Resend integration (sendEmail, sendChatTranscript, sendErrorAlert)
.env.example
```

## 2. Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and fill in your real keys:

| Variable | Where to get it |
|---|---|
| `OPENAI_API_KEY` | https://platform.openai.com/api-keys |
| `OPENAI_MODEL` | e.g. `gpt-4o-mini` (default, cheap) or `gpt-4o` |
| `RESEND_API_KEY` | https://resend.com/api-keys (free tier available) |
| `RESEND_FROM_EMAIL` | Use `onboarding@resend.dev` for testing, or your verified domain |
| `SENTRY_DSN` | Create a free Node/NestJS project at https://sentry.io → Settings → Client Keys (DSN) |

> The app **boots and runs even without these keys set** (you'll just get errors when you actually call the AI/email features, and Sentry simply won't send events). This makes it safe to run and demo immediately.

## 3. Run it

```bash
# development (auto-reload)
npm run start:dev

# production build
npm run build
npm run start:prod
```

The app runs on **http://localhost:3000** by default (change with `PORT` in `.env`).

- Health check: `GET http://localhost:3000/`
- Swagger UI: **http://localhost:3000/api/docs**
- Sentry test route: `GET http://localhost:3000/debug-sentry` (throws a test error on purpose so you can confirm it shows up in your Sentry dashboard)

## 4. API endpoints

### `POST /chat` — send a message to the AI

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{
        "message": "What is the capital of France?"
      }'
```

Response:
```json
{
  "sessionId": "a1b2c3d4-...",
  "reply": "The capital of France is Paris.",
  "messageCount": 2
}
```

Send `sessionId` back on the next request to continue the same conversation (the service keeps message history in memory per session). Add `"emailTranscriptTo": "you@example.com"` to also email yourself the exchange via Resend.

### `GET /chat/:sessionId/history` — view a session's messages

### `DELETE /chat/:sessionId` — clear a session

Full interactive docs (try-it-out included) are on the Swagger page at `/api/docs`.

## 5. How each requirement is met

| Requirement | Implementation |
|---|---|
| NestJS + OpenAI API chatbot | `chat/chat.service.ts` calls `openai.chat.completions.create()`, with per-session message history so it behaves like a real conversation |
| Resend email sending | `email/email.service.ts`, wired into the chat flow via the optional `emailTranscriptTo` field on `POST /chat` |
| Swagger docs | `@nestjs/swagger` `DocumentBuilder` in `main.ts`, `@ApiTags`/`@ApiOperation`/`@ApiProperty` decorators throughout `chat/` — visit `/api/docs` |
| Sentry monitoring | `src/instrument.ts` (`Sentry.init`) loaded first in `main.ts`; `SentryModule.forRoot()` + `SentryGlobalFilter` registered as a global `APP_FILTER` in `app.module.ts` so **every unhandled exception in any route is automatically reported** |
| Small AI product buildable in a week | Chatbot + emailed transcripts is a complete, demoable product on its own |

## 6. Notes for the assignment write-up / mentor discussion

- **Why in-memory sessions?** Simplest way to demonstrate multi-turn "memory" within a week. For production this would move to Redis or a database (noted in code comments).
- **Why `gpt-4o-mini` as the default model?** Cheapest OpenAI chat model, good for demos; swap via `OPENAI_MODEL` in `.env`.
- **Validation:** All request bodies are validated with `class-validator` (`ValidationPipe` with `whitelist` + `forbidNonWhitelisted`), so bad input never reaches OpenAI/Resend.
- **Error monitoring flow:** Any thrown exception (e.g. OpenAI API failure, Resend failure) is caught by NestJS, converted to an HTTP error response for the client, **and** separately reported to Sentry via the global exception filter — so you get both a clean API response and a full stack trace in your dashboard.
