/* BronkoMarket 21 : petits ajustements de la page d'accueil. Ne touche ni au panier, ni aux paiements, ni aux comptes. */
(() => {
  if (/^\/avis\/?$/.test(location.pathname)) document.documentElement.classList.add('b21-avis');
  const store = document.getElementById('view-store');
  if (!store) return;
  const logo = store.querySelector('.bm-hero .hero-logo');
  if (logo && !logo.querySelector('.b21-art')) {
    const img = new Image(1056, 774);
    img.className = 'b21-art'; img.alt = ''; img.decoding = 'async'; img.src = 'bronko-hero-v1.webp';
    logo.append(img);
  }
  const catalog = document.getElementById('catalog');
  // Les filtres de prix et de catégorie n'apparaissent qu'à partir de 5 produits.
  const area = document.getElementById('productArea');
  // Tant qu'une recherche ou un filtre est actif, on ne change rien.
  let most = 0;
  const count = () => { most = Math.max(most, area.querySelectorAll('.prod').length); catalog.classList.toggle('b21-few', most < 5); };
  if (area && catalog) { count(); new MutationObserver(count).observe(area, { childList: true, subtree: true }); }
  // Textes restés en anglais dans la version française (recherche, bouton fermer).
  const FR = [[/^ · /, ''], [/\bin stock\b/, 'en stock'], [/\bout of stock\b/, 'épuisé'], ['AI chat · ticket · human', 'Chat IA · ticket · humain'],
    ['PayPal soon', 'PayPal bientôt'], [/^BRK- code$/, 'Avec ton code BRK-']];
  const french = root => {
    if (!/^fr/i.test(document.documentElement.lang)) return;
    root.querySelectorAll('.x[aria-label="Close"]').forEach(x => x.setAttribute('aria-label', 'Fermer'));
    root.querySelectorAll('.cmdk-item small').forEach(e => {
      const t = FR.reduce((a, [x, y]) => a.replace(x, y), e.textContent);
      if (t !== e.textContent) e.textContent = t;
    });
  };
  const watch = e => { if (e) { french(e); new MutationObserver(() => french(e)).observe(e, { childList: true, subtree: true }); } };
  watch(document.getElementById('panel'));
  watch(document.querySelector('.modalwrap'));
  const cmdk = () => document.getElementById('cmdk');
  if (cmdk()) watch(cmdk());
  else { const o = new MutationObserver(() => { if (cmdk()) { o.disconnect(); watch(cmdk()); } }); o.observe(document.body, { childList: true }); }
  // Sur téléphone, les menus langue et devise s'ouvrent juste sous l'en-tête.
  const head = document.querySelector('header.main');
  if (head) head.addEventListener('click', () => head.style.setProperty('--b21-menu', Math.round(head.getBoundingClientRect().bottom + 6) + 'px'), true);
})();
