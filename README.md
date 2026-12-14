# Paiz® Corp

> **The national conglomerate of The Legend of Legiona.**  
> Railways. Construction. Retail. Film. Food.

[![Live Site](https://img.shields.io/badge/Live%20Site-faizzzlol.github.io%2Fpaizcorp-2a6647?style=flat-square)](https://faizzzlol.github.io/paizcorp/)
[![The LoL](https://img.shields.io/badge/The%20LoL-Nation%20Home-161410?style=flat-square)](https://thelegendoflegiona.github.io/main/)
[![Server](https://img.shields.io/badge/Server-Skyxion%3A%20Ragnarok-4a5540?style=flat-square)]()

---

## Overview

Paiz® Corp is a multi-division national conglomerate operating within **The Legend of Legiona (The LoL)** — a sovereign Minecraft nation on Skyxion: Altaër. Founded by **Faiz4224**, Paiz® Corp oversees five subsidiaries spanning every sector the nation needs: transport, logistic, industries, construction, retail, film production, and food.

**Live site →** [faizzzlol.github.io/paizcorp](https://faizzzlol.github.io/paizcorp/)

---

## Subsidiaries

### 01 · TL Railways — Transport
The national rail operator of The LoL. Runs 4 lines across Skyxion.

| Line | Type | Status |
|------|------|--------|
| TLSRL (The LoL–Spawn Railway Link) | Intercity Rail | ✅ Operational |
| Monorail | Elevated Rapid Transit | ✅ Operational |
| LRT / MRT | Metro Rail | ✅ Operational |
| HSB Link | High-Speed Boat | ✅ Operational |

**→** [thelegendoflegiona.github.io/tlrailways/](https://thelegendoflegiona.github.io/tlrailways/)

---

### 02 · Paiz™ Construction — Engineering & Build
The build arm of Paiz® Corp. Responsible for every major structure in The LoL — from the 4,800-block TLSRL track to the TLCC Twin Towers.

**→** [TLSRL Project Brief](https://faizzzlol.github.io/thelol/PaizCorp/tlsrl)

---

### 03 · Paiz Shop — Retail
The official Minecraft item store of The LoL. Buy items with Diamonds. Delivery and pickup available within Skyxion.

**Features:**
- Live product catalogue loaded from `paizshop/data/products.json`
- Slide-out cart with quantity controls
- Checkout modal (IGN, Discord, delivery type, location, notes)
- Orders relayed to Discord through a Cloudflare Worker (webhook kept secret, prices re-checked server-side)
- Admin panel with full CRUD, sign-in via GitHub token (write access required)
- Admin actions logged to a separate Discord webhook
- All data stored via GitHub API — no backend required

**→** [faizzzlol.github.io/paizcorp/paizshop/](https://faizzzlol.github.io/paizcorp/paizshop/)  
**Admin →** [faizzzlol.github.io/paizcorp/paizshop/admin/](https://faizzzlol.github.io/paizcorp/paizshop/admin/)

---

### 04 · PaizProductions — Film & Media
The cinematic arm of Paiz® Corp. Currently producing **The LoL: The Movie** — a political Minecraft epic documenting the rise, fracture, and reinvention of The Legend of Legiona.

> *"This is not a fantasy. This is a warning."*

**Key Figures:** Faiz4224 · Imii Kun · Dyno · UltraX2020  
**Phases:** Formation → Expansion → Ideological Collapse → Equality Restored

**→** [faizzzlol.github.io/paizcorp/paizproductions/thelolmovie](https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie)

---

### 05 · Paiz Chicken — Food & Hospitality
The LoL's virtual food and hospitality brand. Online ordering system for virtual fried chicken and Minecraft food items, with delivery fees calculated by distance within Skyxion.

**→** [faizzzlol.github.io/paizcorp/paizchicken/](https://faizzzlol.github.io/paizcorp/paizchicken/)

---

## Repository Structure

Every subsidiary folder follows the same pattern: **pages** at the top,
**`assets/`** for CSS and images, **`data/`** for JSON the site reads.

```
paizcorp/
├── index.html                  # Paiz® Corp homepage
├── 404.html                    # Not-found page (also redirects old URLs)
├── pAIz.html                   # pAIz assistant
├── README.md · SECURITY.md
│
├── assets/                     # Shared by every page
│   ├── img/paizcorp-favicon.svg
│   └── js/pAIz-engine.js       # pAIz engine (also loaded by the gov site, don't move)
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
├── paizproductions/            # SUB-04 PaizProductions
│   ├── index.html · thelolmovie.html
│   └── assets/img/             # favicon.svg, thelolmovie-logo.png, thelolmovie-banner.png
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

## PaizShop — Setup Guide

The site is static (GitHub Pages). The only server piece is a tiny free
Cloudflare Worker that keeps the Discord webhook secret.

**1. Order relay (Discord)**
- Follow [`workers/paiz-orders/README.md`](workers/paiz-orders/README.md) to deploy the Worker and store the webhook(s) as secrets.
- Put the Worker URL into `ORDER_ENDPOINT` in `paizshop/index.html` and `paizchicken/index.html`.
- **Never paste a Discord webhook URL into a page.** Anything in page source is public.

**2. Admin Panel**
- Navigate to `/paizcorp/paizshop/admin/`
- Sign in with a **fine-grained GitHub token** (Contents: Read & Write on this repo). There is no password: GitHub checks the token, so only people with write access can get in. *Log out* removes the token from the browser.
- Optional: in the **Config** panel, set the admin-log Discord webhook (stored only in your browser).

**3. paizshop/data/products.json**  
All product data lives in `paizshop/data/products.json`. The admin panel reads and writes this file directly via the GitHub API. Each product has:

```json
{
  "id": "shulker_box",
  "name": "Shulker Box",
  "price": 4,
  "unit": "Diamond",
  "stock": 0,
  "image": "assets/img/items/shulker_box.png",
  "category": "Storage",
  "listed": true,
  "description": "Store and carry items in bulk."
}
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Hosting | GitHub Pages (static) |
| Data persistence | GitHub Contents API (`data/*.json`) |
| Order notifications | Cloudflare Worker → Discord webhook |
| Fonts | Google Fonts (Playfair Display, DM Mono, Outfit) |
| Backend | One Cloudflare Worker (`workers/paiz-orders`) |

---

## Links

| | |
|---|---|
| 🌐 Paiz® Corp | [faizzzlol.github.io/paizcorp](https://faizzzlol.github.io/paizcorp/) |
| 🛒 Paiz Shop | [faizzzlol.github.io/paizcorp/paizshop](https://faizzzlol.github.io/paizcorp/paizshop/) |
| 🎬 The LoL Movie | [faizzzlol.github.io/paizcorp/paizproductions/thelolmovie](https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie) |
| 🚂 TL Railways | [thelegendoflegiona.github.io/tlrailways](https://thelegendoflegiona.github.io/tlrailways/) |
| 🏛 The LoL | [faizzzlol.github.io/thelol](https://faizzzlol.github.io/thelol/) |
| 💬 Discord | [discord.gg/TB4T8qwN4R](https://discord.gg/TB4T8qwN4R) |
| ☕ Donate | [sociabuzz.com/faizgg/donate](https://sociabuzz.com/faizgg/donate) |

---

## About

Paiz® Corp is a fictional national conglomerate within **The Legend of Legiona**, a Minecraft nation on the Skyxion: Ragnarok server. All products, services, and infrastructure exist within the Minecraft world.

Founded and maintained by **Faiz4224**.

---

*© 2026 Paiz® Corp — The Legend of Legiona — Skyxion: Ragnarok*
