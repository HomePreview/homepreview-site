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

/* ==== AI layers animation ==== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function lerp(a, b, p) { return a + (b - a) * p; }

  /* ======================= AI layers (progression to finished house) ======================= */
  var layers = document.querySelector('[data-layers]');
  if (layers) {
    var iso = layers.querySelector('.iso-stage');
    var tabs = Array.prototype.slice.call(layers.querySelectorAll('.layer-step'));
    var fly = layers.querySelector('.ly-fly');
    var flyDocs = Array.prototype.slice.call(fly.querySelectorAll('[data-doc]'));
    var badge = iso.querySelector('.ly-badge .txt');
    var badgeN = iso.querySelector('.ly-badge .n');
    var aiText = iso.querySelector('.ly-ai .at');
    var LAST = tabs.length;            // 5
    var STEP_MS = 2650;
    var FLY_MS = 910;
    var current = 0;
    var timer = null, flyRaf = null, midTimer = null, userPaused = false, inView = false;
    // where each dropped document lands in the stack
    var LAND = { 1: { x: 0, y: 0, r: -5 }, 3: { x: 0.06, y: 0.40, r: 4 }, 4: { x: -0.02, y: 0.66, r: -3 } };

    var finaleTimers = [];
    function clearFinale() {
      finaleTimers.forEach(function (t) { clearTimeout(t); });
      finaleTimers = [];
      iso.removeAttribute('data-phase');
    }
    // Step 5: complete 3D model, then the realistic rendering, a push-in toward the glass gable,
    // then a walk through two interior views.
    function playFinale() {
      clearFinale();
      iso.setAttribute('data-phase', 'model');
      if (reduce.matches) return;
      finaleTimers.push(setTimeout(function () { iso.setAttribute('data-phase', 'photo'); }, 2160));
      finaleTimers.push(setTimeout(function () { iso.setAttribute('data-phase', 'zoom'); }, 4150));
      finaleTimers.push(setTimeout(function () { iso.setAttribute('data-phase', 'in1'); }, 6800));
      finaleTimers.push(setTimeout(function () { iso.setAttribute('data-phase', 'in2'); }, 9800));
    }

    function setStep(n) {
      current = n;
      if (n !== LAST) clearFinale();
      iso.setAttribute('data-step', String(n));
      tabs.forEach(function (b, i) {
        var on = i + 1 === n;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on || (n === 0 && i === 0) ? 0 : -1;
        b.style.setProperty('--p', 0);
      });
      badge.textContent = n === 0 ? '' : tabs[n - 1].getAttribute('data-badge');
      badgeN.textContent = String(n);
    }

    function clearFly() {
      if (flyRaf) cancelAnimationFrame(flyRaf);
      flyRaf = null;
      fly.style.setProperty('--fo', 0);
      iso.classList.remove('is-applying');
    }

    // Document flies in from the right, hovers over the house while AI applies it, then settles on the stack.
    function flyIn(n, done) {
      var key = tabs[n - 1].getAttribute('data-doc');
      if (reduce.matches || document.hidden || !key || key === 'none') { done(); return; }
      flyDocs.forEach(function (d) { d.style.display = d.getAttribute('data-doc') === key ? '' : 'none'; });
      var W = iso.clientWidth, H = iso.clientHeight;
      var fw = fly.offsetWidth, fh = fly.offsetHeight;
      var sw = iso.querySelector('.ly-stack').offsetWidth;
      var from = { x: W * 1.02, y: -fh * 0.2 };
      var land = LAND[n] || LAND[1];
      var to = { x: W * 0.035 + land.x * sw, y: H * 0.05 + land.y * sw * 1.3 };
      var mid = { x: W * 0.56 - fw / 2, y: H * 0.24 };
      var start = null;
      iso.classList.remove('is-applying');
      function frame(now) {
        if (start === null) start = now;
        var p = clamp01((now - start) / FLY_MS);
        var x, y, r, s, o = 1;
        if (p < 0.55) {
          var q = ease(p / 0.55);
          x = lerp(from.x, mid.x, q); y = lerp(from.y, mid.y, q) - Math.sin(q * Math.PI) * H * 0.05;
          r = lerp(10, -2, q); s = lerp(0.9, 1.0, q);
          o = clamp01(p / 0.12);
        } else {
          var q2 = ease((p - 0.55) / 0.45);
          x = lerp(mid.x, to.x, q2); y = lerp(mid.y, to.y, q2);
          r = lerp(-2, land.r, q2); s = lerp(1.0, sw / fw, q2);
          if (p > 0.62 && p < 0.95) iso.classList.add('is-applying');
          o = 1 - seg(p, 0.86, 1);
        }
        fly.style.setProperty('--fx', x.toFixed(1) + 'px');
        fly.style.setProperty('--fy', y.toFixed(1) + 'px');
        fly.style.setProperty('--fr', r.toFixed(2) + 'deg');
        fly.style.setProperty('--fs', s.toFixed(3));
        fly.style.setProperty('--fo', o.toFixed(3));
        if (p < 1) flyRaf = requestAnimationFrame(frame);
        else {
          fly.style.setProperty('--fo', 0);
          iso.classList.remove('is-applying');
          flyRaf = null;
          done();
        }
      }
      flyRaf = requestAnimationFrame(frame);
    }

    // Move to step n as part of the automatic sequence.
    function advance(n, done) {
      if (n === 2) {
        // Step inside: the shell lifts away, then the inside appears.
        if (reduce.matches) { setStep(2); done(); return; }
        iso.classList.add('is-opening');
        setStep(0);
        iso.setAttribute('data-step', 'opening');
        midTimer = setTimeout(function () { setStep(2); done(); }, 620);
        return;
      }
      if (n === LAST) {
        // Finished house: the complete 3D model first, then the rendering and walk-through.
        setStep(LAST);
        playFinale();
        done();
        return;
      }
      aiText.textContent = tabs[n - 1].getAttribute('data-ai');
      flyIn(n, function () { setStep(n); done(); });
    }

    function dwell(n) {
      if (n === LAST) return 12950;
      if (n === 0) return 1000;
      return STEP_MS;
    }

    function schedule() {
      clearTimeout(timer);
      if (userPaused || !inView || reduce.matches) return;
      var tStart = performance.now();
      var dur = dwell(current);
      function prog() {
        if (userPaused || !inView) return;
        var p = clamp01((performance.now() - tStart) / dur);
        if (current > 0) tabs[current - 1].style.setProperty('--p', p.toFixed(3));
        if (p < 1) progRaf = requestAnimationFrame(prog);
      }
      var progRaf = requestAnimationFrame(prog);
      timer = setTimeout(function () {
        var next = current >= LAST ? 1 : current + 1;
        if (next === 1) setStep(0);
        advance(next, schedule);
      }, dur);
    }

    function goTo(n) {
      clearFly();
      clearTimeout(midTimer);
      clearFinale();
      setStep(n);
      if (n === LAST) playFinale();
    }

    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () {
        userPaused = true;
        clearTimeout(timer);
        goTo(i + 1);
      });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n === null) return;
        e.preventDefault();
        tabs[n].focus(); tabs[n].click();
      });
    });

    setStep(reduce.matches ? LAST : 0);
    if (reduce.addEventListener) reduce.addEventListener('change', function () {
      if (reduce.matches) { userPaused = true; clearTimeout(timer); clearFly(); setStep(LAST); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView) schedule(); else clearTimeout(timer);
      }, { threshold: 0.3 }).observe(iso);
    } else { inView = true; schedule(); }

    window.hpLayersShow = function (n, phase) {
      userPaused = true; clearTimeout(timer); goTo(n);
      if (phase) { clearFinale(); iso.setAttribute('data-phase', phase); }
    };
  }
})();
