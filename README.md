# Trey Rosenfeldt Portfolio

## Local development

1. Copy `.env.example` to `.env.local`.
2. Add the Supabase project URL and anon key.
3. Run `npm install`, then `npm run dev`.
4. Open `http://localhost:5173/admin`.
5. Open `http://localhost:5173/admin/demo` to try the browser-only demo without signing in.

While `npm run dev` is running, the terminal also displays development-only browser clicks, JavaScript errors, rejected promises, and failed network requests. This logging is excluded from production builds and never records form-field values.

If the admin page reports that setup is needed, the environment values are missing or the development server needs to be restarted after adding them.

## One-time CMS setup

Apply the migrations in `supabase/migrations` to the connected Supabase project, including `20260730090000_admin_console_v4.sql`. Deploy the contact function from `supabase/functions/contact`. In Supabase Authentication:

```bash
npx supabase login
npx supabase functions deploy contact --project-ref nmglnvrxgcngfrakrenp
```

If the contact page says the message service is unavailable, run those two commands and restart `npm run dev`. A successful deployment changes the function endpoint from `404` to an available contact service.

- Enable Email/Password and Google.
- Add `http://localhost:5173/admin`, `http://127.0.0.1:5173/admin`, and the production `/admin` URL to the redirect and password-recovery allow list.
- Create or invite `treyrosenfeldt@gmail.com` if email/password login will be used.

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel project environment and redeploy once. After that, content and appearance changes publish through `/admin` without another deployment.

The database and storage policies—not the browser UI—restrict writes to `treyrosenfeldt@gmail.com`.

## Portfolio Studio

- **Autosave** stores private draft work about one second after editing stops.
- **Preview** shows the real portfolio using current unsaved editor state on desktop or mobile.
- **Publish** updates public content immediately and archives the previous version.
- **History** previews, restores, and republishes an earlier version.
- **Media** manages reusable images and PDFs while protecting files currently in use.
- **Messages** manages the private contact inbox.
- **SEO** and **Site Health** identify incomplete metadata, invalid links, duplicate slugs, and accessibility issues.
- **Demo** allows local browser-only edits but cannot read or write drafts, messages, media, history, authentication, or publishing data.

## Validation

Run `npm test`, `npm run lint`, `npx tsc --noEmit`, and `npm run build` before deployment.
