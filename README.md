# Paiz® Corp

> **The national conglomerate of The Legend of Legiona.**  
> Seven companies. Four divisions. One vision.

[![Live Site](https://img.shields.io/badge/Live%20Site-faizzzlol.github.io%2Fpaizcorp-2a6647?style=flat-square)](https://faizzzlol.github.io/paizcorp/)
[![The LoL](https://img.shields.io/badge/The%20LoL-Nation%20Home-161410?style=flat-square)](https://thelegendoflegiona.github.io/main/)
[![Server](https://img.shields.io/badge/Server-Skyxion%3A%20Alta%C3%ABr-4a5540?style=flat-square)]()

---

## Overview

Paiz® Corp is the national conglomerate of **The Legend of Legiona (The LoL)**, a sovereign Minecraft nation on Skyxion: Altaër. Founded and chaired by **Faiz4224**, it runs **seven companies in four divisions**.

**Live site →** [faizzzlol.github.io/paizcorp](https://faizzzlol.github.io/paizcorp/)

---

## Group structure

The list of companies lives in [`data/group.json`](data/group.json). The group bar on every company page and pAIz read it, so a new or renamed company is one edit there.

| Division | Code | Company | What it does | Site |
|---|---|---|---|---|
| Infrastructure & Transport | SUB-02 | **Paiz Construction** | National construction contractor: TLSRL, TLCC Twin Towers, National Farm Complex, roads | [paizcorp/paizconstruction](https://faizzzlol.github.io/paizcorp/paizconstruction/) |
| Infrastructure & Transport | SUB-01 | **TL Railways** | National rail operator: TLSRL, Monorail, LRT/MRT, High-Speed Boat Link | [tlrailways](https://faizzzlol.github.io/paizcorp/tlrailways/) |
| Consumer: Retail & Food | SUB-03 | **Paiz Shop** | Minecraft item store priced in diamonds, Firebase orders and live stock | [paizcorp/paizshop](https://faizzzlol.github.io/paizcorp/paizshop/) |
| Consumer: Retail & Food | SUB-05 | **Paiz Chicken** | Food ordering with delivery and pickup across Skyxion | [paizcorp/paizchicken](https://faizzzlol.github.io/paizcorp/paizchicken/) |
| Media & Technology | SUB-04 | **Paiz Productions** | Film studio: The LoL: The Movie, LoL Chronicles, ISC: Classified | [paizcorp/paizproductions](https://faizzzlol.github.io/paizcorp/paizproductions/) |
| Media & Technology | SUB-06 | **pAIz** | The LoL's bilingual AI assistant (also used on the gov site) | [paizcorp/pAIz](https://faizzzlol.github.io/paizcorp/pAIz) |
| Defence & Advanced Technology | SUB-07 | **Paiz Industries** | High tech, military grade: redstone systems, national defence, mil-spec equipment, aerospace | [paizcorp/paizindustries](https://faizzzlol.github.io/paizcorp/paizindustries/) |

Naming: only the parent carries a mark (**Paiz® Corp**). Companies are written "Paiz" + space + name (Paiz Shop, not PaizShop) and every page says **"A Paiz® Corp company"**. FN Squad is an independent community and is not part of the group.

---

## Repository Structure

Every subsidiary folder follows the same pattern: **pages** at the top,
**`assets/`** for CSS and images, **`data/`** for JSON the site reads.

```
paizcorp/
├── index.html                  # Paiz® Corp homepage
├── 404.html                    # Not-found page (also redirects old URLs)
├── pAIz.html                   # SUB-06 pAIz assistant
├── README.md · SECURITY.md
│
├── data/group.json             # The list of companies and divisions (edit here first)
│
├── assets/                     # Shared by every page
│   ├── img/paizcorp-favicon.svg
│   └── js/
│       ├── group-bar.js        # Builds the group link bar from data/group.json
│       └── pAIz-engine.js      # pAIz engine (also loaded by the gov site, don't move)
│
├── paizconstruction/           # SUB-02 Paiz Construction
│   ├── index.html              # Company home: projects, PWD contract
│   └── tlsrl.html              # TLSRL project brief (moved from thelol/PaizCorp/tlsrl)
│
├── paizshop/                   # SUB-03 Paiz Shop
│   ├── index.html              # Storefront
│   ├── how-to-use.html
│   ├── order-history.html
│   ├── admin/index.html        # Manager panel
│   ├── assets/
│   │   ├── css/style.css       # Shared by how-to-use, order-history, admin
│   │   └── img/                # logo.svg, logo.png, items/*.png
│   └── data/
│       ├── products.json       # Catalogue (single source of truth, edited by admin)
│       └── transactions.json   # Sales ledger (edited by admin)
│
├── paizchicken/                # SUB-05 Paiz Chicken
│   ├── index.html · order-history.html
│   ├── assets/img/favicon.svg
│   └── data/menu.json · data/transactions.json
│
├── paizproductions/            # SUB-04 Paiz Productions
│   ├── index.html · thelolmovie.html
│   └── assets/img/             # favicon.svg, thelolmovie-logo.png, thelolmovie-banner.png
│
├── paizindustries/             # SUB-07 Paiz Industries
│   └── index.html
│
├── docs/
│   ├── MAINTENANCE.md          # URL rules, preview, how to edit
│   └── CHANGELOG.md
│
└── workers/paiz-orders/        # Cloudflare Worker that relays orders to Discord
```

All folder names are **lowercase**. GitHub Pages URLs are case-sensitive, so
always link `/paizcorp/paizshop/`, never `/PaizCorp/PaizShop/`.

---

## Paiz Shop — Setup

Paiz Shop runs on Firebase (the same project as the gov site). Setup, Firestore rules and testing are in [`docs/paizshop-firebase.md`](docs/paizshop-firebase.md). Paiz Chicken still sends orders through the Cloudflare Worker in [`workers/paiz-orders/`](workers/paiz-orders/README.md).

**Never paste a Discord webhook URL, token or password into a page.** Anything in page source is public.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Hosting | GitHub Pages (static) |
| Paiz Shop data | Firebase Auth + Firestore |
| Paiz Chicken orders | Cloudflare Worker → Discord webhook |
| Company list | `data/group.json` |
| Fonts | Google Fonts (Playfair Display, DM Mono, Outfit) |

---

## Links

| | |
|---|---|
| 🌐 Paiz® Corp | [faizzzlol.github.io/paizcorp](https://faizzzlol.github.io/paizcorp/) |
| 🛒 Paiz Shop | [faizzzlol.github.io/paizcorp/paizshop](https://faizzzlol.github.io/paizcorp/paizshop/) |
| 🎬 The LoL Movie | [faizzzlol.github.io/paizcorp/paizproductions/thelolmovie](https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie) |
| 🚂 TL Railways | [faizzzlol.github.io/paizcorp/tlrailways](https://faizzzlol.github.io/paizcorp/tlrailways/) |
| 🏗 Paiz Construction | [faizzzlol.github.io/paizcorp/paizconstruction](https://faizzzlol.github.io/paizcorp/paizconstruction/) |
| 🏛 The LoL | [thelegendoflegiona.github.io/main](https://thelegendoflegiona.github.io/main/) |
| 💬 Discord | [discord.gg/TB4T8qwN4R](https://discord.gg/TB4T8qwN4R) |
| ☕ Donate | [sociabuzz.com/faizgg/donate](https://sociabuzz.com/faizgg/donate) |

---

## About

Paiz® Corp is a fictional national conglomerate within **The Legend of Legiona**, a Minecraft nation on the Skyxion: Altaër server (earlier era: Skyxion: Ragnarok). All products, services, and infrastructure exist within the Minecraft world.

Founded and maintained by **Faiz4224**.

---

*© 2026 Paiz® Corp — The Legend of Legiona — Skyxion: Altaër*
