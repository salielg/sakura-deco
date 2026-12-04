# Maintenance page

A tiny separate Worker (`sakura-deco-maintenance`) that shows the "We will be right back" page on
**maintenance.sakuradeco.shop**. The shop itself is untouched. You switch maintenance on and off with one
Cloudflare rule that sends visitors of the shop to this subdomain.

## 1. Deploy the page (once, and again only if you change the page)
From the repo root (log in first with `npx wrangler login` if asked):

    npm run maintenance:deploy

This creates the Worker and attaches `maintenance.sakuradeco.shop` for you (the domain must be on your
Cloudflare account, it is). Open https://maintenance.sakuradeco.shop to check it. The page answers `503` with
`Retry-After`, so Google treats it as temporary.

Preview locally: `npm run maintenance:dev`. Edit the page in `maintenance/public/index.html` (EN + AR text is at
the bottom, in the `T` object).

## 2. The switch: one Redirect Rule
Cloudflare dashboard > **sakuradeco.shop** > **Rules** > **Redirect Rules** > **Create rule**

- Rule name: `Maintenance`
- When incoming requests match: **Custom filter expression** > *Edit expression*, paste:

      (http.host in {"sakuradeco.shop" "www.sakuradeco.shop"} and not starts_with(http.request.uri.path, "/admin"))

  (`/admin` stays reachable so you can still edit while the shop is in maintenance. To also keep yourself on
  the real shop, add `and ip.src ne YOUR.IP.ADDRESS` before the last bracket.)
- Then: **Static**, URL `https://maintenance.sakuradeco.shop`, status **302**, leave "Preserve query string" off.
- **Deploy**.

**Maintenance ON** = rule enabled. **Maintenance OFF** = turn the rule's *Enabled* switch off (Rules list).
It takes effect in seconds, no rebuild. A redirect rule is used (not a Worker route) because the shop is
attached to its Worker as a Custom Domain, and redirect rules run before any Worker.

## Coming soon is separate
The "coming soon" teaser is a switch inside the shop itself: /admin > Shop settings > Coming soon page.
