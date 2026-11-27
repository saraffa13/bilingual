# Bilingual

A responsive language-learning app built with Next.js 16, React, TypeScript, and Mongoose. The interface adapts the supplied Android APK's blue palette, artwork, icons, badges, and Ubuntu typeface for desktop and mobile.

## Run locally

From this directory:

```powershell
npm install
npm run db:check
npm run dev
```

Set `MONGO_URI` in `.env` to a reachable MongoDB database. The existing `.env` is preserved. `.env.example` shows the required variable without real credentials. Open http://localhost:3000. For a custom port, use `node node_modules/next/dist/bin/next dev -p 3100`.

MongoDB must allow connections from the machine running Next.js. The database user needs read/write and index-creation permissions. No other secrets are required. Use a Node.js host and HTTPS in production; sessions use Secure cookies in production.

## Included

- Signup, login, logout, and persistent account sessions.
- Nine starter lessons across vocabulary, grammar, expressions, pronunciation, and reading.
- Flashcards, browser-based pronunciation, multiple-choice quizzes, and repeat practice.
- Searchable starter dictionary and account-specific saved words.
- Completed lessons, UTC daily activity, daily goals, streaks, and achievement badges.
- Native-language preference, name editing, mobile navigation, and keyboard-accessible dialogs.

This is an adaptation using original packaged assets, not a full decompilation. The APK does not supply a readable full lesson database. The English starter curriculum is authored in `lib/catalog.ts`; it does not download the original app's server content. Native language is stored as a preference; lessons are currently English. Speech quality and available voices depend on the browser/device. Asset provenance is in `public/apk/SOURCE.md`.

## Architecture

- `app/`: page, global styling, and JSON API route handlers.
- `components/`: responsive learning interface, account dialogs, and lesson player.
- `lib/catalog.ts`: typed starter curriculum and dictionary.
- `lib/db.ts`, `lib/models.ts`, `lib/auth.ts`: connection cache, Mongoose models, password/session handling.
- `public/apk/`, `public/fonts/`: original APK assets.
- `tests/`: account and persistence integration tests.

Accounts use the `bilingualusers` collection. Random opaque sessions are hashed in `bilingualsessions`, expire after 30 days, and are revoked on logout. Passwords use salted scrypt. Session cookies are HttpOnly and SameSite=Lax. Email-based login/signup limits persist in `bilingualauthlimits` with TTL indexes. API mutations validate input and reject cross-origin browser requests. Password hashes, connection strings, and raw database errors are never returned to the client.

## Validation

```powershell
npm run build
npm run db:check
```

For integration tests, first run the development server on port 3100, then:

```powershell
npm test
```

Set `TEST_BASE_URL` to test another server address. Tests create a randomly named `@example.invalid` account in the configured database and remove only its user, sessions, and rate-limit records afterward. They exercise validation, session protection, signup, duplicate rejection, login, logout, saved words, concurrent/idempotent lesson completion, preferences, and persistence. Run against a development database. Production builds require no live database connection; account operations do.
