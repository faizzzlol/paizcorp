# Changelog

## 2026-12

### Security
- PaizShop and PaizChicken orders now go through the `paiz-orders` Cloudflare
  Worker (`workers/paiz-orders/`). The Discord webhook URL is no longer in the
  page source, prices are re-checked server-side, and `@everyone` pings are
  blocked.
- PaizShop admin no longer uses a hard-coded password. Sign-in now requires a
  GitHub token with write access to this repo.

### Links
- Renamed `PaizChicken/` → `paizchicken/` and `PaizProductions/` →
  `paizproductions/` so every folder is lowercase.
- `404.html` redirects old capitalised URLs to the new ones.
- Fixed links to removed pages (`/thelol/gov/`, `/thelol/tlr/`,
  `/paizconstructions/tlsrl`, `gov/black-house`, broken favicons and logos).
- Fixed PaizChicken loading its menu from a file that didn't exist
  (`menu.json` → `paizchicken-menu.json`).

### Docs
- Added `MAINTENANCE.md`, `SECURITY.md` and this changelog. Updated README.
