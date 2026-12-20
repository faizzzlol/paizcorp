/**
 * paiz-orders — Cloudflare Worker that relays PaizShop / PaizChicken orders
 * to Discord without exposing the Discord webhook URLs in public page source.
 *
 * Why: any webhook URL written into a static page can be copied by anyone and
 * used to spam the channel or post fake orders. The URLs now live only in this
 * Worker as encrypted secrets.
 *
 * The Worker also:
 *  - re-checks every item and price against the live products/menu JSON, so a
 *    customer cannot edit prices or totals in their browser,
 *  - rejects items that are sold out or over the listed stock,
 *  - for PaizShop, reads the live catalogue from Firebase (products.json as backup)
 *    and accepts the ID of an order the shop already saved in Firebase,
 *  - limits field lengths and quantities,
 *  - blocks @everyone / @here / role pings,
 *  - only accepts requests from the Paiz sites (CORS),
 *  - applies a simple per-IP cooldown.
 *
 * Secrets (set with `npx wrangler secret put <NAME>`):
 *   PAIZSHOP_WEBHOOK      Discord webhook for PaizShop orders
 *   PAIZCHICKEN_WEBHOOK   Discord webhook for PaizChicken orders
 */

const SHOPS = {
  paizshop: {
    label: 'Paiz Shop',
    prefix: 'ORD-',
    title: '🛒 New Order — ',
    itemsLabel: '🛍 Items',
    color: 0xdc2626,
    catalogue: 'https://raw.githubusercontent.com/faizzzlol/paizcorp/main/paizshop/data/products.json',
    // Live catalogue in Firebase (public read). Used first; the JSON above is the backup.
    firestore: 'paizshop_products',
    // The shop saves orders to Firebase itself and only asks this Worker to ping Discord.
    orderIdPattern: /^ORD-[A-Z0-9]{8}$/,
    secret: 'PAIZSHOP_WEBHOOK',
  },
  paizchicken: {
    label: 'Paiz Chicken',
    prefix: 'PCK-',
    title: '🍗 New Order — ',
    itemsLabel: '🍗 Items',
    color: 0xcc2200,
    catalogue: 'https://raw.githubusercontent.com/faizzzlol/paizcorp/main/paizchicken/data/menu.json',
    secret: 'PAIZCHICKEN_WEBHOOK',
  },
};

const ALLOWED_ORIGINS = [
  'https://faizzzlol.github.io',
  'https://thelegendoflegiona.github.io',
];

const FIRESTORE = 'https://firestore.googleapis.com/v1/projects/the-legend-of-legiona-the-lol/databases/(default)/documents/';

/** Turn a Firestore REST value into plain JS. */
function fsValue(v) {
  if (!v || typeof v !== 'object') return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  return undefined;
}

async function loadCatalogue(shop) {
  if (shop.firestore) {
    try {
      const r = await fetch(FIRESTORE + shop.firestore + '?pageSize=300', { cf: { cacheTtl: 15 } });
      if (r.ok) {
        const data = await r.json();
        const list = (data.documents || []).map(d => {
          const o = { id: d.name.split('/').pop() };
          for (const [k, v] of Object.entries(d.fields || {})) o[k] = fsValue(v);
          return o;
        });
        if (list.length) return list;
      }
    } catch { /* fall through to the JSON backup */ }
  }
  const r = await fetch(shop.catalogue, { cf: { cacheTtl: 30 } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

const AVATAR = 'https://thelegendoflegiona.github.io/gov/assets/images/TheLoL.png';
const MAX_LINES = 30;
const MAX_QTY = 999;
const COOLDOWN_MS = 20_000;
const recent = new Map(); // ip -> last order time (per Worker instance, best effort)

function cors(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  });
}

/** Trim, cap length, and neutralise Discord mentions / markdown escapes. */
function clean(v, max) {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/@(everyone|here)/gi, '@​$1')
    .replace(/<@[!&]?\d+>/g, '[mention]')
    .trim()
    .slice(0, max);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'Forbidden' }, 403, origin);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const now = Date.now();
    if (now - (recent.get(ip) || 0) < COOLDOWN_MS) {
      return json({ error: 'Please wait a few seconds before placing another order.' }, 429, origin);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 8000) return json({ error: 'Order too large' }, 413, origin);
      body = JSON.parse(raw);
    } catch {
      return json({ error: 'Invalid JSON' }, 400, origin);
    }

    const shop = SHOPS[body.shop];
    if (!shop) return json({ error: 'Unknown shop' }, 400, origin);
    const webhook = env[shop.secret];
    if (!webhook) return json({ error: 'Shop is not configured' }, 503, origin);

    const ign = clean(body.ign, 32);
    const discord = clean(body.discord, 40);
    const delivery = clean(body.delivery, 40);
    const server = clean(body.server, 60) || 'Skyxion: Altaer';
    const location = clean(body.location, 120);
    const notes = clean(body.notes, 500);
    if (!ign || !discord || !delivery) return json({ error: 'Missing required fields' }, 400, origin);

    const items = Array.isArray(body.items) ? body.items.slice(0, MAX_LINES) : [];
    if (!items.length) return json({ error: 'Cart is empty' }, 400, origin);

    // Re-price everything from the official catalogue.
    // Order already saved in Firebase by the shop page? Then this call is only a Discord ping.
    const savedId = shop.orderIdPattern && typeof body.orderId === 'string' && shop.orderIdPattern.test(body.orderId)
      ? body.orderId : null;

    let catalogue;
    try {
      catalogue = await loadCatalogue(shop);
    } catch {
      return json({ error: 'Could not load catalogue, try again' }, 502, origin);
    }
    const byId = new Map(catalogue.filter(p => p.listed !== false).map(p => [p.id, p]));

    let total = 0;
    const lines = [];
    for (const it of items) {
      const p = byId.get(String(it.id));
      const qty = Math.floor(Number(it.qty));
      if (!p) return json({ error: `Item no longer available: ${clean(it.id, 40)}` }, 409, origin);
      if (!(qty >= 1 && qty <= MAX_QTY)) return json({ error: 'Invalid quantity' }, 400, origin);
      if (!savedId && typeof p.stock === 'number' && qty > p.stock) {
        return json({ error: p.stock > 0 ? `Only ${p.stock} ${clean(p.name, 60)} left` : `${clean(p.name, 60)} is sold out` }, 409, origin);
      }
      const sub = p.price * qty;
      total += sub;
      lines.push(`**${clean(p.name, 60)}** ×${qty} = ◆ ${sub}`);
    }

    const orderId = savedId || shop.prefix + now.toString(36).toUpperCase().slice(-6);
    const ts = new Date(now).toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' });

    const payload = {
      username: shop.label,
      avatar_url: AVATAR,
      allowed_mentions: { parse: [] },
      embeds: [{
        title: shop.title + orderId,
        color: shop.color,
        fields: [
          { name: '👤 IGN', value: '`' + ign.replace(/`/g, "'") + '`', inline: true },
          { name: '💬 Discord', value: discord, inline: true },
          { name: '📦 Delivery', value: delivery, inline: true },
          { name: '🌍 Server', value: server, inline: true },
          { name: '📍 Location', value: location || 'N/A', inline: true },
          { name: '💎 Total', value: `**◆ ${total} Diamond(s)**`, inline: true },
          { name: shop.itemsLabel, value: lines.join('\n').slice(0, 1024), inline: false },
          { name: '📝 Notes', value: notes || 'None', inline: false },
          { name: '⏰ Time (MY)', value: ts, inline: true },
        ],
        footer: { text: `${shop.label} · Paiz™ Corp · The Legend of Legiona` },
        timestamp: new Date(now).toISOString(),
      }],
    };

    const d = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!d.ok) return json({ error: 'Could not deliver order' }, 502, origin);

    recent.set(ip, now);
    return json({ ok: true, orderId, total, ts }, 200, origin);
  },
};
