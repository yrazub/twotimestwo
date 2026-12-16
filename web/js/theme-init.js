// Тема ставиться до першого малювання сторінки, щоб не було спалаху.
(function () {
  var t = null;
  try { t = JSON.parse(localStorage.getItem('twotimestwo-v1') || '{}').theme; } catch (e) {}
  if (!t) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (t === 'light') document.documentElement.classList.add('light');
})();
