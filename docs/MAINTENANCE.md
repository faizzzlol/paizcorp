# Maintenance Guide — Paiz™ Corp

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

## Group structure

Paiz™ Corp has seven companies in four divisions. The list lives in
`data/group.json` (name, code, division, URL, status, colour).

| Division | Companies |
|----------|-----------|
| Infrastructure & Transport | Paiz Construction (SUB-02), TL Railways (SUB-01) |
| Consumer: Retail & Food | Paiz Shop (SUB-03), Paiz Chicken (SUB-05) |
| Media & Technology | Paiz Productions (SUB-04), pAIz (SUB-06) |
| Defence & Advanced Technology | Paiz Industries (SUB-07) |

**Naming.** Only the parent has a mark: `Paiz™ Corp`. Companies are "Paiz" +
space + name (`Paiz Shop`, never `PaizShop` or `paizshop` in text people
read). Lower case is only for folder names. Every company page shows
"A Paiz™ Corp company" and a `← Paiz™ Corp` link.

**Group bar.** Each company page has a link strip with
`data-paiz-group-links data-current="<company id>"` and loads
`/paizcorp/assets/js/group-bar.js`. The script rebuilds the links from
`group.json`, so the static links in the HTML are only a fallback. Pages on
other sites (gov, main) can load the script by its full URL.

**Adding a company:**
1. Add it to `companies` in `data/group.json` (next free `SUB-0x` code).
2. Create its folder with the layout below and the group bar.
3. Add its cards to the homepage (`#ecosystem`, `#subsidiaries`, network
   status, footer) and a `KB` entry in `assets/js/pAIz-engine.js`.
4. Update the `paiz_corp` entry in pAIz and `README.md`.

## Folder layout

Each company folder (`paizconstruction/`, `paizindustries/`, `tlrailways/`, `paizshop/`, `paizchicken/`, `paizproductions/`) uses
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
  update the `fn*` entries. The original-era archive site (`FN_ARCHIVE` in
  `pAIz-engine.js`) is the old FN website; FN SMP answers built from it are
  labelled as archive.
- **No slurs.** Never add a slur, the old FN name or its old server hostnames
  as a keyword, quick command or visible text. The archive repo still carries
  the old name in its URL: once Faiz renames that repo, update `FN_ARCHIVE`
  (one line) so the old name is gone from the site entirely.
- Quick check after editing: `node --check assets/js/pAIz-engine.js`, then
  open `/paizcorp/pAIz` and try a few questions.

Item `image` values in JSON are relative to the subsidiary folder, e.g.
`"assets/img/items/iron_ingot.png"`. Old `img/...` values still work.

## Where things live

| Site | Canonical URL |
|------|---------------|
| Paiz™ Corp | https://faizzzlol.github.io/paizcorp/ |
| Paiz Construction | https://faizzzlol.github.io/paizcorp/paizconstruction/ |
| TLSRL brief | https://faizzzlol.github.io/paizcorp/paizconstruction/tlsrl |
| TLSRL route documentation | https://faizzzlol.github.io/paizcorp/tlrailways/tlsrl |
| Hub | https://thelegendoflegiona.github.io/ |
| Government | https://thelegendoflegiona.github.io/gov/ |
| ISC | https://thelegendoflegiona.github.io/isc/ |
| TL Railways | https://faizzzlol.github.io/paizcorp/tlrailways/ |
| FN Squad (official) | https://fnsquadofficial.github.io/v2/ |

The old `faizzzlol.github.io/thelol/gov/` and `/thelol/tlr/` paths are gone.
Don't link to them.

## Bahasa Malaysia pages

Five pages have a Bahasa Malaysia (BM) copy under `/paizcorp/ms/`:
the homepage, Paiz Construction, Paiz Industries, Paiz Productions and
TL Railways. Paiz Shop, Paiz Chicken, pAIz and the sub-pages (TLSRL docs,
The LoL Movie) stay English; BM pages link to them with `hreflang="en"`.

- **The BM pages are generated. Never edit `ms/` by hand.** Each one is
  built from the English page plus `i18n/ms/<page>.json` by
  `python3 tools/build-ms.py`.
- **Rule: when you change text on one of those five English pages, update its
  BM in the same PR.** Run `python3 tools/build-ms.py --check`; it lists every
  English string with no BM yet. Add each one to the page's JSON:
  `"text"` (page text, key = English exactly as shown, spaces squeezed),
  `"keep"` (text that stays the same, e.g. names), `"js"` (strings inside the
  page's own `<script>`), or `"html"` (an exact HTML snippet, for headings split
  across tags or words with two meanings). Then run the build and commit the
  English page, the JSON and `ms/` together.
- Names stay English: companies (Paiz Construction, TL Railways), places
  (The LoL City, Spawn, East Start), projects and film titles (TLSRL,
  The LoL: The Movie). Descriptive names follow the root site:
  Menara Berkembar TLCC, Kompleks Ladang Nasional, Bahagian Kerja Raya.
  Keep roleplay qualifiers ("dalam permainan") in descriptions.
- Page styles live in `assets/css/pages/<page>.css` so both languages share
  them. The EN | BM switch (`.paiz-lang`, styled in `paiz-common.css`) and the
  `hreflang` links are added to both pages by the build.
- `data/group.json` gives those companies an `ms_path`; on a page with
  `<html lang="ms">` the group bar links there (others get `hreflang="en"`).
  The shared network bar and footer switch to BM by themselves.
- To add another BM page: add it to `PAGES` and `SWITCH_AT` in the script,
  give it an `ms_path` in group.json, and create its JSON.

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

## Page checklist (every page)

Every HTML page should have, in `<head>`:

- `<title>` and `<meta name="description">` (one or two plain sentences).
- Share-preview tags: `og:title`, `og:description`, `og:image`, `og:url`,
  `twitter:card`. Company cards live in `assets/img/share/<company>.jpg`
  (1200×630). Staff-only pages (admin, 404) get `<meta name="robots" content="noindex">`.
- `<link rel="stylesheet" href="/paizcorp/assets/css/paiz-common.css">` just
  before `</head>`. It adds keyboard focus outlines and turns off animations
  for people who set "reduce motion".
- Exactly one `<h1>`.

Readability rules (these were fixed site-wide in Dec 2026, keep them):

- **No text smaller than `0.66rem` (about 10.5px).** Small mono labels look
  stylish at 6–8px on a big monitor but can't be read on a phone.
- **Faint text needs enough contrast.** Light text on a dark page: at least
  `rgba(255,255,255,0.55)`. Dark text on a cream page: at least
  `rgba(22,20,16,0.65)`. Lower values are fine for borders, not words.
- **Check at 375px wide** (a phone). Nothing may stick out sideways; long nav
  bars should hide extras or scroll on their own row.
- Every form field has a `<label for="...">` or an `aria-label`.
- Item pictures are 160×160 PNGs (Minecraft textures scaled with "nearest
  neighbour") and shown with `image-rendering:pixelated`. Keep each under
  100 KB; never commit multi-MB GIFs.

## Before publishing

1. Click every link you touched on the local preview, on a phone-width window too.
2. Place a test order if you changed checkout code.
3. Add a line to `docs/CHANGELOG.md`.
