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

### pAIz (the AI assistant)

`pAIz.html` is only the chat UI. Everything pAIz knows lives in
`assets/js/pAIz-engine.js`, which `thelegendoflegiona/gov` also loads (in
`gov/about/`), so keep the file path and the `window.PaizEngine` names stable.

- **Add a topic:** add an object to `KB` with a unique `id`, a `cat`
  (`all`, `history`, `gov`, `corp`, `fn`, `fnsmp`), `kw` (lower-case phrases
  people would type, in EN and BM), `fup` (follow-up chips) and `r(bm)`
  returning HTML (`bm` is true for Bahasa Melayu). Use the `A(url, label)`
  helper for links so they open in a new tab.
- **Add photos:** add to `IMG_KB` with `images` (full URLs) and an `era` caption.
  Use the same i.ibb.co files as the Gallery site.
- **Skills** (calculator, TL$/SC/KC converter, time, coin, dice, pick) are in
  `SKILLS`. They run before the knowledge base.
- **Live data:** Paiz Shop stock and Paiz Chicken menu answers read
  `paizshop/data/products.json` and `paizchicken/data/menu.json` from
  raw.githubusercontent.com, so editing those files updates pAIz too.
- **FN Squad facts** come from the official V2 site,
  [fnsquadofficial/v2](https://github.com/fnsquadofficial/v2) (`build.py` and
  `content/reference.json`). When V2 changes (team, rules, links, FreakyNews),
  update the `fn*` entries. The `faizzzlol/freakyniggas` site is the
  original-era archive; FN SMP answers built from it are labelled as archive.
- Quick check after editing: `node --check assets/js/pAIz-engine.js`, then
  open `/paizcorp/pAIz` and try a few questions.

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
| FN Squad (official) | https://fnsquadofficial.github.io/v2/ |

The old `faizzzlol.github.io/thelol/gov/` and `/thelol/tlr/` paths are gone.
Don't link to them.

## Secrets

- **Never** put a Discord webhook URL, a GitHub token or a password in any file
  in this repo. The repo and the site are public, and git history is forever.
- Order webhooks live only as secrets in the `paiz-orders` Cloudflare Worker.
- PaizShop's admin panel signs in with a Firebase (gov admin) account. Shop
  data is protected by Firestore rules, see `docs/paizshop-firebase.md`.

## Adding a product or menu item

Use the admin panel (`/paizcorp/paizshop/admin/`). Products live in Firebase
(`paizshop_products`), so changes show in the shop at once. Now and then use
*Download products.json* in the admin panel and commit it to
`paizshop/data/products.json`: that file is the backup the shop, pAIz and the
Worker use if Firebase is unreachable. Setup and rules:
`docs/paizshop-firebase.md`.

PaizChicken's menu is `paizchicken/data/menu.json` (edit by hand).

## Before publishing

1. Click every link you touched on the local preview.
2. Place a test order if you changed checkout code.
3. Add a line to `docs/CHANGELOG.md`.
