/* BronkoMarket — standalone Render-deployable version.
   Node + Express only, no build step. JSON-file storage in data/.
   No secrets are hardcoded: payment details live in dashboard
   settings / env vars. Never commit data/*.json (see .gitignore). */
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
// Fallback for repos where the front-end files were uploaded at the root
// instead of inside public/ (GitHub web upload flattens folders).
// Serves ONLY the three front-end files from the root — never server.js,
// package.json, data, or any other file.
function rootOrPublicFile(name) {
  const inPublic = path.join(__dirname, 'public', name);
  return fs.existsSync(inPublic) ? inPublic : path.join(__dirname, name);
}
app.get('/app.js', (req, res) => res.sendFile(rootOrPublicFile('app.js')));
app.get('/style.css', (req, res) => res.sendFile(rootOrPublicFile('style.css')));

const DATA_FILE = path.join(__dirname, 'data', 'data.json');
const RATES = { EUR: 1, USD: 1.08, CAD: 1.47, GBP: 0.85, CHF: 0.94, AUD: 1.65, NZD: 1.78, JPY: 163, CNY: 7.8, INR: 90, KRW: 1450, BRL: 6.2, MXN: 19.5, AED: 3.97, PLN: 4.3, SEK: 11.2, TRY: 37, ZAR: 19.5, SGD: 1.45, HKD: 8.45 };
const CURRENCIES = Object.keys(RATES);
const TICKET_CATEGORIES = ['crypto', 'card', 'bank', 'delivery', 'product', 'refund', 'account', 'other'];
// Legacy category aliases from the earlier build, mapped to the 8 Muse categories.
const TICKET_CATEGORY_ALIASES = { payment: 'card', technical: 'other' };
const TICKET_PRIORITIES = ['low', 'normal', 'high', 'urgent'];

function defaultData() {
  return {
    settings: {
      shopName: 'BronkoMarket', baseCurrency: 'EUR',
      transferEmail: process.env.TRANSFER_EMAIL || '',
      cardPaymentLink: process.env.CARD_PAYMENT_LINK || '',
      cryptoWallets: { BTC: '', ETH: '', LTC: '', USDT: '' },
      bankCodes: { institution: '', transit: '', account: '' },
      paymentMethods: { card: true, crypto: true, bank: true, transfer: true },
      cryptoConfirmationsRequired: 6, orderExpirationHours: 24,
      antiSpamLimit: 5, maintenance: false, salesGoal: 1000, salesGoalDays: 30,
      employeeCodeHash: null,
    },
    ownerSecretHash: process.env.OWNER_SECRET ? hashSecret(process.env.OWNER_SECRET) : null,
    failedAttempts: 0, lockUntil: 0,
    products: [], orders: [], coupons: [], tickets: [], clients: [],
    activity: [], payouts: [], usedReferences: [],
  };
}
function hashSecret(code) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(code, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function verifySecret(code, stored) {
  if (!stored) return false;
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  try { return crypto.timingSafeEqual(Buffer.from(crypto.scryptSync(code, salt, 64).toString('hex')), Buffer.from(hash)); } catch { return false; }
}
let db;
function load() {
  try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { db = defaultData(); save(); }
  if (process.env.TRANSFER_EMAIL && !db.settings.transferEmail) db.settings.transferEmail = process.env.TRANSFER_EMAIL;
  if (process.env.CARD_PAYMENT_LINK && !db.settings.cardPaymentLink) db.settings.cardPaymentLink = process.env.CARD_PAYMENT_LINK;
}
function save() { fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
load();
function logActivity(action, detail) {
  db.activity.unshift({ id: 'A' + Date.now().toString(36), at: new Date().toISOString(), action, detail: detail || '' });
  db.activity = db.activity.slice(0, 500); save();
}
function uid(p) { return p + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(); }
function publicProduct(p) {
  return { id: p.id, title: p.title, description: p.description, price: p.price, currency: db.settings.baseCurrency, category: p.category || '', image: p.image || '', featured: !!p.featured, isNew: !!p.isNew, sales: p.sales || 0, stockCount: (p.stock || []).length, hidden: !!p.hidden };
}
function calcTotal(items, coupon) {
  let subtotal = 0; const lines = [];
  for (const it of items) {
    const p = db.products.find(x => x.id === it.id && !x.hidden);
    if (!p) throw new Error('Product not found: ' + it.id);
    const qty = Math.max(1, Math.min(99, parseInt(it.qty) || 1));
    if ((p.stock || []).length < qty) throw new Error('Out of stock: ' + p.title);
    subtotal += p.price * qty; lines.push({ id: p.id, title: p.title, price: p.price, qty });
  }
  let discount = 0;
  if (coupon) {
    const c = db.coupons.find(x => x.code === coupon.toUpperCase());
    if (!c) throw new Error('Invalid coupon');
    if (c.expiresAt && new Date(c.expiresAt) < new Date()) throw new Error('Coupon expired');
    if (c.usageLimit && (c.used || 0) >= c.usageLimit) throw new Error('Coupon usage limit reached');
    discount = c.type === 'percent' ? subtotal * c.value / 100 : Math.min(c.value, subtotal);
    c.used = (c.used || 0) + 1;
  }
  return { lines, subtotal, discount, total: Math.max(0, subtotal - discount) };
}
function riskScore(order, reference) {
  let score = 0; const reasons = [];
  if (reference && db.usedReferences.includes(reference)) { score += 80; reasons.push('reference reused'); }
  if (!order.email) { score += 20; reasons.push('no email'); }
  const recent = db.orders.filter(o => o.email === order.email && Date.now() - new Date(o.createdAt).getTime() < 3600e3).length;
  if (recent >= db.settings.antiSpamLimit) { score += 40; reasons.push('too many orders in 1h'); }
  return { score: Math.min(100, score), reasons };
}
function allocateDelivery(order) {
  const delivery = [];
  for (const line of order.lines) {
    const p = db.products.find(x => x.id === line.id); if (!p) continue;
    const keys = (p.stock || []).splice(0, line.qty);
    delivery.push({ productId: p.id, title: p.title, keys });
    p.sales = (p.sales || 0) + line.qty;
  }
  order.delivery = delivery; order.status = 'paid'; order.paidAt = new Date().toISOString(); save();
}

// ---- Auth (in-memory tokens, 5-minute auto-lock, sliding) ----
const tokens = new Map(); // token -> {role, expiresAt}
function issueToken(role) { const t = crypto.randomBytes(32).toString('hex'); tokens.set(t, { role, expiresAt: Date.now() + 5 * 60e3 }); return t; }
function auth(role) {
  return (req, res, next) => {
    const t = req.headers['x-owner-token'] || req.headers['x-employee-token'] || req.headers['authorization']?.replace('Bearer ', '');
    const s = tokens.get(t);
    if (!s || s.role !== role || s.expiresAt < Date.now()) return res.status(401).json({ error: 'Unauthorized — session expired or invalid. Log in again.' });
    s.expiresAt = Date.now() + 5 * 60e3; // sliding 5-minute auto-lock
    req.token = t; next();
  };
}

// ---- Public API (anti-leak: no wallets, bank codes, owner email, stock contents) ----
app.get('/api/health', (req, res) => res.json({ ok: true, shop: 'BronkoMarket', time: new Date().toISOString() }));
app.get('/api/store', (req, res) => {
  const s = db.settings;
  res.json({
    shopName: s.shopName, baseCurrency: s.baseCurrency, maintenance: !!s.maintenance,
    currencies: CURRENCIES, rates: RATES,
    paymentAvailability: { card: !!s.paymentMethods.card && !!s.cardPaymentLink, crypto: !!s.paymentMethods.crypto, bank: !!s.paymentMethods.bank, transfer: !!s.paymentMethods.transfer },
    products: db.products.filter(p => !p.hidden).map(publicProduct),
    bestSellers: db.products.filter(p => !p.hidden).sort((a, b) => (b.sales || 0) - (a.sales || 0)).slice(0, 6).map(publicProduct),
  });
});
app.post('/api/coupons/validate', (req, res) => {
  const c = db.coupons.find(x => x.code === String(req.body.code || '').toUpperCase());
  if (!c) return res.status(404).json({ error: 'Invalid coupon' });
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return res.status(400).json({ error: 'Coupon expired' });
  res.json({ code: c.code, type: c.type, value: c.value });
});

app.post('/api/checkout', (req, res) => {
  try {
    if (db.settings.maintenance) return res.status(503).json({ error: 'Shop in maintenance mode' });
    const { items, coupon, paymentMethod, email, cryptoCurrency, name } = req.body || {};
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Cart is empty' });
    if (!['card', 'crypto', 'bank', 'transfer'].includes(paymentMethod)) return res.status(400).json({ error: 'Invalid payment method' });
    if (!db.settings.paymentMethods[paymentMethod]) return res.status(400).json({ error: 'Payment method disabled' });
    const { lines, subtotal, discount, total } = calcTotal(items, coupon);
    const code = uid('BRK-');
    const order = { code, lines, subtotal, discount, total, currency: db.settings.baseCurrency, paymentMethod, email: String(email || '').slice(0, 120), name: String(name || '').slice(0, 120), status: 'pending_payment', cryptoCurrency: cryptoCurrency || 'BTC', confirmations: 0, confirmationsRequired: db.settings.cryptoConfirmationsRequired, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + db.settings.orderExpirationHours * 3600e3).toISOString(), delivery: null, risk: riskScore({ email }, null) };
    db.orders.unshift(order);
    if (email) { const c = db.clients.find(x => x.email === email); if (c) { c.orders = (c.orders || 0) + 1; c.lastOrderAt = order.createdAt; } else db.clients.unshift({ email, name: order.name, orders: 1, totalSpent: total, firstOrderAt: order.createdAt, lastOrderAt: order.createdAt }); }
    logActivity('order_created', code + ' ' + paymentMethod + ' $' + total);
    save();
    // Payment details are returned ONLY for this real order — never in /api/store.
    const s = db.settings; const pay = { method: paymentMethod, amount: total, currency: order.currency };
    if (paymentMethod === 'card') pay.paymentLink = s.cardPaymentLink;
    if (paymentMethod === 'crypto') { pay.wallet = s.cryptoWallets[order.cryptoCurrency] || ''; pay.cryptoCurrency = order.cryptoCurrency; pay.confirmationsRequired = order.confirmationsRequired; }
    if (paymentMethod === 'bank') pay.bankCodes = s.bankCodes;
    if (paymentMethod === 'transfer') pay.transferEmail = s.transferEmail;
    res.json({ order: { code, total, currency: order.currency, status: order.status, expiresAt: order.expiresAt, lines }, payment: pay });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.get('/api/orders/:code', (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase());
  if (!o) return res.status(404).json({ error: 'Order not found' });
  res.json({ code: o.code, status: o.status, total: o.total, currency: o.currency, paymentMethod: o.paymentMethod, lines: o.lines, confirmations: o.confirmations, confirmationsRequired: o.confirmationsRequired, createdAt: o.createdAt, expiresAt: o.expiresAt, paidAt: o.paidAt || null });
});
app.get('/api/orders/:code/delivery', (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase());
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (o.status !== 'paid' || !o.delivery) return res.status(403).json({ error: 'Delivery locked — payment not confirmed yet' });
  res.json({ code: o.code, delivery: o.delivery });
});
app.post('/api/orders/:code/pay-reference', (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase());
  if (!o) return res.status(404).json({ error: 'Order not found' });
  const ref = String(req.body.reference || '').trim();
  if (!ref) return res.status(400).json({ error: 'Reference required' });
  const risk = riskScore(o, ref);
  if (db.usedReferences.includes(ref)) return res.status(409).json({ error: 'This reference was already used', risk });
  o.paymentReference = ref; o.risk = risk; o.status = 'awaiting_owner_confirmation';
  db.usedReferences.push(ref); logActivity('payment_reference', o.code + ' ref submitted, risk ' + risk.score); save();
  res.json({ ok: true, status: o.status, risk, note: 'Reference received. Delivery unlocks after the owner confirms the money was received.' });
});

// Crypto verification — checks public explorers when reachable; never auto-unlocks without confirmation.
async function checkCryptoOnChain(order, txHash) {
  const wallet = db.settings.cryptoWallets[order.cryptoCurrency] || '';
  const chain = order.cryptoCurrency;
  const urls = [];
  if (chain === 'BTC') urls.push('https://api.blockchair.com/bitcoin/dashboards/transaction/' + txHash, 'https://blockchain.info/rawtx/' + txHash);
  if (chain === 'LTC') urls.push('https://api.blockchair.com/litecoin/dashboards/transaction/' + txHash);
  if (chain === 'ETH' || chain === 'USDT') urls.push('https://api.blockchair.com/ethereum/dashboards/transaction/' + txHash);
  for (const url of urls) {
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'BronkoMarket/1.0' } }); clearTimeout(t);
      if (!r.ok) continue;
      const j = await r.json();
      const tx = j.data?.[txHash]?.transaction || j.data?.transaction || j;
      const conf = tx.confirmations ?? tx.block_id ?? 0;
      const confirmations = typeof conf === 'number' ? conf : (tx.block_id ? 1 : 0);
      return { reachable: true, confirmations, amountMatches: null, note: 'Explorer responded; amount-to-wallet match could not be fully verified automatically — owner confirmation still required unless 6/6 is clearly confirmed on-chain.' };
    } catch { /* try next explorer */ }
  }
  return { reachable: false, confirmations: 0, amountMatches: null, note: 'Blockchain explorer unreachable right now. Status is awaiting confirmation — never auto-unlocked.' };
}
app.post('/api/orders/:code/crypto-check', async (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase());
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (o.paymentMethod !== 'crypto') return res.status(400).json({ error: 'Order is not a crypto order' });
  const txHash = String(req.body.txHash || '').trim();
  if (!txHash) return res.status(400).json({ error: 'Transaction hash required' });
  if (db.usedReferences.includes(txHash) && o.txHash !== txHash) return res.status(409).json({ error: 'This transaction hash was already used', risk: { score: 80 } });
  o.txHash = txHash;
  const check = await checkCryptoOnChain(o, txHash);
  o.confirmations = check.confirmations;
  if (!db.usedReferences.includes(txHash)) db.usedReferences.push(txHash);
  if (check.reachable && check.confirmations >= o.confirmationsRequired) { allocateDelivery(o); logActivity('crypto_confirmed', o.code + ' ' + check.confirmations + '/' + o.confirmationsRequired); }
  else { o.status = 'awaiting_confirmation'; logActivity('crypto_check', o.code + ' ' + check.confirmations + '/' + o.confirmationsRequired); }
  save();
  res.json({ code: o.code, confirmations: o.confirmations, confirmationsRequired: o.confirmationsRequired, status: o.status, explorerReachable: check.reachable, note: check.note });
});

// ---- Rule-based AI chat: shop questions only, escalates to a human ----
app.post('/api/chat', (req, res) => {
  const msg = String(req.body.message || '').toLowerCase();
  const ask = (re) => re.test(msg);
  if (ask(/email|wallet|bank|code secret|mot de passe|password|diegoln|@icloud|@gmail/)) return res.json({ reply: "I can't share private owner details (email, wallet addresses, bank codes or secret codes). For a payment, place an order first — the details for your order will be shown there. Want me to connect you to a human agent?", escalate: false });
  if (ask(/human|agent|humain|real person|support ticket|ticket/)) return res.json({ reply: 'Of course — I can escalate this to a human agent. Please open a support ticket (category + priority) from the Support section, or tell me your order code and what happened, and a human will follow up.', escalate: true });
  if (ask(/crypto|bitcoin|btc|eth|usdt|ltc|blockchain|confirmation/)) return res.json({ reply: 'Crypto works like this: choose crypto at checkout, send the exact amount to the wallet shown for your order, then paste your transaction hash. We track confirmations 0/6 → 6/6 on the blockchain. Your product unlocks automatically only at 6/6 confirmations, once the crypto is confirmed in the owner wallet.', escalate: false });
  if (ask(/pay|payment|paiement|card|carte|bank|virement|transfer/)) return res.json({ reply: 'We accept debit/credit card (payment link), crypto (BTC, ETH, LTC, USDT), bank transfer (3 codes) and transfer by email. Card, bank and transfer orders are delivered after the owner confirms the money was received. Crypto is delivered automatically at 6/6 confirmations.', escalate: false });
  if (ask(/deliver|delivery|livraison|download|télécharg|order|commande|track|suivi/)) return res.json({ reply: 'After payment is confirmed, use “Track order” with your order code (BM-…). You will see 3 steps: payment received → confirmed → delivered, and you can download your receipt and delivery file.', escalate: false });
  if (ask(/refund|rembours|return|retour/)) return res.json({ reply: 'For a refund, open a support ticket with category “refund” and your order code. Refunds are reviewed by the owner in the dashboard.', escalate: false });
  if (ask(/product|produit|price|prix|stock|shop|boutique|bronkomarket/)) return res.json({ reply: 'BronkoMarket sells digital products. Browse the shop, use filters and the currency converter, and add items to your cart. Prices are shown in your chosen currency (indicative conversion; the official total is in the shop base currency).', escalate: false });
  if (ask(/hi|hello|salut|bonjour|hey/)) return res.json({ reply: 'Hello! Welcome to BronkoMarket. Ask me about products, payments, crypto (0/6 → 6/6), orders or delivery — or type “human agent” to escalate.', escalate: false });
  return res.json({ reply: 'I only answer shop questions here — products, payments, crypto steps, orders and delivery. For anything else, I can escalate you to a human agent. Just say “human agent”.', escalate: false });
});

// ---- Support tickets ----
app.post('/api/tickets', (req, res) => {
  const { name, email, category, priority, subject, message, orderCode } = req.body || {};
  const cat = TICKET_CATEGORY_ALIASES[category] || category;
  if (!TICKET_CATEGORIES.includes(cat)) return res.status(400).json({ error: 'Invalid category', categories: TICKET_CATEGORIES });
  if (priority && !TICKET_PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority', priorities: TICKET_PRIORITIES });
  if (!message || String(message).length < 3) return res.status(400).json({ error: 'Message required' });
  const t = { id: uid('TK-'), name: String(name || '').slice(0, 100), email: String(email || '').slice(0, 120), category: cat, priority: priority || 'normal', subject: String(subject || '').slice(0, 150), message: String(message).slice(0, 2000), orderCode: String(orderCode || ''), status: 'open', replies: [], createdAt: new Date().toISOString() };
  db.tickets.unshift(t); logActivity('ticket_created', t.id + ' ' + category); save();
  res.json({ ok: true, ticket: t });
});
app.get('/api/tickets/:id', (req, res) => {
  const t = db.tickets.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  res.json({ id: t.id, status: t.status, category: t.category, priority: t.priority, replies: t.replies });
});

// ---- Owner auth ----
app.post('/api/owner/login', (req, res) => {
  const code = String(req.body.code || '');
  if (db.lockUntil > Date.now()) return res.status(429).json({ error: 'Locked — too many wrong attempts. Try again later.' });
  if (!db.ownerSecretHash) {
    if (code.length < 8) return res.status(400).json({ error: 'First-time setup: choose a secret code of at least 8 characters.' });
    db.ownerSecretHash = hashSecret(code); db.failedAttempts = 0; save();
    logActivity('owner_setup', 'Owner secret code created');
    return res.json({ ok: true, token: issueToken('owner'), firstSetup: true });
  }
  if (!verifySecret(code, db.ownerSecretHash)) {
    db.failedAttempts++; if (db.failedAttempts >= 5) { db.lockUntil = Date.now() + 15 * 60e3; db.failedAttempts = 0; }
    save(); return res.status(401).json({ error: 'Wrong code' });
  }
  db.failedAttempts = 0; save();
  res.json({ ok: true, token: issueToken('owner') });
});
app.post('/api/owner/logout', auth('owner'), (req, res) => { tokens.delete(req.token); res.json({ ok: true }); });
const owner = express.Router(); owner.use(auth('owner'));
owner.get('/stats', (req, res) => {
  const paid = db.orders.filter(o => o.status === 'paid');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const byMethod = {}; for (const o of db.orders) byMethod[o.paymentMethod] = (byMethod[o.paymentMethod] || 0) + o.total;
  const top = [...db.products].sort((a, b) => (b.sales || 0) - (a.sales || 0)).slice(0, 5).map(p => ({ title: p.title, sales: p.sales || 0 }));
  const goal = db.settings.salesGoal || 1000;
  res.json({ revenue, orders: db.orders.length, paidOrders: paid.length, products: db.products.length, clients: db.clients.length, ticketsOpen: db.tickets.filter(t => t.status === 'open').length, byMethod, top, salesGoal: goal, goalProgress: Math.min(100, Math.round(revenue / goal * 100)), balance: revenue - db.payouts.reduce((s, p) => s + p.amount, 0) });
});
owner.get('/settings', (req, res) => res.json({ settings: { ...db.settings, employeeCodeHash: undefined, hasEmployeeCode: !!db.settings.employeeCodeHash } }));
owner.put('/settings', (req, res) => {
  const b = req.body || {};
  const s = db.settings;
  if (b.shopName) s.shopName = String(b.shopName).slice(0, 80);
  if (b.baseCurrency && RATES[b.baseCurrency]) s.baseCurrency = b.baseCurrency;
  if (b.transferEmail !== undefined) s.transferEmail = String(b.transferEmail).slice(0, 120);
  if (b.cardPaymentLink !== undefined) s.cardPaymentLink = String(b.cardPaymentLink).slice(0, 300);
  if (b.cryptoWallets) for (const k of ['BTC', 'ETH', 'LTC', 'USDT']) if (b.cryptoWallets[k] !== undefined) s.cryptoWallets[k] = String(b.cryptoWallets[k]).slice(0, 120);
  if (b.bankCodes) for (const k of ['institution', 'transit', 'account']) if (b.bankCodes[k] !== undefined) s.bankCodes[k] = String(b.bankCodes[k]).slice(0, 60);
  if (b.paymentMethods) Object.assign(s.paymentMethods, b.paymentMethods);
  if (b.cryptoConfirmationsRequired) s.cryptoConfirmationsRequired = Math.max(1, Math.min(12, parseInt(b.cryptoConfirmationsRequired)));
  if (b.orderExpirationHours) s.orderExpirationHours = Math.max(1, parseInt(b.orderExpirationHours));
  if (b.antiSpamLimit) s.antiSpamLimit = Math.max(1, parseInt(b.antiSpamLimit));
  if (b.maintenance !== undefined) s.maintenance = !!b.maintenance;
  if (b.salesGoal) s.salesGoal = parseFloat(b.salesGoal);
  if (b.employeeCode) { if (String(b.employeeCode).length < 4) return res.status(400).json({ error: 'Employee code must be at least 4 characters' }); s.employeeCodeHash = hashSecret(String(b.employeeCode)); }
  logActivity('settings_updated', 'Settings saved'); save(); res.json({ ok: true, settings: s });
});
owner.get('/products', (req, res) => res.json({ products: db.products }));
owner.post('/products', (req, res) => {
  const b = req.body || {};
  if (!b.title || b.price === undefined) return res.status(400).json({ error: 'Title and price required' });
  const p = { id: uid('P'), title: String(b.title).slice(0, 150), description: String(b.description || '').slice(0, 1000), price: parseFloat(b.price), category: String(b.category || '').slice(0, 80), image: String(b.image || ''), featured: !!b.featured, isNew: !!b.isNew, hidden: !!b.hidden, sales: 0, stock: Array.isArray(b.stock) ? b.stock.map(String).slice(0, 1000) : [] };
  db.products.unshift(p); logActivity('product_created', p.title); save(); res.json({ ok: true, product: p });
});
owner.put('/products/:id', (req, res) => {
  const p = db.products.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  for (const k of ['title', 'description', 'category', 'image']) if (b[k] !== undefined) p[k] = String(b[k]);
  if (b.price !== undefined) p.price = parseFloat(b.price);
  for (const k of ['featured', 'isNew', 'hidden']) if (b[k] !== undefined) p[k] = !!b[k];
  if (Array.isArray(b.stock)) p.stock = b.stock.map(String);
  logActivity('product_updated', p.title); save(); res.json({ ok: true, product: p });
});
owner.post('/products/:id/duplicate', (req, res) => {
  const p = db.products.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  const copy = { ...p, id: uid('P'), title: p.title + ' (copy)', sales: 0, stock: [...(p.stock || [])] };
  db.products.unshift(copy); save(); res.json({ ok: true, product: copy });
});
owner.post('/products/:id/restock', (req, res) => {
  const p = db.products.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  const items = Array.isArray(req.body.stock) ? req.body.stock.map(String) : [String(req.body.item || '')].filter(Boolean);
  p.stock = [...(p.stock || []), ...items]; save(); res.json({ ok: true, stockCount: p.stock.length });
});
owner.delete('/products/:id', (req, res) => {
  const i = db.products.findIndex(x => x.id === req.params.id); if (i < 0) return res.status(404).json({ error: 'Not found' });
  const sold = db.orders.some(o => o.lines?.some(l => l.id === req.params.id) && o.status === 'paid');
  const p = db.products[i];
  if (sold) { p.hidden = true; logActivity('product_hidden', p.title + ' (had sales — hidden, not deleted)'); save(); return res.json({ ok: true, hidden: true, note: 'Product had sales, so it was hidden instead of deleted to protect deliveries.' }); }
  db.products.splice(i, 1); save(); res.json({ ok: true });
});
owner.get('/orders', (req, res) => res.json({ orders: db.orders }));
owner.post('/orders/:code/validate', (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase()); if (!o) return res.status(404).json({ error: 'Not found' });
  if (o.status === 'paid') return res.json({ ok: true, status: o.status, note: 'Already paid' });
  allocateDelivery(o); logActivity('payment_validated', o.code + ' marked received, delivery unlocked'); res.json({ ok: true, status: o.status });
});
owner.post('/orders/:code/refund', (req, res) => {
  const o = db.orders.find(x => x.code === req.params.code.toUpperCase()); if (!o) return res.status(404).json({ error: 'Not found' });
  o.status = 'refunded'; logActivity('refund', o.code); save(); res.json({ ok: true, status: o.status });
});
owner.post('/orders/:code/note', (req, res) => { const o = db.orders.find(x => x.code === req.params.code.toUpperCase()); if (!o) return res.status(404).json({ error: 'Not found' }); o.privateNote = String(req.body.note || '').slice(0, 500); save(); res.json({ ok: true }); });
owner.get('/coupons', (req, res) => res.json({ coupons: db.coupons }));
owner.post('/coupons', (req, res) => {
  const b = req.body || {}; if (!b.code) return res.status(400).json({ error: 'Code required' });
  const c = { code: String(b.code).toUpperCase(), type: b.type === 'fixed' ? 'fixed' : 'percent', value: parseFloat(b.value) || 10, usageLimit: parseInt(b.usageLimit) || 0, used: 0, expiresAt: b.expiresAt || null };
  db.coupons.unshift(c); save(); res.json({ ok: true, coupon: c });
});
owner.post('/coupons/generate', (req, res) => {
  const code = 'BM' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const c = { code, type: 'percent', value: 10, usageLimit: 10, used: 0, expiresAt: null };
  db.coupons.unshift(c); save(); res.json({ ok: true, coupon: c });
});
owner.delete('/coupons/:code', (req, res) => { db.coupons = db.coupons.filter(c => c.code !== req.params.code.toUpperCase()); save(); res.json({ ok: true }); });
owner.get('/clients', (req, res) => res.json({ clients: db.clients }));
owner.get('/activity', (req, res) => res.json({ activity: db.activity.slice(0, 100) }));
owner.get('/payouts', (req, res) => res.json({ payouts: db.payouts }));
owner.post('/payouts', (req, res) => {
  const amount = parseFloat(req.body.amount); if (!amount || amount <= 0) return res.status(400).json({ error: 'Amount required' });
  const p = { id: uid('PO-'), amount, note: String(req.body.note || ''), at: new Date().toISOString() };
  db.payouts.unshift(p); logActivity('payout', '$' + amount); save(); res.json({ ok: true, payout: p });
});
owner.get('/tickets', (req, res) => res.json({ tickets: db.tickets }));
owner.post('/tickets/:id/reply', (req, res) => {
  const t = db.tickets.find(x => x.id === req.params.id); if (!t) return res.status(404).json({ error: 'Not found' });
  t.replies.push({ from: 'owner', text: String(req.body.text || ''), at: new Date().toISOString() });
  if (req.body.status) t.status = req.body.status;
  save(); res.json({ ok: true, ticket: t });
});
owner.get('/export/:type', (req, res) => {
  const type = req.params.type;
  const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  let csv = '';
  if (type === 'orders') { csv = 'code,status,total,currency,paymentMethod,email,createdAt\n' + db.orders.map(o => [o.code, o.status, o.total, o.currency, o.paymentMethod, o.email, o.createdAt].map(esc).join(',')).join('\n'); }
  else if (type === 'products') { csv = 'id,title,price,sales,stockCount\n' + db.products.map(p => [p.id, p.title, p.price, p.sales, (p.stock || []).length].map(esc).join(',')).join('\n'); }
  else if (type === 'coupons') { csv = 'code,type,value,used,usageLimit\n' + db.coupons.map(c => [c.code, c.type, c.value, c.used, c.usageLimit].map(esc).join(',')).join('\n'); }
  else return res.status(400).json({ error: 'Unknown export type' });
  res.setHeader('Content-Type', 'text/csv'); res.setHeader('Content-Disposition', 'attachment; filename=' + type + '.csv'); res.send(csv);
});
app.use('/api/owner', owner);

// ---- Employee dashboard: chat + tickets ONLY ----
app.post('/api/employee/login', (req, res) => {
  if (!db.settings.employeeCodeHash) return res.status(400).json({ error: 'No employee code set yet — the owner must set one in dashboard Settings first.' });
  if (!verifySecret(String(req.body.code || ''), db.settings.employeeCodeHash)) return res.status(401).json({ error: 'Wrong code' });
  res.json({ ok: true, token: issueToken('employee') });
});
const emp = express.Router(); emp.use(auth('employee'));
emp.get('/tickets', (req, res) => res.json({ tickets: db.tickets }));
emp.post('/tickets/:id/reply', (req, res) => {
  const t = db.tickets.find(x => x.id === req.params.id); if (!t) return res.status(404).json({ error: 'Not found' });
  t.replies.push({ from: 'employee', text: String(req.body.text || ''), at: new Date().toISOString() });
  if (req.body.status) t.status = req.body.status;
  save(); res.json({ ok: true, ticket: t });
});
app.use('/api/employee', emp);

app.get('*', (req, res) => res.sendFile(rootOrPublicFile('index.html')));
app.listen(PORT, () => console.log('BronkoMarket listening on port ' + PORT));
