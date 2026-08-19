// IMPORTANT: This file must be imported as the very first line of main.ts,
// before any other imports, so Sentry can instrument the rest of the app.
import * as dotenv from 'dotenv';
dotenv.config();

import * as Sentry from '@sentry/nestjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
  // Send 100% of transactions in dev; lower this in production (e.g. 0.1 = 10%).
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  // Only actually sends events to Sentry when a DSN is configured.
  enabled: Boolean(process.env.SENTRY_DSN),
});
console.log('SENTRY_DSN loaded:', process.env.SENTRY_DSN);