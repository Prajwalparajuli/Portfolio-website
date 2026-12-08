# Supabase Edge Functions

This repo uses Supabase Edge Functions for AI-assisted GitHub project description generation (`project-describe`).

## Required setup

1. Install the Supabase CLI if it is not already installed.
2. From the `app/` directory, link the repo to your project:
   `supabase link --project-ref <your-project-ref>`
3. Insert your admin email into `public.admin_users`.
4. Set the required secret:
   `supabase secrets set GEMINI_API_KEY=<your-gemini-api-key>`

## Optional secrets

- `GITHUB_TOKEN` if you want higher GitHub API rate limits for project description generation

## Deploy functions

Deploy the admin-authenticated function (runs with `verify_jwt = false` in `config.toml` and verifies Supabase Auth + `public.admin_users` inside the function):

- `supabase functions deploy project-describe`

## Frontend environment

Keep only public frontend variables in GitHub Pages or local frontend env files:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_UNSPLASH_ACCESS_KEY` if you still use it
- `VITE_ADMIN_PATH`
- `VITE_CONTACT_EMAIL`

Admin access comes from Supabase Auth plus `public.admin_users`.
