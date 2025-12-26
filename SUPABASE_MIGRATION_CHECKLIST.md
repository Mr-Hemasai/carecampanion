# Supabase Migration Checklist

This project backend is now **fully migrated to Supabase.com**. All database, authentication, storage, and backend logic run on Supabase. No local backend or server is required.

## 1. Environment Variables

**Frontend (Vite):**
- `VITE_SUPABASE_URL` — your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — your Supabase anon/public API key

**Edge Functions:**
- `SUPABASE_URL` — your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service role key (set in Supabase dashboard for Edge Functions)

Set these in your deployment environment and in the Supabase dashboard for production Edge Functions.

## 2. Deploying Edge Functions
- Use `supabase functions deploy <function-name>` to deploy any new/updated Edge Functions.
- Set environment variables for each function in the Supabase dashboard if needed.

## 3. Database Migrations
- All schema migrations are in `supabase/migrations/`.
- Use the Supabase CLI or dashboard to apply migrations if needed.

## 4. Codebase Audit
- No `server/`, `api/`, or local backend folders exist. All backend logic is handled via Supabase client SDK or Edge Functions.
- All service/API files route through Supabase.

## 5. Testing
- Test all backend features (auth, CRUD, file uploads, etc.) via the deployed Supabase instance.

## 6. Documentation
- See `src/lib/api.js` and `src/lib/supabaseClient.js` for integration patterns.

---

**If you add new backend features, use Supabase Edge Functions or direct database integration via the Supabase client.**

---

*This file was auto-generated as part of the full Supabase migration.*
