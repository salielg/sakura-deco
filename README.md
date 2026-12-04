# Sakura Déco

SvelteKit 5 + TypeScript on Cloudflare (Workers with static assets).

## Editing products (no code)
Open `https://YOUR-SITE/admin`, sign in with GitHub, and edit **Products** and **Shop settings** in a form:
names and descriptions (English + Arabic), photos (upload several, first is the cover), colors, packs and prices, order on the page.
Saving commits to GitHub and Cloudflare rebuilds the site in about a minute.

One-time setup for the admin:
1. Put the project in a GitHub repo and connect that repo to Cloudflare (Deploy section below).
2. In `static/admin/config.yml` change `repo: YOUR_GITHUB_USER/sakura-deco` to your repo.
3. At `/admin` choose "Sign in with GitHub token" and paste a fine-grained token (repo access to this repo only, permission Contents: read and write).

Prefer files? Each product is one readable file: `src/content/products/<name>.yaml`. Shop settings: `src/content/site.yaml`.
To add a product by hand, copy a product file, change it, and drop photos in `static/img/`.

## Run locally
    npm install
    cp .dev.vars.example .dev.vars    # fill in values
    npm run dev                       # dev server
    npm run build && npm run preview  # test the real Worker build

## Deploy (Cloudflare dashboard > Workers & Pages > Create > Import a repository)
Build command: `npm run build`   Deploy command: `npx wrangler deploy`
Secrets: TURNSTILE_SECRET, DISCORD_ORDERS_WEBHOOK, DISCORD_CONTACT_WEBHOOK, DISCORD_FEEDBACK_WEBHOOK.
Turnstile SITE key goes in Shop settings (default is Cloudflare's always-pass test key).

## Hero background video
Set it in Shop settings (/admin) or `src/content/site.yaml`:
- `heroYoutube`: a YouTube video id (currently `yZSN-tWHO0E`). Plays muted and looped behind the hero on desktop, after the intro. Skipped on phones, data-saver and reduced-motion; the falling petals remain.
- `heroVideo`: path to your own file, for example `/video/blossom.mp4` (put it in `static/video/`). It overrides YouTube, loads faster and has no YouTube branding. Use only footage you have the right to host.

## Design
Base styles from the Replit prototype are in `src/app.css`; our additions (video, arch frames, ribbon, branch, splash wipe) are in `src/extra.css`. Colors and fonts are CSS variables at the top of app.css. Motion lives in `src/lib/scroll.ts` (one shared frame loop), `src/lib/actions.ts` (reveal, tilt, magnetic) and the components in `src/lib/components/`.

## Later
Cart: Svelte store + `/cart` route. Accounts: `src/hooks.server.ts` + Cloudflare D1.
