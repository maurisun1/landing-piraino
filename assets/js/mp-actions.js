/* Gestione pulsanti senza comandi inline (compatibile con la Content-Security-Policy) */
(function () {
  function call(name, el, arg) {
    var fn = window[name];
    if (typeof fn === 'function') return fn(arg);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-mp-click]');
    if (!el) return;
    var name = el.getAttribute('data-mp-click');
    if (name === 'setTipo' || name === 'setIntent') call(name, el, el);
    else call(name, el);
  });
  document.addEventListener('input', function (e) {
    var el = e.target.closest && e.target.closest('[data-mp-input]');
    if (!el) return;
    call(el.getAttribute('data-mp-input'), el, el.value);
  });
})();
