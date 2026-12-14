# Changelog

## 2026-12

### Reorganised files
- Same layout in every subsidiary: pages at the top, `assets/css`,
  `assets/img` (`assets/img/items` for products), `data/` for JSON.
- `paizshop/products.json` → `paizshop/data/products.json` (also
  `transactions.json`). The admin panel upgrades its saved paths automatically.
- `paizshop/img/*` → `paizshop/assets/img/items/*`; PaizShop logos moved from
  `assets/logos/` into `paizshop/assets/img/`.
- `paizchicken/paizchicken-menu.json` → `paizchicken/data/menu.json`; added an
  empty `data/transactions.json` so order history no longer 404s.
- PaizProductions images renamed to `assets/img/thelolmovie-logo.png` etc.
- `MAINTENANCE.md` and `CHANGELOG.md` moved to `docs/`.
- Admin product thumbnails now load (they pointed one folder too high).
- Page URLs did not change.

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
