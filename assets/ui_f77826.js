(function () {
  'use strict';

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-tg-resolve]') : null;
    if (!btn) return;
    var tgUri = btn.getAttribute('data-tg-resolve') || '';
    var fbUrl = btn.getAttribute('data-tg-fallback') || btn.getAttribute('href') || '';
    if (!tgUri) return;
    ev.preventDefault();
    var left = false;
    function onHide() { left = true; cleanup(); }
    function cleanup() {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('blur', onHide);
    }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('blur', onHide);
    try { window.location.href = tgUri; } catch (e) {}
    window.setTimeout(function () {
      cleanup();
      if (!left && fbUrl) {
        window.open(fbUrl, '_blank', 'noopener,noreferrer');
      }
    }, 1200);
  });

  var items = Array.prototype.slice.call(document.querySelectorAll('[data-item-card]'));
  if (items.length) {
    var catBtns = Array.prototype.slice.call(document.querySelectorAll('[data-cat-filter]'));
    var searchInp = document.querySelector('[data-catalog-search]');
    var counterEl = document.querySelector('[data-catalog-count]');
    var groups = Array.prototype.slice.call(document.querySelectorAll('[data-group-sec]'));
    var activeCat = 'all';

    try {
      var qp = new URLSearchParams(window.location.search);
      var initCat = qp.get('cat');
      if (initCat) activeCat = initCat;
    } catch (e) {}

    function applyFilter(updateUrl) {
      var q = searchInp ? String(searchInp.value || '').trim().toLowerCase() : '';
      var vis = 0;
      for (var c = 0; c < items.length; c++) {
        var el = items[c];
        var ck = el.getAttribute('data-cat') || '';
        var ttl = (el.getAttribute('data-title') || '').toLowerCase();
        var show = (activeCat === 'all' || ck === activeCat) && (!q || ttl.indexOf(q) !== -1);
        el.hidden = !show;
        if (show) vis++;
      }
      for (var g = 0; g < groups.length; g++) {
        var gItems = groups[g].querySelectorAll('[data-item-card]');
        var anyVis = false;
        for (var gi = 0; gi < gItems.length; gi++) {
          if (!gItems[gi].hidden) { anyVis = true; break; }
        }
        groups[g].hidden = !anyVis;
      }
      for (var b = 0; b < catBtns.length; b++) {
        var on = (catBtns[b].getAttribute('data-cat-filter') || '') === activeCat;
        catBtns[b].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (counterEl) {
        counterEl.textContent = 'Показано: ' + vis + ' из ' + items.length;
      }
      if (updateUrl && window.history && window.history.replaceState) {
        try {
          var url = new URL(window.location.href);
          if (activeCat === 'all') url.searchParams.delete('cat');
          else url.searchParams.set('cat', activeCat);
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {}
      }
    }

    for (var k = 0; k < catBtns.length; k++) {
      catBtns[k].addEventListener('click', function () {
        activeCat = this.getAttribute('data-cat-filter') || 'all';
        applyFilter(true);
      });
    }
    if (searchInp) {
      searchInp.addEventListener('input', function () { applyFilter(false); });
    }
    applyFilter(false);
  }
})();
