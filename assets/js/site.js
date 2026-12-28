(function () {
  // Remember a language picked with the EN/DE switch, so the automatic
  // detection on the English home page respects it on later visits.
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('nav.lang a[hreflang]');
    if (!link) return;
    var lang = link.getAttribute('hreflang');
    if (lang !== 'en' && lang !== 'de') return;
    try { localStorage.setItem('homepreview-lang', lang); } catch (err) {}
  });

  // Keep the address clean: remember ?lang=en / ?lang=de from a switch link, then drop it.
  var m = /[?&]lang=(en|de)(?:&|$)/.exec(location.search);
  if (m) {
    try { localStorage.setItem('homepreview-lang', m[1]); } catch (err) {}
    if (window.history && history.replaceState) {
      var q = location.search.replace(/^\?/, '').split('&').filter(function (x) { return x && !/^lang=(en|de)$/.test(x); }).join('&');
      try { history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (err) {}
    }
  }
})();

(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? toggle.dataset.closeLabel : toggle.dataset.openLabel);
    nav.classList.toggle('is-open', open);
  }
  function isOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }

  toggle.addEventListener('click', function () {
    var open = !isOpen();
    setOpen(open);
    if (open) {
      var first = nav.querySelector('a');
      if (first) first.focus();
    }
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && isOpen()) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  var mq = window.matchMedia('(min-width: 981px)');
  var onChange = function () { if (mq.matches && isOpen()) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
})();
