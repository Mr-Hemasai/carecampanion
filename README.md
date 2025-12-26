# HealthWeb

HealthWeb is a modern health management web application built with React and Supabase. It lets users securely manage their personal health information in one place: profiles, medications, appointments, family health network, wellness tracking, and more.

## Features

- **User authentication** via Supabase Auth (email/password).
- **Profile management**: user profiles with avatar, contact info, and health-related fields.
- **Medications**:
  - View, add, update, and delete medications.
  - Uses a Supabase Edge Function (`medications`) for secure CRUD operations.
- **Appointments**:
  - Schedule and manage doctor appointments.
  - Stores doctor name, purpose, date/time, location, notes, and reminder flag.
- **Family network**:
  - Manage `family_members` with relationship, phone, email, and avatar.
- **Health records and journal**:
  - Track health records and daily health journal entries (blood pressure, sugar, mood, etc.).
- **Learning content**:
  - Courses, ebooks, videos, and quizzes served from Supabase tables.
- **Internationalization & Theming**:
  - i18n support and light/dark theme via custom theme provider.

## Tech Stack

- **Frontend**: React, React Router, Vite, Tailwind CSS, custom UI components.
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions).
- **Supabase Edge Functions**:
  - `medications`: handles medication CRUD with proper CORS and JWT validation.
  - `appointments`, `schedule-appointment`: server-side logic for scheduling.
- **State & Context**:
  - Custom hooks (e.g. `useMedications`, `useAppointments`, `useFamilyMembers`).
  - `AuthContext` for user session and profile management.

## Project Structure (high level)

- `src/`
  - `App.jsx` – main app shell and routing.
  - `main.jsx` – React + Vite entry point.
  - `pages/` – top-level pages (Dashboard, Appointments, Medications, Family, Profile, etc.).
  - `components/` – shared UI components and layout.
  - `contexts/` – global React contexts (Auth, Theme, etc.).
  - `hooks/` – data and feature hooks (appointments, medications, courses, etc.).
  - `lib/` – Supabase client and API helpers.
  - `services/` – service-layer modules for specific features.
- `supabase/`
  - `migrations/` – SQL migrations defining the full database schema.
  - `functions/` – Supabase Edge Functions (TypeScript).
  - `config.toml` – Supabase functions configuration.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm or yarn
- A Supabase project (this repo assumes you have a project and keys)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (never commit it) with:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_URL=http://localhost:54321  # or your remote DB URL if needed
```

For Supabase Edge Functions (deployed via the `supabase` CLI), configure `supabase/functions/.env` similarly with production values.

### 3. Database setup

This project includes consolidated SQL migrations under `supabase/migrations/` that define all required tables, columns, and RLS policies (e.g. `profiles`, `health_records`, `appointments`, `medications`, `family_members`, `health_journal_entries`, `courses`, `ebooks`, `videos`, `quizzes`).

If you use the Supabase CLI, you can push the schema to your project:

```bash
supabase db push
```

Confirm in the Supabase Dashboard that tables like `profiles`, `appointments`, `medications`, and `family_members` are present.

### 4. Run the dev server

```bash
npm run dev -- --port 5173
```

Then open:

```text
http://localhost:5173
```

Log in or sign up using Supabase Auth. The app will create a profile entry for the new user on first sign-in.

### 5. Deploying Supabase Edge Functions

Make sure you have the Supabase CLI installed and logged in, and that `supabase/functions/.env` points to your project:

```bash
supabase functions deploy medications
supabase functions deploy appointments
supabase functions deploy schedule-appointment
```

Check the Functions section in Supabase Dashboard to verify successful deployment.

## Development Notes

- **JWT & Auth**:
  - The frontend uses `supabase.auth.getSession()` and passes the access token to the `medications` Edge Function (`Authorization: Bearer <token>`).
  - The functions configuration (`supabase/config.toml`) controls whether JWT is verified at the gateway for each function.
- **RLS (Row Level Security)**:
  - All main tables (`profiles`, `appointments`, `medications`, `family_members`, etc.) have RLS enabled with owner-based policies using `auth.uid() = user_id`.
- **Migrations**:
  - The `supabase/migrations/202512260000_full_schema.sql` file contains a complete, idempotent schema for the app.
  - Additional `2025..._fix_*.sql` migrations patch column mismatches found during integration (e.g. adding `doctor_name`, `relationship`, `avatar_url`).

## Scripts

Common npm scripts (see `package.json`):

- `npm run dev` – start Vite dev server.
- `npm run build` – build for production.
- `npm run preview` – preview the production build.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/my-feature`.
3. Commit your changes: `git commit -m "Add my feature"`.
4. Push to the branch: `git push origin feature/my-feature`.
5. Open a Pull Request.

## License

This project is for educational and personal use. Add a LICENSE file if you plan to open-source it under a specific license (e.g. MIT).
