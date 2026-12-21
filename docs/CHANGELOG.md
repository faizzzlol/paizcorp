# Changelog

## 2026-12

### Bahasa Malaysia pages and clean-up
- BM copies of the homepage, Paiz Construction, Paiz Industries, Paiz
  Productions and TL Railways at `/paizcorp/ms/...`, with an EN | BM switch,
  `hreflang` links and a BM group bar. Built by `tools/build-ms.py` from
  `i18n/ms/*.json` (see MAINTENANCE.md › Bahasa Malaysia pages).
- Page styles moved out of the HTML into `assets/css/pages/` (no visual change).
- pAIz: removed a slur from the FN Squad / FN SMP keywords and an old server
  hostname that contained it.

### Paiz Industries joins the group
- New company: **Paiz Industries** (SUB-07), high tech and military grade, at
  `/paizcorp/paizindustries/`. It opens a fourth division, Defence & Advanced
  Technology. Four programmes: Redstone & Automation, National Defence Grid,
  The Paiz Arsenal, Aerospace & Mobility, all tested to "mil-spec".
- Added to `group.json`, so every group bar shows it. The homepage now says
  seven companies in four divisions (ecosystem map, network status, Division
  04, timeline, founder, footer).
- pAIz knows it in EN and BM ("Paiz Industries", "military grade", "syarikat
  pertahanan", "sub-07"), and lists it with the other companies.
- Share card: `assets/img/share/paizindustries.jpg`.

### TL Railways redesigned
- New look for both TL Railways pages, built like station signage: white
  panels, livery navy, signal yellow, Overpass type. Line colours only ever
  mean a line.
- Home page: a live departure board (next trains in your local time), a
  network map you can filter by line, the four lines with their stations,
  the TLSRL drawn to scale, and a "Which train should I take?" guide.
- TLSRL route documentation: to-scale Phase 1 strip, the interactive route
  map recoloured as a dark control-room screen with bigger labels and a key,
  layer buttons that tell screen readers whether they're on, sentence-case
  segment table, station cards styled as platform name signs.
- Both pages: 0 axe accessibility issues, no sideways scroll at 375px.

### TL Railways moved into Paiz Corp
- TL Railways now lives at `/paizcorp/tlrailways/` with the other companies,
  and its TLSRL route documentation at `/paizcorp/tlrailways/tlsrl`.
- The old site (thelegendoflegiona.github.io/tlrailways) had been showing a
  white page with invisible text since Sep 1: both stylesheets still had
  `<style>` tags inside them. Fixed in the moved copy.
- Same polish as the other companies: readable text sizes and contrast, phone
  layout, group bar from `group.json`, share cards, "A Paiz™ Corp company".
- `group.json`, pAIz, the homepage and every company page now link to the new
  address. The six dead footer links on the TLSRL page go to real pages.

### Website polish: readability, phones, pictures, share previews
- Text you could barely read is bigger: hundreds of 5–8px labels now start at
  about 10.5px, and faint grey text has enough contrast (homepage contrast
  problems went from 133 to 36, Paiz Productions from 47 to 0).
- Phone headers fixed on Paiz Chicken, Paiz Construction, the TLSRL brief,
  Paiz Productions, The LoL: The Movie and pAIz. No page scrolls sideways
  at 375px any more.
- Paiz Chicken's menu pictures were missing (404). All nine are back.
- The enchanted book picture in Paiz Shop was a 12 MB GIF; it's now 45 KB.
  The movie favicon was a 1.5 MB PNG; it's now 4 KB.
- The LoL: The Movie poster now shows on Paiz Productions and behind the
  trailer player. The trailer box says "Trailer coming soon" instead of a
  note for developers; put the YouTube ID in `data-video-id` to switch it on.
- Every page has a description and a share card for Discord / WhatsApp / X
  (`assets/img/share/`). Admin and 404 pages are hidden from search engines.
- New `assets/css/paiz-common.css` on every page: keyboard focus outlines and
  "reduce motion" support.
- Order forms: every field is linked to its label, quantity buttons are named
  for screen readers.
- Last old `faizzzlol.github.io/thelol` links now go to the main hub.

### Group reorganised into three divisions
- Six companies in three divisions: Infrastructure & Transport (Paiz
  Construction, TL Railways), Consumer (Paiz Shop, Paiz Chicken), Media &
  Technology (Paiz Productions, pAIz as the new SUB-06).
- New `data/group.json` lists every company and division. New
  `assets/js/group-bar.js` builds the group link bar on each company page
  from that file (the static links stay as a fallback).
- Paiz Construction has its own home at `/paizcorp/paizconstruction/`, and
  the TLSRL brief moved there from `thelol/PaizCorp/tlsrl`.
- Homepage "Our Companies" grouped by division; ecosystem map, network
  status, timeline, footer and stats updated (pAIz v6.0, Firebase orders).
- One naming style: "Paiz™ Corp" for the parent only; "Paiz Shop",
  "Paiz Productions", "Paiz Construction" (no ™) everywhere; every page says
  "A Paiz™ Corp company". Wrong footer codes fixed (Paiz Chicken is SUB-05,
  Paiz Productions SUB-04).
- The "THE LOL" link on company pages now goes to the main hub instead of the
  old `faizzzlol.github.io/thelol/` site.
- pAIz explains the group structure and links the new Construction page.

### PaizShop on Firebase
- Products and orders moved to the gov Firebase project. Orders save
  automatically; no more pasting Discord messages into the admin panel.
- Stock updates live on the shop page. Confirming an order takes stock in a
  transaction and refuses if there isn't enough; cancel/revert puts it back.
- Customer data is private now: only shop admins can read orders. Customers
  check status by Order ID, and can track an order from another device.
- Admin sign-in uses gov admin accounts (role super-admin or paizshop-admin)
  instead of a GitHub token. Cancel reasons are shown to the customer, and
  orders whose total doesn't match current prices get a warning.
- Setup steps and Firestore rules: `docs/paizshop-firebase.md`,
  `docs/paizshop-firestore.rules`.
- Fixes: shop/admin text is escaped before display, pending → delivered now
  takes stock, one default server (Skyxion: Altaer), stale offline prices
  removed, Worker rejects over-stock orders.

### pAIz v6.0
- pAIz now knows FN Squad: what it is, the four leaders, website history,
  official links and socials, house rules, strikes and appeals, age and safety,
  FreakyNews (labels, tips, latest stories), FN Wrapped, squad updates,
  contact, privacy and the WhatsApp channel notice. Source: the official V2 site.
- FN SMP answers follow the current V2 process (Discord whitelist). The April
  2026 MineKeep details are still available but labelled as archive.
- The LoL answers updated: 7 departments, Ministry of Transport, Public Works,
  Kawaiisho rename, TL$ pegged to Skycoin, new legal document numbers,
  Landen Accord and Neverland Town agreement, The LoL Pack, PaizProductions
  slate, TL Railways' High-Speed Boat Link.
- Restored the 17 gallery photo sets that a May 2026 edit had emptied, so
  "show me …" works again.
- Better matching (whole words, accents, plurals, typos), "did you mean"
  suggestions, and new skills: calculator, TL$/SC/KC converter, Malaysia time
  and date, coin flip, dice, random pick, jokes.
- Paiz Shop and Paiz Chicken answers show live stock and prices.
- The chat page escapes typed text in search and photo replies.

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
