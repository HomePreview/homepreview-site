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

(function () {
  var GAP = 12;
  var boxes = document.querySelectorAll('[data-look-compare]');
  Array.prototype.forEach.call(boxes, function (box) {
    var handles = Array.prototype.slice.call(box.querySelectorAll('.look-handle'));
    var labels = Array.prototype.slice.call(box.querySelectorAll('.look-label'));
    if (handles.length !== 2) return;
    var cuts = [33, 67];

    function clamp(i, v) {
      var min = i === 0 ? 0 : cuts[0] + GAP;
      var max = i === 0 ? cuts[1] - GAP : 100;
      if (v < min) v = min;
      if (v > max) v = max;
      return v;
    }

    function apply() {
      box.style.setProperty('--cut-a', cuts[0].toFixed(2) + '%');
      box.style.setProperty('--cut-b', cuts[1].toFixed(2) + '%');
      handles.forEach(function (h, i) {
        var min = i === 0 ? 0 : cuts[0] + GAP;
        var max = i === 0 ? cuts[1] - GAP : 100;
        h.setAttribute('aria-valuenow', String(Math.round(cuts[i])));
        h.setAttribute('aria-valuemin', String(Math.round(min)));
        h.setAttribute('aria-valuemax', String(Math.round(max)));
      });
      var widths = [cuts[0], cuts[1] - cuts[0], 100 - cuts[1]];
      var boxW = box.getBoundingClientRect().width || 1;
      labels.forEach(function (lab, i) {
        var slicePx = widths[i] / 100 * boxW;
        lab.classList.toggle('is-hidden', lab.offsetWidth + 18 > slicePx);
      });
    }

    function fromPointer(e) {
      var r = box.getBoundingClientRect();
      if (!r.width) return cuts[0];
      return ((e.clientX - r.left) / r.width) * 100;
    }

    handles.forEach(function (h, i) {
      h.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        try { h.setPointerCapture(e.pointerId); } catch (err) {}
        h.classList.add('is-dragging');
        cuts[i] = clamp(i, fromPointer(e));
        apply();
        function move(ev) {
          cuts[i] = clamp(i, fromPointer(ev));
          apply();
        }
        function up() {
          h.classList.remove('is-dragging');
          h.removeEventListener('pointermove', move);
          h.removeEventListener('pointerup', up);
          h.removeEventListener('pointercancel', up);
        }
        h.addEventListener('pointermove', move);
        h.addEventListener('pointerup', up);
        h.addEventListener('pointercancel', up);
      });

      h.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 10 : 2;
        var next = null;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = cuts[i] - step;
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = cuts[i] + step;
        else if (e.key === 'Home') next = i === 0 ? 0 : cuts[0] + GAP;
        else if (e.key === 'End') next = i === 0 ? cuts[1] - GAP : 100;
        if (next === null) return;
        e.preventDefault();
        cuts[i] = clamp(i, next);
        apply();
      });
    });

    apply();
    window.addEventListener('resize', apply);
  });
})();
