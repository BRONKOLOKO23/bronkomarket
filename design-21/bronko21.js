/* BronkoMarket 21 : petits ajustements de la page d'accueil. Ne touche ni au panier, ni aux paiements, ni aux comptes. */
(() => {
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
})();
