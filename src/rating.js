/* A nota, o número de avaliações e as próprias avaliações no Google, lidos pela casa361-api (GET /reviews).
   Os valores escritos nas páginas ficam enquanto não há resposta, ou se a API falhar.
   Uso: <data data-g-rating>5,0</data>, <data data-g-count>36</data>, e data-g-stars nas estrelas
   (texto ★★★★★ ou cinco <i>). As avaliações (C361_RATING.onReviews) são mostradas por reviews.js. */
(function () {
  var api = String(window.C361_API || '').replace(/\/+$/, ''), now = null, reviews = null, waiting = [];
  function all(root, sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); }
  function set(el, value, text) {
    if (el.hasAttribute('data-to')) el.setAttribute('data-to', value);
    if (!el.hasAttribute('data-counting')) el.textContent = text; // a contagem animada escreve ela própria
  }
  function apply(root) {
    if (!now) return;
    var full = Math.round(now.rating);
    all(root, '[data-g-rating]', function (el) { set(el, now.rating, now.rating.toFixed(1).replace('.', ',')); });
    all(root, '[data-g-count]', function (el) { set(el, now.count, String(now.count)); });
    all(root, '[data-g-stars]', function (el) {
      if (el.children.length) Array.prototype.forEach.call(el.children, function (s, i) { s.style.opacity = i < full ? '' : '.25'; });
      else el.textContent = '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(full);
    });
  }
  var ready = !api || !window.fetch ? Promise.resolve() : fetch(api + '/reviews')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !(d.rating >= 1 && d.rating <= 5) || !(d.count > 0)) return;
      now = { rating: +d.rating, count: Math.round(d.count) };
      apply(document);
      if (Array.isArray(d.reviews) && d.reviews.length) { reviews = d.reviews; waiting.forEach(function (fn) { fn(reviews); }); }
    })
    .catch(function () { /* ficam os valores da página */ });
  window.C361_RATING = { apply: apply, ready: ready, onReviews: function (fn) { if (reviews) fn(reviews); else waiting.push(fn); } };
})();
