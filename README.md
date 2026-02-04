# TripCheck

TripCheck is a mobile app for creating, managing, and sharing travel checklists by category. Multiple users can work on the same checklist in real time.

## What the app does

- **Authentication** — Sign up and sign in with email and password (Supabase Auth). Session is persisted so you stay logged in. Password fields have a show/hide toggle.
- **Trips** — Create trips with a name, optional destination, and optional start/end dates (native date picker on iOS and Android). Each trip has its own checklist.
- **Templates** — When creating a trip you can pick a template (e.g. “General Travel”, “Viagem para os EUA”) to prefill categories and items, or start with an empty checklist.
- **Checklist** — Items are grouped by category. You can:
  - Mark items complete or incomplete (tap).
  - Add items per category.
  - Edit or delete items (long-press on an item).
- **Sharing** — Trip owner can invite others by email. Invited users must have an account and have opened the app at least once. Owner can see participants and remove members.
- **Real-time** — Changes to the checklist (toggle, add, edit, delete) sync for all participants via Supabase Realtime.
- **Profile** — View account email and sign out.

## Tech stack

- **Expo** (SDK 54) with **Expo Router** (file-based routing)
- **React** 19, **React Native**
- **Supabase** — Auth, Postgres (RLS), Realtime
- **TypeScript**

## Prerequisites

- Node.js 18+
- npm (or yarn/pnpm)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (for database migrations)
- iOS: Xcode / Simulator (for `npm run ios`)
- Android: Android Studio / emulator (for `npm run android`)

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd checktrip
npm install
```

### 2. Environment variables

Copy the example env and set your Supabase project URL and anon key:

```bash
cp .env.example .env
```

Edit `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Get these from the [Supabase Dashboard](https://supabase.com/dashboard) → Project Settings → API.

### 3. Database (Supabase CLI)

Link the project and apply migrations:

```bash
npm run supabase:link
```

Use the **Database password** from the Supabase project when prompted.

Then push all migrations:

```bash
npm run supabase:push
```

Details and migration list: see [supabase/README.md](supabase/README.md).

**Realtime (optional):** In Supabase Dashboard → **Database → Replication**, enable replication for the `checklist_items` table so checklist updates sync in real time.

## Running the app

```bash
npm start
```

Then:

- Press **i** for iOS Simulator (or run `npm run ios`).
- Press **a** for Android emulator (or run `npm run android`).
- Press **w** for web (or run `npm run web`).

If the simulator fails to open the URL (e.g. timeout), start the simulator first, then run `npm start` and choose “Open in iOS Simulator” from the dev menu, or run `npm run ios` again.

## Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Start and open in iOS Simulator |
| `npm run android` | Start and open in Android emulator |
| `npm run web` | Start and open in browser |
| `npm run lint` | Run ESLint |
| `npm run supabase:link` | Link local project to Supabase (project ref in script) |
| `npm run supabase:push` | Apply migrations to linked Supabase project |
| `npm run supabase:migration -- <name>` | Create a new migration file |

## Project structure (main parts)

- **`app/`** — Expo Router screens: auth (`(auth)/login`, `(auth)/register`), tabs (`(tabs)/index` trips list, `(tabs)/profile`), trip detail (`trip/[id]`), new trip (`new-trip`), share (`share/[tripId]`), edit trip (`edit-trip/[id]`).
- **`components/`** — Reusable UI (e.g. `trip-card`, `checklist-item-row`, `password-input`, `date-field`).
- **`hooks/`** — Data and auth: `use-auth`, `use-trips`, `use-checklist`, `use-trip-role`, `use-trip-participants`, `use-templates`, etc.
- **`lib/supabase.ts`** — Supabase client (env via `app.config.js` + `.env`).
- **`supabase/migrations/`** — SQL migrations (schema, RLS, RPCs, seeds). Applied with `supabase db push`.

## Documentation

- **[DOCUMENTATION.md](DOCUMENTATION.md)** — Full product spec (personas, user journeys, functional and non-functional requirements, data model).
- **[supabase/README.md](supabase/README.md)** — Supabase CLI usage and migration list.

## License

Private.
