# paiz-orders (Cloudflare Worker)

Relays PaizShop and PaizChicken orders to Discord so the webhook URLs never
appear in public page source.

PaizShop saves its orders in Firebase itself (see `docs/paizshop-firebase.md`);
for PaizShop this Worker is only the optional Discord ping, and it reads the
live catalogue from Firebase. PaizChicken still uses it for the whole order. It also re-prices every order from the live
`paizshop/data/products.json` / `paizchicken/data/menu.json`, so prices can't be edited in the
browser.

Free Cloudflare plan is enough (100k requests/day).

## One-time setup

1. **Regenerate the old PaizShop webhook first.** The old URL is in this
   repo's git history, so treat it as public. In Discord: *Channel settings →
   Integrations → Webhooks →* delete the old one, create a new one, copy URL.
2. Install Node.js, then from this folder:

   ```bash
   npx wrangler login
   npx wrangler deploy
   npx wrangler secret put PAIZSHOP_WEBHOOK      # paste the NEW webhook URL
   npx wrangler secret put PAIZCHICKEN_WEBHOOK   # optional, for PaizChicken
   ```

   (Or in the Cloudflare dashboard: *Workers & Pages → Create → Worker*, paste
   `worker.js`, then *Settings → Variables and Secrets* → add the two secrets
   as type **Secret**.)
3. Copy the Worker URL (e.g. `https://paiz-orders.<you>.workers.dev`) and put
   it in `ORDER_ENDPOINT` in:
   - `paizshop/index.html`
   - `paizchicken/index.html`

## Test

```bash
curl -X POST https://paiz-orders.<you>.workers.dev \
  -H 'Origin: https://faizzzlol.github.io' -H 'Content-Type: application/json' \
  -d '{"shop":"paizshop","ign":"Test","discord":"test","delivery":"Pickup","items":[{"id":"iron_ingot","qty":1}]}'
```

You should get `{"ok":true,...}` and an order in Discord.
