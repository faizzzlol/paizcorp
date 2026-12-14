# PaizShop on Firebase — setup and how it works

PaizShop now keeps its products and orders in the **same Firebase project as the
government portal** (`the-legend-of-legiona-the-lol`). Shop admins sign in with
their gov admin account. Nothing secret is stored in this repo: the Firebase
web config is public by design, and access is controlled by Firestore rules.

## How it works

| Thing | Where | Who can read | Who can write |
|---|---|---|---|
| Products | `paizshop_products/{id}` | everyone | shop admins |
| Orders (IGN, Discord, location…) | `paizshop_orders/ORD-XXXXXXXX` | shop admins only | customers can **create** a pending order; admins do the rest |
| Order status | `paizshop_order_status/ORD-XXXXXXXX` | anyone who knows the Order ID (no listing) | admins |

- **Shop page** shows products live. Stock changes appear without a reload.
  Checkout saves the order straight into Firebase, then (optionally) pings
  Discord through the `paiz-orders` Worker.
- **Order history** checks each order's status by ID. Customers can also type an
  Order ID and press Enter to track an order placed on another device.
- **Admin panel** shows new orders instantly. Confirm / Delivered / Cancel /
  Revert run in one Firestore transaction that also moves stock, and it refuses
  to confirm if there isn't enough stock. Cancel asks for a reason that the
  customer sees. Orders where the customer's total doesn't match current prices
  get a ⚠ warning.
- **Backup:** if Firebase can't be reached, the shop falls back to
  `paizshop/data/products.json`. Use *Admin → Download products.json* and commit
  it now and then so the backup stays current. pAIz and the Worker also read
  the live catalogue from Firebase first and this file second.
- **Shop admins** are gov admins (`admins/{uid}`) with role `super-admin` (or no
  role, same as gov) or the new role `paizshop-admin` for shop-only staff.

## One-time setup (Firebase console)

1. **Add the rules.** Firebase console → Firestore Database → **Rules**. Paste
   the whole block from [`paizshop-firestore.rules`](paizshop-firestore.rules)
   inside `match /databases/{database}/documents { … }`, next to gov's existing
   rules. Don't remove anything that's already there. Click **Publish**.
   The rules use their own `ps…` function names so they can't clash with gov's.
2. **Allow the shop's website.** Authentication → Settings → **Authorized
   domains** → add `faizzzlol.github.io`.
   If you ever restricted the API key (Google Cloud console → APIs & Services →
   Credentials → the Browser key), add `https://faizzzlol.github.io/*` to its
   website list too. If sign-in says *requests from this referer are blocked*,
   this is why.
3. **Give shop access.** Every existing gov super-admin already has it. For a
   shop-only helper: create their account under Authentication → Users, then
   in Firestore add `admins/{their uid}` with field `role` = `paizshop-admin`.
   (gov's `auth-guard.js` won't let that role into gov admin pages.)
4. **Move the catalogue.** Open `/paizcorp/paizshop/admin/`, sign in, and click
   **Import products.json**. It copies every product once; existing ones are
   left alone.
5. **Place a test order** on the shop, confirm it in admin, check that stock
   dropped, then cancel it and check that stock came back.

## Optional: Discord pings for new orders

Orders work without this. To also get a Discord message per order, deploy the
Worker in `workers/paiz-orders/` (see its README) and put its URL in
`ORDER_ENDPOINT` in `paizshop/index.html`. The Worker only accepts an Order ID
that looks real, re-prices the items from the live catalogue, and keeps the
webhook secret.

## Good to know

- Customers aren't signed in, so someone determined could script fake *pending*
  orders. The rules cap every field's size and only allow `pending`, so the
  worst case is junk you cancel or delete. If it ever happens, turn on Firebase
  **App Check** (reCAPTCHA) for the project.
- Old orders in `paizshop/data/transactions.json` (none at the time of the
  move) are no longer read. Add any you still need with *+ Add Order*.
- The old GitHub-token login is gone. The admin page deletes any saved token
  from your browser the first time it loads.

## Testing locally

```bash
npm i firebase-tools
npx firebase emulators:start --only firestore,auth   # with the rules above in firestore.rules
```

The PR that added this ran the shop, order history and admin pages against the
emulator in a headless browser (place order → live stock → confirm → cancel →
track by ID), plus a rules test (20 allowed/denied cases).
