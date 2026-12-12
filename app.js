/* BronkoMarket frontend — public shop + owner/employee dashboards. No secrets here. */
let store = null, cart = JSON.parse(localStorage.getItem('bm_cart') || '[]'), lang = localStorage.getItem('bm_lang') || 'fr', cur = localStorage.getItem('bm_cur') || 'EUR', layout = 'grid', appliedCoupon = null, lastOrder = null, ownerToken = sessionStorage.getItem('bm_owner') || '', empToken = sessionStorage.getItem('bm_emp') || '';
const I18N = {
  fr: { cart: 'Panier', track: 'Suivre ma commande', support: 'Support', hero: 'Produits digitaux, livrés dès que ton paiement est vérifié.', shopNow: 'Voir la boutique', products: 'Produits', converter: 'Convertisseur de devises.', maintenance: 'Boutique en maintenance pour le moment.', footer: 'Boutique digitale. Paiement sécurisé.',
    kicker: 'Marché digital · Livré une fois le paiement vérifié', trackOrderBtn: 'Suivre ma commande', statProducts: 'produits', statSold: 'vendus', statCurr: 'devises', statLang: 'langues',
    pillCard: 'Carte débit / crédit', pillBank: 'Virement bancaire', pillEmail: 'Transfert email',
    brandText: 'Un B simple et sérieux, style entreprise légitime : le marché digital où l’argent bouge pour toi.',
    trust1t: 'Paiement protégé', trust1: 'Carte débit/crédit, crypto ou virement bancaire — c’est toi qui choisis.', trust2t: 'Livraison débloquée', trust2: 'Une fois le paiement vérifié, ton contenu s’ouvre avec ton code.', trust3t: 'Suivi par code', trust3: 'Un seul code BRK-XXXXXX pour retrouver ta commande partout.', trust4t: 'Partout dans le monde', trust4: 'Les prix s’affichent dans ta devise et ta langue, où que tu sois.',
    howTitle: 'Comment ça marche ⚡', how1t: 'Choisis ton produit', how1: 'Parcours le catalogue et ajoute des produits digitaux à ton panier.', how2t: 'Paie comme tu veux', how2: 'Carte, crypto ou virement bancaire. Tu reçois ton code de commande instantanément.', how3t: 'Reçois ta livraison', how3: 'Après vérification du paiement, ton contenu se débloque via « Ma commande ».',
    catalogTitle: 'Le catalogue.', bestSellers: 'Meilleures ventes', inStockOnly: 'En stock seulement', favorites: 'Favoris',
    payTitle: 'Paie comme un boss.', payCardT: 'Carte débit / crédit', payCard: 'Lien de paiement sécurisé, confirmation rapide.', payCrypto: 'BTC, ETH, USDT… envoie au wallet de la boutique. ⛓ 0/6 → 6/6', payBankT: 'Virement bancaire', payBank: 'Les 3 codes de la banque + ton code de commande en référence.', payEmailT: 'Transfert email', payEmail: 'Envoie le transfert à l’email de la boutique (affiché après la commande).',
    convSub: 'Vérifie n’importe quel montant dans ta devise, en un clin d’œil.', convNote: 'Conversion indicative — total officiel en EUR.',
    helpTitle: 'Besoin d’aide ?', helpSub1: 'Chat IA', helpSub2: 'Ticket', helpSub3: 'Parler à un humain', myTickets: 'Mes tickets', findTicket: 'Trouver mon ticket', humanBtn: 'Parler à un humain', humanNote: 'Un membre du staff prend le relais ici même. Laisse ton nom + contact pour qu’on te retrouve.', chatHint: 'Ou utilise le chat Bronko AI flottant en bas à droite.',
    aiGreeting: 'Salut ! Je suis l’assistant IA BronkoMarket 🤖 Pose-moi une question sur les produits, les paiements, la livraison ou ta commande.',
    ticketTitle: 'Ouvrir un ticket', ticketCat: 'C’est quoi le problème ?', ticketUrgency: 'Urgence',
    faqTitle: 'Questions fréquentes ?',
    faq1q: 'Comment je reçois mon produit ?', faq1a: 'Après ta commande tu reçois un code BRK-XXXXXX. Une fois ton paiement vérifié, ouvre « Ma commande », entre ton code et ton contact : ton contenu digital se débloque instantanément.',
    faq2q: 'Quels paiements sont acceptés ?', faq2a: 'Carte débit et crédit, crypto et virement bancaire. Les instructions exactes apparaissent juste après ta commande.',
    faq3q: 'Les prix dans ma devise sont-ils exacts ?', faq3a: 'Les conversions sont indicatives. Le total officiel est celui affiché dans la devise de base de la boutique au moment du paiement.',
    faq4q: 'J’ai perdu mon code, je fais quoi ?', faq4a: 'Ton code s’affiche à la fin de ta commande — copie-le ou note-le. Sans lui, contacte le vendeur avec ton nom et le contact de ta commande.',
    faq5q: 'Je peux payer dans ma devise ?', faq5a: 'Tu peux afficher tous les prix en 20 devises (USD, EUR, CAD, GBP…). Le paiement suit les instructions reçues après la commande, avec le total officiel dans la devise de base.',
    faq6q: 'C’est quoi le logo BronkoMarket ?', faq6a: 'Un B turquoise minimal, propre et sérieux comme une vraie entreprise : le marché digital où l’argent bouge pour toi.',
    footerText: 'Le marché digital où l’argent bouge pour toi. 💸 Un B simple et sérieux, style entreprise légitime : le marché digital où l’argent bouge pour toi.', footerLogo: 'Logo BronkoMarket', staffArea: 'Espace staff' },
  en: { cart: 'Cart', track: 'My order', support: 'Support', hero: 'Digital products, delivered as soon as your payment is verified.', shopNow: 'Browse products', products: 'Products', converter: 'Currency converter.', maintenance: 'Shop in maintenance for now.', footer: 'Digital shop. Secure payment.',
    kicker: 'Digital market · Delivered once payment is verified', trackOrderBtn: 'Track my order', statProducts: 'products', statSold: 'sold', statCurr: 'currencies', statLang: 'languages',
    pillCard: 'Debit / credit card', pillBank: 'Bank transfer', pillEmail: 'Email transfer',
    brandText: 'A simple, serious B, legit-company style: the digital market where money moves for you.',
    trust1t: 'Protected payment', trust1: 'Debit/credit card, crypto or bank transfer — your call.', trust2t: 'Unlocked delivery', trust2: 'Once payment is verified, your content opens with your code.', trust3t: 'Tracking by code', trust3: 'One unique BRK-XXXXXX code to find your order anywhere.', trust4t: 'Worldwide', trust4: 'Prices shown in your currency and language, wherever you are.',
    howTitle: 'How it works ⚡', how1t: 'Pick your product', how1: 'Browse the catalog and add digital products to your cart.', how2t: 'Pay your way', how2: 'Card, crypto or bank transfer. You get your order code instantly.', how3t: 'Get your delivery', how3: 'After payment verification, your content unlocks via “My order”.',
    catalogTitle: 'The catalog.', bestSellers: 'Best sellers', inStockOnly: 'In stock only', favorites: 'Favorites',
    payTitle: 'Pay like a boss.', payCardT: 'Debit / credit card', payCard: 'Secure payment link, fast confirmation.', payCrypto: 'BTC, ETH, USDT… send to the shop\'s wallet address. ⛓ 0/6 → 6/6', payBankT: 'Bank transfer', payBank: 'The bank\'s 3 codes + your order code as reference.', payEmailT: 'Email transfer', payEmail: 'Send the transfer to the shop email (shown after ordering).',
    convSub: 'Check any amount in your currency, in a blink.', convNote: 'Indicative conversion — official total in EUR.',
    helpTitle: 'Need help?', helpSub1: 'AI chat', helpSub2: 'Ticket', helpSub3: 'Talk to a human agent', myTickets: 'My tickets', findTicket: 'Find my ticket', humanBtn: 'Talk to a human agent', humanNote: 'A staff member takes over right here. Leave your name + contact so we can find you.', chatHint: 'Or use the floating Bronko AI chat at the bottom right.',
    aiGreeting: 'Hi! I\'m the BronkoMarket AI assistant 🤖 Ask me about products, payments, delivery or your order.',
    ticketTitle: 'Open a ticket', ticketCat: 'What\'s the problem?', ticketUrgency: 'Urgency',
    faqTitle: 'Frequently asked questions?',
    faq1q: 'How do I receive my product?', faq1a: 'After ordering you get a BRK-XXXXXX code. Once your payment is verified, open “My order”, enter your code and contact: your digital content unlocks instantly.',
    faq2q: 'Which payments are accepted?', faq2a: 'Debit and credit card, crypto, and bank transfer. Exact instructions appear right after your order.',
    faq3q: 'Are prices in my currency exact?', faq3a: 'Conversions are indicative. The official total is the one shown in the shop\'s base currency at payment time.',
    faq4q: 'I lost my code, what now?', faq4a: 'Your code is shown at the end of your order — copy or note it down. Without it, contact the seller with your name and order contact.',
    faq5q: 'Can I pay in my currency?', faq5a: 'You can display every price in 20 currencies (USD, EUR, CAD, GBP…). Payment follows the instructions you receive after ordering, with the official total in the base currency.',
    faq6q: 'What is the BronkoMarket logo?', faq6a: 'A minimal turquoise B, clean and serious like a legit company: the digital market where money moves for you.',
    footerText: 'The digital market where money moves for you. 💸 A simple, serious B, legit-company style: the digital market where money moves for you.', footerLogo: 'BronkoMarket logo', staffArea: 'Staff area' },
  es: { cart: 'Carrito', track: 'Seguir mi pedido', support: 'Soporte', hero: 'La tienda digital estilo SellAuth.', shopNow: 'Ver la tienda', products: 'Productos', converter: 'Convertidor de divisas.', maintenance: 'Tienda en mantenimiento.', footer: 'Tienda digital. Pago seguro.' },
  pt: { cart: 'Carrinho', track: 'Acompanhar pedido', support: 'Suporte', hero: 'A loja digital estilo SellAuth.', shopNow: 'Ver a loja', products: 'Produtos', converter: 'Conversor de moedas.', maintenance: 'Loja em manutenção.', footer: 'Loja digital. Pagamento seguro.' },
  de: { cart: 'Warenkorb', track: 'Bestellung verfolgen', support: 'Support', hero: 'Der digitale Shop im SellAuth-Stil.', shopNow: 'Shop ansehen', products: 'Produkte', converter: 'Währungsrechner.', maintenance: 'Shop in Wartung.', footer: 'Digitaler Shop. Sichere Zahlung.' },
  it: { cart: 'Carrello', track: 'Traccia ordine', support: 'Supporto', hero: 'Il negozio digitale stile SellAuth.', shopNow: 'Vedi il negozio', products: 'Prodotti', converter: 'Convertitore di valuta.', maintenance: 'Negozio in manutenzione.', footer: 'Negozio digitale. Pagamento sicuro.' },
  nl: { cart: 'Winkelwagen', track: 'Bestelling volgen', support: 'Support', hero: 'De digitale winkel in SellAuth-stijl.', shopNow: 'Bekijk de winkel', products: 'Producten', converter: 'Valutaconverter.', maintenance: 'Winkel in onderhoud.', footer: 'Digitale winkel. Veilige betaling.' },
  ar: { cart: 'السلة', track: 'تتبع طلبي', support: 'الدعم', hero: 'متجر رقمي بأسلوب SellAuth.', shopNow: 'تصفح المتجر', products: 'المنتجات', converter: 'محول العملات.', maintenance: 'المتجر قيد الصيانة.', footer: 'متجر رقمي. دفع آمن.' },
};
const FLAGS = { EUR: 'eu', USD: 'us', CAD: 'ca', GBP: 'gb', CHF: 'ch', AUD: 'au', NZD: 'nz', JPY: 'jp', CNY: 'cn', INR: 'in', KRW: 'kr', BRL: 'br', MXN: 'mx', AED: 'ae', PLN: 'pl', SEK: 'se', TRY: 'tr', ZAR: 'za', SGD: 'sg', HKD: 'hk' };
const LANG_NAMES = { fr: 'Français', en: 'English', es: 'Español', pt: 'Português', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands', ar: 'العربية' };
function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }
function applyI18n() { document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n)); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; const fl = document.getElementById('footerLang'); if (fl) fl.textContent = LANG_NAMES[lang] || lang; const fc = document.getElementById('footerCur'); if (fc) fc.textContent = cur; const g = document.getElementById('aiGreeting'); if (g) g.textContent = t('aiGreeting');
  const s = document.getElementById('search'); if (s) s.placeholder = lang === 'fr' ? '🔎 Rechercher un produit…' : '🔎 Search a product…';
  const tkCat = document.getElementById('tkCat');
  if (tkCat) { const labels = lang === 'fr' ? ['₿ Paiement crypto', '💳 Paiement carte', '🏦 Banque / virement', '📦 Livraison / produit non reçu', '🛍 Question produit', '↩ Remboursement', '👤 Compte / code perdu', '❓ Autre'] : ['₿ Crypto payment', '💳 Card payment', '🏦 Bank / transfer', '📦 Delivery / product not received', '🛍 Product question', '↩ Refund', '👤 Account / lost code', '❓ Other']; [...tkCat.options].forEach((o, i) => { if (labels[i]) o.textContent = labels[i]; }); }
  const tkPri = document.getElementById('tkPri');
  if (tkPri) { const labels = lang === 'fr' ? ['Pas urgent', 'Normal', 'Urgent', 'Très urgent 🚨'] : ['Not urgent', 'Normal', 'Urgent', 'Very urgent 🚨']; [...tkPri.options].forEach((o, i) => { if (labels[i]) o.textContent = labels[i]; }); }
  const sort = document.getElementById('sortSel');
  if (sort) { const labels = lang === 'fr' ? ['Plus récents', 'Meilleures ventes', 'Prix : croissant', 'Prix : décroissant', 'Plus grosse promo', 'Nom A → Z'] : ['Newest', 'Best sellers', 'Price: low to high', 'Price: high to low', 'Biggest discount', 'Name A → Z']; [...sort.options].forEach((o, i) => { if (labels[i]) o.textContent = labels[i]; }); }
}
function fmtRaw(amount, currency) { try { return amount.toLocaleString(lang === 'ar' ? 'ar' : lang, { style: 'currency', currency }); } catch { return amount.toFixed(2) + ' ' + currency; } }
function fmt(amount, currency) { const c = currency || cur; const rate = (store?.rates?.[c] || 1) / (store?.rates?.[store?.baseCurrency || 'EUR'] || 1); return fmtRaw(amount * rate, c); }
async function loadStore() {
  const r = await fetch('/api/store'); store = await r.json();
  if (!store.currencies.includes(cur)) cur = store.baseCurrency || 'EUR';
  const sel = document.getElementById('curSel'); sel.innerHTML = store.currencies.map(c => `<option value="${c}">${c}</option>`).join(''); sel.value = cur;
  document.getElementById('convFrom').innerHTML = store.currencies.map(c => `<option>${c}</option>`).join('');
  document.getElementById('convTo').innerHTML = store.currencies.map(c => `<option>${c}</option>`).join('');
  document.getElementById('convFrom').value = 'EUR'; document.getElementById('convTo').value = 'USD';
  document.getElementById('flagPreview').innerHTML = `<img class="flag flag-badge" src="https://flagcdn.com/w40/${FLAGS[cur] || 'eu'}.png" alt="${cur}">`;
  const fc0 = document.getElementById('footerCur'); if (fc0) fc0.textContent = cur;
  if (store.maintenance) document.getElementById('maintBanner').classList.remove('hidden');
  // Hero stats (live values)
  document.getElementById('statProducts').textContent = store.products.length;
  document.getElementById('statSold').textContent = store.products.reduce((s, p) => s + (p.sales || 0), 0);
  document.getElementById('statCurr').textContent = store.currencies.length;
  document.getElementById('statLang').textContent = 8;
  // 20 currency pills under the payment section
  document.getElementById('curPills').innerHTML = store.currencies.map(c => `<span>${c}</span>`).join('');
  // Converter shortcuts (Muse values, base EUR)
  const sc = [['EUR', 100], ['USD', 108], ['CAD', 147], ['GBP', 85], ['CHF', 94], ['JPY', 16300]];
  document.getElementById('convShortcuts').innerHTML = sc.map(([c, a]) => `<button onclick="convShortcut('${c}',${a})">${c} · ${fmtRaw(a, c)}</button>`).join('');
  // Category filter options
  const cats = [...new Set(store.products.map(p => p.category).filter(Boolean))];
  document.getElementById('catSel').innerHTML = `<option value="">All ${store.products.length}</option>` + cats.map(c => `<option value="${c}">${c}</option>`).join('');
  renderProducts(); renderCart(); convert(); moneyRain();
}
const CAT_EMOJI = { account: '👤', game: '🎮', gift: '🎁', software: '💻', music: '🎵', ebook: '📚', default: '🛍️' };
function catEmoji(p) { const c = (p.category || '').toLowerCase(); for (const k of Object.keys(CAT_EMOJI)) if (k !== 'default' && c.includes(k)) return CAT_EMOJI[k]; return p.image || CAT_EMOJI.default; }
function getFavs() { try { return new Set(JSON.parse(localStorage.getItem('bm_fav') || '[]')); } catch { return new Set(); } }
function toggleFav(id) { const f = getFavs(); if (f.has(id)) f.delete(id); else f.add(id); localStorage.setItem('bm_fav', JSON.stringify([...f])); renderProducts(); }
function starsFor(p) { const n = Math.min(5, Math.max(3, Math.round(3 + Math.min(2, (p.sales || 0) / 5)))); return '★'.repeat(n) + '☆'.repeat(5 - n); }
function productCard(p, favs) {
  const fav = favs.has(p.id);
  return `<div class="product"><div class="product-media"><span class="cat-emoji">${catEmoji(p)}</span><div class="badge-row">${p.isNew ? '<span class="badge new">NOUVEAU</span>' : ''}${p.sales >= 5 ? '<span class="badge top">⭐ TOP</span>' : ''}${p.featured ? '<span class="badge">⭐ Vedette</span>' : ''}</div><button class="fav ${fav ? 'on' : ''}" title="Favori" onclick="toggleFav('${p.id}')">${fav ? '❤️' : '🤍'}</button></div><div class="product-body"><h3>${p.title}</h3><div class="stars">${starsFor(p)} <span style="color:var(--muted);font-size:12px">(${p.sales || 0} ventes)</span></div><p class="desc">${p.description || ''}</p><p class="price">${fmt(p.price)} <small>/ ${p.category || 'digital'}</small></p><p class="stockline">📦 Stock : ${p.stockCount} • 🔥 ${p.sales || 0} ventes</p><div class="product-actions"><button onclick="addToCart('${p.id}')">➕ Ajouter</button> <button class="ghost" onclick="viewProduct('${p.id}')">👁️ Voir</button></div></div></div>`;
}
function saveCart() { localStorage.setItem('bm_cart', JSON.stringify(cart)); document.getElementById('cartCount').textContent = cart.reduce((s, i) => s + i.qty, 0); }
function renderProducts() {
  const q = (document.getElementById('search').value || '').toLowerCase();
  const max = parseFloat(document.getElementById('maxPrice').value) || Infinity;
  const sort = document.getElementById('sortSel').value;
  const cat = document.getElementById('catSel').value;
  const inStock = document.getElementById('inStockOnly').checked;
  const favOnly = document.getElementById('favOnly').checked;
  const favs = getFavs();
  let list = (store?.products || []).filter(p => p.title.toLowerCase().includes(q) && p.price <= max && (!cat || p.category === cat) && (!inStock || (p.stockCount || 0) > 0) && (!favOnly || favs.has(p.id)));
  if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price);
  if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price);
  if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'best') list.sort((a, b) => (b.sales || 0) - (a.sales || 0));
  if (sort === 'discount') list.sort((a, b) => ((b.price || 0) - (a.price || 0)));
  if (sort === 'newest') list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const box = document.getElementById('products'); box.className = 'grid ' + layout;
  box.innerHTML = list.length ? list.map(p => productCard(p, favs)).join('') : `<div class="empty-shop"><span class="falling-bill">💵</span> <span class="spin-coin">$</span> <span class="logo-mark">B</span><p><b>${lang === 'fr' ? 'La boutique ouvre bientôt 💸' : 'The shop opens soon 💸'}</b><br>${lang === 'fr' ? 'Les premiers produits digitaux arrivent. Reviens très vite — ça va être fou.' : 'The first digital products are on their way. Come back very soon — it\'s going to be insane.'}</p><p>${lang === 'fr' ? 'Owner ? Touche le point tout en bas de la page, crée ton code secret et sécurise ton stock avant de partager la boutique.' : 'Owner? Tap the dot at the very bottom of the page, create your secret code and secure your stock before sharing the shop.'}</p></div>`;
  document.getElementById('prodCount').textContent = `${list.length} product(s)`;
  const recent = JSON.parse(localStorage.getItem('bm_recent') || '[]');
  document.getElementById('recent').innerHTML = recent.length ? '👁️ Vus récemment : ' + recent.map(id => (store.products.find(p => p.id === id)?.title || '')).filter(Boolean).join(', ') : '';
}
function viewProduct(id) { const r = JSON.parse(localStorage.getItem('bm_recent') || '[]').filter(x => x !== id); r.unshift(id); localStorage.setItem('bm_recent', JSON.stringify(r.slice(0, 5))); renderProducts(); }
function addToCart(id) { const it = cart.find(i => i.id === id); if (it) it.qty++; else cart.push({ id, qty: 1 }); saveCart(); renderCart(); alert('Ajouté au panier ✅'); }
function showBest() { const box = document.getElementById('products'); box.className = 'grid ' + layout; const favs = getFavs(); box.innerHTML = (store.bestSellers || []).map(p => productCard(p, favs)).join('') || '<p>Pas encore de best-sellers.</p>'; }
function toggleLayout() { layout = layout === 'grid' ? 'list' : 'grid'; renderProducts(); }
function renderCart() {
  saveCart();
  const box = document.getElementById('cartItems');
  box.innerHTML = cart.map(i => { const p = store?.products.find(x => x.id === i.id); return p ? `<p>${p.title} × ${i.qty} — ${fmt(p.price * i.qty)} <button class="ghost" onclick="removeFromCart('${i.id}')">✕</button></p>` : ''; }).join('') || '<p>Panier vide.</p>';
  const sub = cart.reduce((s, i) => { const p = store?.products.find(x => x.id === i.id); return s + (p ? p.price * i.qty : 0); }, 0);
  const disc = appliedCoupon ? (appliedCoupon.type === 'percent' ? sub * appliedCoupon.value / 100 : Math.min(appliedCoupon.value, sub)) : 0;
  document.getElementById('cartTotal').innerHTML = `<b>Total : ${fmt(sub - disc)}</b> ${disc ? `(promo -${fmt(disc)})` : ''}`;
}
function removeFromCart(id) { cart = cart.filter(i => i.id !== id); renderCart(); }
async function applyCoupon() {
  const code = document.getElementById('couponCode').value.trim(); if (!code) return;
  const r = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
  const j = await r.json();
  if (!r.ok) { document.getElementById('couponMsg').textContent = '❌ ' + (j.error || ''); return; }
  appliedCoupon = j; document.getElementById('couponMsg').textContent = '✅ ' + j.code + ' appliqué'; renderCart();
}
function convert() {
  const a = parseFloat(document.getElementById('convAmount').value) || 0;
  const f = document.getElementById('convFrom').value, to = document.getElementById('convTo').value;
  // Rates are per 1 EUR (base EUR): convert via EUR.
  const eur = a / (store.rates[f] || 1); const out = eur * (store.rates[to] || 1);
  document.getElementById('convResult').textContent = `${fmtRaw(a, f)} = ${fmtRaw(out, to)}`;
}
function swapConv() { const f = document.getElementById('convFrom'), to = document.getElementById('convTo'); const v = f.value; f.value = to.value; to.value = v; convert(); }
function convShortcut(c, a) { document.getElementById('convAmount').value = a; document.getElementById('convFrom').value = c; document.getElementById('convTo').value = 'USD'; convert(); }
// MoneyRain: extra falling bills/coins spawned in the hero, on top of the CSS ones.
function moneyRain() {
  const rain = document.getElementById('moneyRain'); if (!rain || rain.dataset.rained) return; rain.dataset.rained = '1';
  const glyphs = ['💵', '🪙', '💸', '€', '$'];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('i'); el.textContent = glyphs[i % glyphs.length];
    el.style.left = (4 + Math.random() * 90) + '%'; el.style.fontSize = (20 + Math.random() * 16) + 'px';
    el.style.animationDuration = (7 + Math.random() * 4) + 's'; el.style.animationDelay = (Math.random() * 3) + 's';
    rain.appendChild(el);
  }
}
function supportTab(name) {
  for (const p of ['chat', 'ticket', 'mine']) document.getElementById('sup' + p[0].toUpperCase() + p.slice(1) + 'Pane').classList.toggle('hidden', p !== name);
  for (const b of ['Chat', 'Ticket', 'Mine']) document.getElementById('supTab' + b + 'Btn').classList.toggle('active', b.toLowerCase() === name);
}
function askSuggestion(el) { document.getElementById('chatbox').classList.remove('hidden'); document.getElementById('chatInput').value = el.textContent.trim(); sendChat(); }
function askHuman() { document.getElementById('chatbox').classList.remove('hidden'); document.getElementById('chatInput').value = 'human agent'; sendChat(); }
function toggleView(name) {
  for (const v of ['cart', 'track', 'support', 'owner', 'emp']) document.getElementById(v + 'View').classList.toggle('hidden', v !== name);
  if (name === 'owner' && ownerToken) { document.getElementById('ownerLogin').classList.add('hidden'); document.getElementById('ownerDash').classList.remove('hidden'); ownerTab('stats'); }
}
async function checkout() {
  const method = document.getElementById('payMethod').value;
  const body = { items: cart, coupon: appliedCoupon?.code, paymentMethod: method, email: document.getElementById('buyerEmail').value, name: document.getElementById('buyerName').value, cryptoCurrency: document.getElementById('cryptoCur').value };
  const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) { document.getElementById('checkoutResult').innerHTML = '❌ ' + (j.error || 'Erreur'); return; }
  lastOrder = j; cart = []; appliedCoupon = null; saveCart(); renderCart();
  let html = `<p>✅ Commande créée : <b>${j.order.code}</b> — Total ${fmt(j.order.total, j.order.currency)}</p>`;
  if (method === 'card') html += `<p>💳 Paie ici : <a href="${j.payment.paymentLink}" target="_blank" rel="noopener">lien de paiement</a></p><p>Ensuite, colle ta référence ci-dessous.</p>`;
  if (method === 'crypto') html += `<p>₿ Envoie exactement <b>${j.order.total} ${j.order.currency}</b> (${j.payment.cryptoCurrency}) à : <code>${j.payment.wallet || '(wallet à configurer par la owner)'}</code></p><p>Confirmations : 0/${j.payment.confirmationsRequired} — livraison à ${j.payment.confirmationsRequired}/${j.payment.confirmationsRequired}.</p><input id="txHash" placeholder="Hash de transaction"><button onclick="cryptoCheck('${j.order.code}')">Vérifier ma crypto</button><span id="cryptoMsg"></span>`;
  if (method === 'bank') html += `<p>🏦 Codes banque : institution ${j.payment.bankCodes?.institution || ''}, transit ${j.payment.bankCodes?.transit || ''}, compte ${j.payment.bankCodes?.account || ''}</p>`;
  if (method === 'transfer') html += `<p>📧 Envoie le transfert à : <b>${j.payment.transferEmail || ''}</b> (affiché uniquement car c'est une vraie commande)</p>`;
  if (method !== 'crypto') html += `<input id="payRef" placeholder="Référence / n° de transaction"><button onclick="submitRef('${j.order.code}')">J'ai payé — envoyer ma référence</button><span id="refMsg"></span>`;
  document.getElementById('checkoutResult').innerHTML = html;
}
async function submitRef(code) {
  const ref = document.getElementById('payRef').value.trim();
  const r = await fetch(`/api/orders/${code}/pay-reference`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reference: ref }) });
  const j = await r.json(); document.getElementById('refMsg').textContent = r.ok ? '✅ Référence reçue, en attente de confirmation owner. Risque : ' + (j.risk?.score ?? 0) + '/100' : '❌ ' + (j.error || '');
}
async function cryptoCheck(code) {
  const tx = document.getElementById('txHash').value.trim();
  const r = await fetch(`/api/orders/${code}/crypto-check`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ txHash: tx }) });
  const j = await r.json(); document.getElementById('cryptoMsg').textContent = r.ok ? `⏳ ${j.confirmations}/${j.confirmationsRequired} — ${j.status} — ${j.note || ''}` : '❌ ' + (j.error || '');
}
async function trackOrder() {
  const code = document.getElementById('trackCode').value.trim().toUpperCase(); if (!code) return;
  const r = await fetch('/api/orders/' + code); const j = await r.json();
  if (!r.ok) { document.getElementById('trackResult').textContent = '❌ ' + (j.error || ''); return; }
  lastOrder = { order: j };
  document.getElementById('trackResult').innerHTML = `<p><b>${j.code}</b> — ${j.status} — ${fmt(j.total, j.currency)} — ${j.paymentMethod} ${j.paymentMethod === 'crypto' ? `(${j.confirmations}/${j.confirmationsRequired} confirmations)` : ''}</p>`;
  document.getElementById('steps').classList.remove('hidden');
  document.getElementById('s1').classList.toggle('done', j.status !== 'pending_payment');
  document.getElementById('s2').classList.toggle('done', j.status === 'paid' || j.status === 'awaiting_owner_confirmation' || j.status === 'awaiting_confirmation');
  document.getElementById('s3').classList.toggle('done', j.status === 'paid');
  document.getElementById('dlReceipt').classList.toggle('hidden', j.status !== 'paid');
}
async function downloadReceipt() {
  const code = document.getElementById('trackCode').value.trim().toUpperCase();
  const r = await fetch('/api/orders/' + code + '/delivery'); const j = await r.json();
  if (!r.ok) { alert(j.error || 'Erreur'); return; }
  const txt = `BronkoMarket — Reçu / Livraison\nCommande: ${code}\n\n` + j.delivery.map(d => `${d.title}:\n${d.keys.join('\n')}`).join('\n\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = code + '-delivery.txt'; a.click();
}
async function sendChat() {
  const inp = document.getElementById('chatInput'); const msg = inp.value.trim(); if (!msg) return;
  document.getElementById('chatMsgs').innerHTML += `<div class="msg me">${msg}</div>`; inp.value = '';
  const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg }) });
  const j = await r.json();
  document.getElementById('chatMsgs').innerHTML += `<div class="msg">🤖 ${j.reply}</div>`;
}
async function createTicket() {
  const body = { name: document.getElementById('tkName').value, email: document.getElementById('tkEmail').value, category: document.getElementById('tkCat').value, priority: document.getElementById('tkPri').value, subject: document.getElementById('tkSubject').value, message: document.getElementById('tkMsg').value, orderCode: document.getElementById('tkOrder').value };
  const r = await fetch('/api/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json(); document.getElementById('tkResult').textContent = r.ok ? '✅ Ticket created! Keep your code: ' + j.ticket.id : '❌ ' + (j.error || '');
}
async function lookupTicket() {
  const id = document.getElementById('tkId').value.trim();
  const r = await fetch('/api/tickets/' + id); const j = await r.json();
  document.getElementById('tkLookup').textContent = r.ok ? `Ticket ${j.id} — ${j.status} — ${j.category} / ${j.priority} — réponses : ${j.replies.length}` : '❌ ' + (j.error || '');
}
// Owner
async function ownerLogin() {
  const code = document.getElementById('ownerCode').value;
  const r = await fetch('/api/owner/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
  const j = await r.json();
  if (!r.ok) { document.getElementById('ownerMsg').textContent = '❌ ' + (j.error || ''); return; }
  ownerToken = j.token; sessionStorage.setItem('bm_owner', ownerToken);
  document.getElementById('ownerMsg').textContent = j.firstSetup ? '✅ Code créé !' : '✅ Connectée';
  document.getElementById('ownerLogin').classList.add('hidden'); document.getElementById('ownerDash').classList.remove('hidden'); ownerTab('stats');
}
function ownerLogout() { fetch('/api/owner/logout', { method: 'POST', headers: { 'x-owner-token': ownerToken } }); ownerToken = ''; sessionStorage.removeItem('bm_owner'); document.getElementById('ownerDash').classList.add('hidden'); document.getElementById('ownerLogin').classList.remove('hidden'); }
async function ownerTab(tab) {
  const h = { 'x-owner-token': ownerToken }; const box = document.getElementById('ownerContent');
  document.querySelectorAll('#ownerDash .tabs button').forEach(b => b.classList.toggle('active', b.textContent.includes({ stats: 'Stats', products: 'Produits', orders: 'Commandes', coupons: 'Coupons', payments: 'Paiements', clients: 'Clients', tickets: 'Tickets', settings: 'Réglages' }[tab] || '')));
  if (tab === 'stats') { const j = await (await fetch('/api/owner/stats', { headers: h })).json();
    box.innerHTML = `<div class="statgrid"><div class="stat"><b>${fmt(j.revenue)}</b>Revenu</div><div class="stat"><b>${j.orders}</b>Commandes</div><div class="stat"><b>${j.paidOrders}</b>Payées</div><div class="stat"><b>${j.products}</b>Produits</div><div class="stat"><b>${j.clients}</b>Clients</div><div class="stat"><b>${j.ticketsOpen}</b>Tickets ouverts</div></div><p>🎯 Objectif 30 jours : ${fmt(j.salesGoal)} — ${j.goalProgress}%</p><p>Par méthode : ${JSON.stringify(j.byMethod)}</p><p>Top : ${j.top.map(t => t.title + ' (' + t.sales + ')').join(', ') || '—'}</p><p>✅ Checklist : 1) mets tes paiements dans Réglages 2) ajoute un produit 3) teste une commande 4) mets ton objectif.</p>`; }
  if (tab === 'products') { const j = await (await fetch('/api/owner/products', { headers: h })).json();
    box.innerHTML = `<h3>Ajouter un produit</h3><input id="npTitle" placeholder="Titre"><input id="npPrice" type="number" placeholder="Prix EUR"><textarea id="npDesc" placeholder="Description"></textarea><input id="npStock" placeholder="Stock (un élément par ligne : clé / licence)"><button onclick="createProduct()">➕ Créer</button><button class="ghost" onclick="templateProduct()">📋 Template</button><div id="npMsg"></div><h3>Produits</h3>` + j.products.map(p => `<p><b>${p.title}</b> — ${fmt(p.price)} — stock ${p.stock.length} — ventes ${p.sales} ${p.hidden ? '(caché)' : ''} <button onclick="dupProduct('${p.id}')">Dupliquer</button> <button onclick="hideProduct('${p.id}')">Cacher</button> <button onclick="restockProduct('${p.id}')">+ Stock</button> <button onclick="delProduct('${p.id}')">🗑️</button></p>`).join(''); }
  if (tab === 'orders') { const j = await (await fetch('/api/owner/orders', { headers: h })).json();
    box.innerHTML = j.orders.map(o => `<p><b>${o.code}</b> — ${o.status} — ${fmt(o.total, o.currency)} — ${o.paymentMethod} — ${o.email || ''} ${o.paymentReference ? '• réf: ' + o.paymentReference : ''} ${o.txHash ? '• tx: ' + o.txHash.slice(0, 12) + '…' : ''} <button onclick="validateOrder('${o.code}')">✅ J'ai reçu l'argent</button> <button class="ghost" onclick="refundOrder('${o.code}')">Rembourser</button></p>`).join('') || '<p>Aucune commande.</p>'; }
  if (tab === 'coupons') { const j = await (await fetch('/api/owner/coupons', { headers: h })).json();
    box.innerHTML = `<button onclick="genCoupon()">🎲 Générer un coupon</button> <a href="/api/owner/export/coupons" download>⬇️ CSV</a>` + j.coupons.map(c => `<p><b>${c.code}</b> — ${c.type} ${c.value} — utilisé ${c.used}/${c.usageLimit || '∞'}</p>`).join(''); }
  if (tab === 'payments') { const j = await (await fetch('/api/owner/stats', { headers: h })).json();
    box.innerHTML = `<p>💰 Solde : <b>${fmt(j.balance)}</b></p><input id="poAmount" type="number" placeholder="Montant retrait"><button onclick="payout()">💸 Retrait</button> <a href="/api/owner/export/orders" download>⬇️ Export commandes CSV</a> <a href="/api/owner/export/products" download>⬇️ Export produits CSV</a><p>Valide les paiements dans l'onglet Commandes (un clic).</p>`; }
  if (tab === 'clients') { const j = await (await fetch('/api/owner/clients', { headers: h })).json();
    box.innerHTML = j.clients.map(c => `<p>${c.email} — ${c.orders} commande(s) — ${fmt(c.totalSpent || 0)}</p>`).join('') || '<p>Aucun client.</p>'; }
  if (tab === 'tickets') { const j = await (await fetch('/api/owner/tickets', { headers: h })).json();
    box.innerHTML = j.tickets.map(tk => `<p><b>${tk.id}</b> — ${tk.category} / ${tk.priority} — ${tk.status} — ${tk.subject} <input id="rep-${tk.id}" placeholder="Réponse…"><button onclick="replyTicket('${tk.id}','owner')">Répondre</button></p>`).join('') || '<p>Aucun ticket.</p>'; }
  if (tab === 'settings') { const j = await (await fetch('/api/owner/settings', { headers: h })).json(); const s = j.settings;
    box.innerHTML = `<h3>Paiements (simple, style SellAuth)</h3><p>Crypto — juste l'adresse wallet :</p><input id="wBTC" placeholder="Wallet BTC" value="${s.cryptoWallets.BTC}"><input id="wETH" placeholder="Wallet ETH" value="${s.cryptoWallets.ETH}"><input id="wLTC" placeholder="Wallet LTC" value="${s.cryptoWallets.LTC}"><input id="wUSDT" placeholder="Wallet USDT" value="${s.cryptoWallets.USDT}"><p>Banque — juste les 3 codes :</p><input id="bInst" placeholder="Institution" value="${s.bankCodes.institution}"><input id="bTransit" placeholder="Transit" value="${s.bankCodes.transit}"><input id="bAcc" placeholder="Compte" value="${s.bankCodes.account}"><p>Transfert — juste l'email :</p><input id="sEmail" placeholder="Email transfert" value="${s.transferEmail}"><p>Carte — juste le lien :</p><input id="sCard" placeholder="Lien paiement carte" value="${s.cardPaymentLink}"><p>Confirmations crypto requises : <input id="sConf" type="number" value="${s.cryptoConfirmationsRequired}"></p><p>Expiration commande (h) : <input id="sExp" type="number" value="${s.orderExpirationHours}"></p><p>Objectif 30j (€) : <input id="sGoal" type="number" value="${s.salesGoal}"></p><p><label><input type="checkbox" id="sMaint" ${s.maintenance ? 'checked' : ''}> Maintenance</label></p><p>Code employé (dashboard limité chat + tickets) : <input id="sEmp" type="password" placeholder="Nouveau code employé (min 4)"></p><button onclick="saveSettings()">💾 Sauvegarder</button><span id="setMsg"></span>`; }
}
async function createProduct() {
  const stock = document.getElementById('npStock').value.split('\n').map(s => s.trim()).filter(Boolean);
  const r = await fetch('/api/owner/products', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-owner-token': ownerToken }, body: JSON.stringify({ title: document.getElementById('npTitle').value, price: document.getElementById('npPrice').value, description: document.getElementById('npDesc').value, stock }) });
  const j = await r.json(); document.getElementById('npMsg').textContent = r.ok ? '✅ Produit créé' : '❌ ' + (j.error || ''); if (r.ok) { loadStore(); ownerTab('products'); }
}
function templateProduct() { document.getElementById('npTitle').value = 'Compte Premium — 1 mois'; document.getElementById('npPrice').value = 15; document.getElementById('npDesc').value = 'Compte premium digital, livraison instantanée après paiement confirmé.'; }
async function dupProduct(id) { await fetch(`/api/owner/products/${id}/duplicate`, { method: 'POST', headers: { 'x-owner-token': ownerToken } }); ownerTab('products'); }
async function hideProduct(id) { await fetch(`/api/owner/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-owner-token': ownerToken }, body: JSON.stringify({ hidden: true }) }); ownerTab('products'); }
async function restockProduct(id) { const item = prompt('Nouvel élément de stock (clé / licence) :'); if (!item) return; await fetch(`/api/owner/products/${id}/restock`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-owner-token': ownerToken }, body: JSON.stringify({ item }) }); ownerTab('products'); }
async function delProduct(id) { if (!confirm('Supprimer ?')) return; await fetch(`/api/owner/products/${id}`, { method: 'DELETE', headers: { 'x-owner-token': ownerToken } }); ownerTab('products'); }
async function validateOrder(code) { await fetch(`/api/owner/orders/${code}/validate`, { method: 'POST', headers: { 'x-owner-token': ownerToken } }); ownerTab('orders'); }
async function refundOrder(code) { await fetch(`/api/owner/orders/${code}/refund`, { method: 'POST', headers: { 'x-owner-token': ownerToken } }); ownerTab('orders'); }
async function genCoupon() { await fetch('/api/owner/coupons/generate', { method: 'POST', headers: { 'x-owner-token': ownerToken } }); ownerTab('coupons'); }
async function payout() { const amount = document.getElementById('poAmount').value; await fetch('/api/owner/payouts', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-owner-token': ownerToken }, body: JSON.stringify({ amount }) }); ownerTab('payments'); }
async function replyTicket(id, role) { const text = document.getElementById('rep-' + id)?.value || prompt('Réponse :'); if (!text) return; const base = role === 'owner' ? '/api/owner' : '/api/employee'; const h = role === 'owner' ? { 'x-owner-token': ownerToken } : { 'x-employee-token': empToken }; await fetch(`${base}/tickets/${id}/reply`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify({ text, status: 'answered' }) }); role === 'owner' ? ownerTab('tickets') : empLoad(); }
async function saveSettings() {
  const body = { cryptoWallets: { BTC: document.getElementById('wBTC').value, ETH: document.getElementById('wETH').value, LTC: document.getElementById('wLTC').value, USDT: document.getElementById('wUSDT').value }, bankCodes: { institution: document.getElementById('bInst').value, transit: document.getElementById('bTransit').value, account: document.getElementById('bAcc').value }, transferEmail: document.getElementById('sEmail').value, cardPaymentLink: document.getElementById('sCard').value, cryptoConfirmationsRequired: document.getElementById('sConf').value, orderExpirationHours: document.getElementById('sExp').value, salesGoal: document.getElementById('sGoal').value, maintenance: document.getElementById('sMaint').checked };
  const emp = document.getElementById('sEmp').value; if (emp) body.employeeCode = emp;
  const r = await fetch('/api/owner/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-owner-token': ownerToken }, body: JSON.stringify(body) });
  const j = await r.json(); document.getElementById('setMsg').textContent = r.ok ? '✅ Sauvegardé' : '❌ ' + (j.error || '');
}
async function empLogin() {
  const code = document.getElementById('empCode').value;
  const r = await fetch('/api/employee/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
  const j = await r.json();
  if (!r.ok) { document.getElementById('empMsg').textContent = '❌ ' + (j.error || ''); return; }
  empToken = j.token; sessionStorage.setItem('bm_emp', empToken); document.getElementById('empDash').classList.remove('hidden'); empLoad();
}
async function empLoad() {
  const j = await (await fetch('/api/employee/tickets', { headers: { 'x-employee-token': empToken } })).json();
  document.getElementById('empTickets').innerHTML = '<h3>Tickets</h3>' + (j.tickets || []).map(tk => `<p><b>${tk.id}</b> — ${tk.category} / ${tk.priority} — ${tk.status} — ${tk.subject} <input id="rep-${tk.id}" placeholder="Réponse…"><button onclick="replyTicket('${tk.id}','employee')">Répondre</button></p>`).join('');
}
document.getElementById('langSel').value = lang;
document.getElementById('langSel').addEventListener('change', e => { lang = e.target.value; localStorage.setItem('bm_lang', lang); applyI18n(); renderProducts(); });
document.getElementById('curSel')?.addEventListener('change', e => { cur = e.target.value; localStorage.setItem('bm_cur', cur); renderProducts(); renderCart(); loadStore(); });
document.getElementById('payMethod').addEventListener('change', e => { document.getElementById('cryptoCur').classList.toggle('hidden', e.target.value !== 'crypto'); });
document.getElementById('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendChat(); });
applyI18n(); loadStore();
