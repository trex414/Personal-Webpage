# Trey Rosenfeldt Portfolio

The portfolio is a React/Vite single-page app served by one Cloudflare Worker. The same Worker provides the CMS API, D1 persistence, R2 media, Turnstile-protected contact form, and Cloudflare Access-protected owner console.

## Local development

Requirements: Node.js 22+, npm, and a free Cloudflare account.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

Open `http://localhost:5173` for the portfolio, `/admin` for the local owner console, or `/admin/demo` for sample data. The development-only admin bypass works only on `localhost`/`127.0.0.1` and only when `.dev.vars` explicitly sets the authorized email.

Old Supabase values in `.env.local` are no longer used. Keep them only until the one-time migration is complete, then delete `.env.local`.

## One-time Cloudflare setup

1. Authenticate and create the free data resources:

   ```bash
   npx wrangler login
   npx wrangler d1 create portfolio-cms
   npx wrangler r2 bucket create portfolio-media
   ```

2. Put the returned D1 database ID in `wrangler.jsonc`. The D1 database name and R2 bucket name must remain `portfolio-cms` and `portfolio-media` unless the corresponding bindings and migration environment values are changed together.

3. Create a Turnstile widget in the Cloudflare dashboard for the eventual `*.workers.dev` hostname. Put its site key in `TURNSTILE_SITE_KEY` in `wrangler.jsonc`, then store the secret without committing it:

   ```bash
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```

4. Apply the database schema and deploy:

   ```bash
   npm run db:migrate:remote
   npm run deploy
   ```

5. Protect the owner routes with Cloudflare Access:

   - In the Worker's **Settings → Domains & Routes**, enable Cloudflare Access for the production `workers.dev` address and open **Manage Cloudflare Access**.
   - Configure one Access application with two path-specific public hostnames: `/admin*` and `/api/admin/*`. Do not protect the entire hostname because the portfolio and contact API are public.
   - Enable One-time PIN as the identity provider and create an Allow policy for the exact email `treyrosenfeldt@gmail.com`.
   - Copy the Access team domain and application audience (`AUD`) into `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in `wrangler.jsonc`, then deploy again.

The Worker validates the Access JWT, issuer, audience, and exact owner email on every `/api/admin/*` request even though Access already blocks the route at the edge.

## Migrate existing Supabase data

The migration utility exports live content, drafts, history, messages, media metadata, and both Supabase storage buckets. It rewrites stored Supabase file URLs, uploads files to R2, and imports rows into D1 while preserving IDs and timestamps.

Get a temporary service-role key from the old Supabase project. Never store it in a `VITE_` variable or commit it.

```bash
export SUPABASE_URL=https://YOUR_PROJECT.supabase.co
read -s SUPABASE_SERVICE_ROLE_KEY
export SUPABASE_SERVICE_ROLE_KEY

npm run migrate:supabase -- --dry-run
npm run migrate:supabase

unset SUPABASE_SERVICE_ROLE_KEY
```

Use `--output=/absolute/safe/path` to retain the export and generated SQL at a known location. Without it, the export is written to a temporary directory whose path is printed by the script.

Keep Supabase running until these production checks pass:

- Public content matches the old live portfolio.
- Existing images and PDFs load from `/media/*`.
- Owner login, draft autosave, publish, preview, history restore, inbox changes, upload, and deletion work.
- A new contact form submission appears in the private inbox.

After verification, the old Supabase project can be archived or deleted manually. Remote deletion is intentionally not automated.

## Custom domain

When the domain is purchased, attach it in **Workers & Pages → trey-portfolio → Domains & Routes**. Add the same `/admin*` and `/api/admin/*` hostnames to the existing Access application and add the domain to Turnstile. No code or data migration is needed.

## Commands

```bash
npm test                 # browser-independent content tests
npm run test:worker      # workerd integration tests with local D1 and R2
npm run lint
npm run typecheck
npm run build
npm run preview
npm run deploy
```

`npm run test:worker` exercises authorization, drafts, publishing, restoration, contact messages, media uploads/serving/deletion, D1, and R2 in Cloudflare's local Workers runtime.
