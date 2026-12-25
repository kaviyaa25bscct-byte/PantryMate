<<<<<<< HEAD
# PantryMate

A responsive React, TypeScript, and Vite pantry website.

## Run locally

```powershell
npm install
Copy-Item .env.example .env.local
```

In `.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project's **Settings > API** page, then restart the dev server:

```powershell
npm run dev
```

Never put a Supabase `service_role` key in a `VITE_` variable or browser code. `.env.local` is ignored by Git.

With Supabase configured, the site uses Supabase Auth for email/password sign-in, account creation, password reset, and sign-out. Enable email authentication and set the site's local and production URLs in Supabase Auth redirect settings.

Without Supabase configuration, PantryMate remains available as a local preview; the sign-in form explains that account actions are disabled. Pantry inventory and shopping-list data are currently stored in browser local storage (separated by signed-in user); database sync and the FastAPI backend are not connected yet.

## Checks

```powershell
npm run build
npm run lint
```
=======
# PantryMate
>>>>>>> 6c5f70e0eddb93eecfe434b7641656ac815c44a8
