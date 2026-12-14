# Maintenance Guide — Paiz® Corp

Rules for future edits to this repo, in the same spirit as the gov portal's
`MAINTENANCE.md`.

## Local preview

Pages use absolute `/paizcorp/...` paths, so serve from the folder **above**
this repo:

```bash
cd ..            # the folder that contains paizcorp/
python -m http.server 8000
# open http://localhost:8000/paizcorp/
```

## URL rules

| Rule | Example |
|------|---------|
| Folder names are lowercase | `/paizcorp/paizchicken/`, not `/PaizCorp/PaizChicken/` |
| Folder pages end with `/` | `/paizcorp/paizshop/` |
| File pages have no `.html` and no trailing `/` | `/paizcorp/paizshop/order-history` |
| Links to other LoL sites use full URLs | `https://thelegendoflegiona.github.io/gov/` |

GitHub Pages is case-sensitive. A wrong capital letter is a 404.
`404.html` redirects the old capitalised URLs, so don't remove that script.

## Folder layout

Each subsidiary folder (`paizshop/`, `paizchicken/`, `paizproductions/`) uses
the same layout:

| Put it in | What |
|-----------|------|
| folder root | HTML pages (they become URLs) |
| `assets/css/` | Stylesheets |
| `assets/img/` | Logos and favicons |
| `assets/img/items/` | Product / menu item pictures |
| `data/` | JSON the page or admin panel reads |

Shared files used by several subsidiaries go in the top-level `assets/`.
Don't move `assets/js/pAIz-engine.js`: the gov site loads it from that URL.

Item `image` values in JSON are relative to the subsidiary folder, e.g.
`"assets/img/items/iron_ingot.png"`. Old `img/...` values still work.

## Where things live

| Site | Canonical URL |
|------|---------------|
| Paiz® Corp | https://faizzzlol.github.io/paizcorp/ |
| TLSRL brief (Paiz™ Construction) | https://faizzzlol.github.io/thelol/PaizCorp/tlsrl |
| Hub | https://thelegendoflegiona.github.io/main/ |
| Government | https://thelegendoflegiona.github.io/gov/ |
| ISC | https://thelegendoflegiona.github.io/isc/ |
| TL Railways | https://thelegendoflegiona.github.io/tlrailways/ |

The old `faizzzlol.github.io/thelol/gov/` and `/thelol/tlr/` paths are gone.
Don't link to them.

## Secrets

- **Never** put a Discord webhook URL, a GitHub token or a password in any file
  in this repo. The repo and the site are public, and git history is forever.
- Order webhooks live only as secrets in the `paiz-orders` Cloudflare Worker.
- The admin panel signs in with the editor's own GitHub token, kept only in
  their browser.

## Adding a product or menu item

Use the admin panel (`/paizcorp/paizshop/admin/`). It commits to
`paizshop/data/products.json`. The order Worker reads that file to price orders, so a
new product is orderable as soon as the commit lands (allow ~30 s cache).

PaizChicken's menu is `paizchicken/data/menu.json` (edit by hand).

## Before publishing

1. Click every link you touched on the local preview.
2. Place a test order if you changed checkout code.
3. Add a line to `docs/CHANGELOG.md`.
