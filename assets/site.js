/* Sy-nc website: day/night theme, hidden logo switch, hero scroll animation,
   missed-call calculator, how-to video filter and enquiry forms. No dependencies. */
(function () {
  'use strict';
  var ACCENT = '#6FAFA2';
  var ACCENT_ON_LIGHT = '#385851';
  /* Enquiries go to the Sy-nc website form link (Settings > Connections in the app),
     so each one lands on the Sy-nc board as a "Website form" lead. */
  var SYNC_FORM_LINK = 'https://sy-nc.app/api/v1/capture/DL9UUeGvXFnpNtPIq7n31l51O65_7gK-';
  var root = document.documentElement;
  var override;

  // ---- Theme: light 7am-7pm, dark otherwise, by the visitor's own clock ----
  function autoMode() {
    var h = new Date().getHours();
    return h >= 7 && h < 19 ? 'light' : 'dark';
  }
  function mode() {
    if (override === undefined) {
      try { override = window.localStorage.getItem('sync-theme'); } catch (e) { override = null; }
    }
    return override === 'light' || override === 'dark' ? override : autoMode();
  }
  function applyTheme() {
    var m = mode();
    root.setAttribute('data-theme', m);
    root.style.setProperty('--accent-text', m === 'light' ? ACCENT_ON_LIGHT : ACCENT);
  }
  applyTheme();
  setInterval(applyTheme, 60000);

  // Hidden switch: right-click, or Cmd/Ctrl + click, the header logo to flip light/dark.
  function flip(e) {
    var logo = e.target && e.target.closest && e.target.closest('a[aria-label="Sy-nc home"]');
    if (!logo) return;
    e.preventDefault();
    var next = mode() === 'light' ? 'dark' : 'light';
    override = next === autoMode() ? null : next;
    try {
      if (override) window.localStorage.setItem('sync-theme', override);
      else window.localStorage.removeItem('sync-theme');
    } catch (err) { /* storage unavailable: the choice lasts for this page only */ }
    applyTheme();
  }
  document.addEventListener('contextmenu', flip, true);
  document.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) flip(e); }, true);

  // ---- Hero: pin while scrolling and drive the --p progress variable ----
  var hero = document.querySelector('[data-hero]');
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (hero && !still) {
    var base = Number(hero.getAttribute('data-hero')) || 780;
    var phone = window.matchMedia('(max-width: 820px)');
    var raf = 0;
    var tick = function () {
      raf = 0;
      // Phones: no pinned scrolling; the animation simply plays out as the hero scrolls away.
      hero.style.height = phone.matches ? '' : (base + 900) + 'px';
      var span = phone.matches ? hero.offsetHeight : (Math.max(hero.offsetHeight - base, 0) || base);
      var p = Math.min(Math.max(-hero.getBoundingClientRect().top / span, 0), 1);
      hero.style.setProperty('--p', p.toFixed(4));
    };
    var onScroll = function () { if (!raf) raf = window.requestAnimationFrame(tick); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    tick();
  }

  // ---- Receptionist page: missed-call calculator ----
  var inputs = document.querySelectorAll('[data-calc]');
  if (inputs.length) {
    var out = function (name, value) {
      var els = document.querySelectorAll('[data-out="' + name + '"]');
      for (var i = 0; i < els.length; i++) els[i].textContent = value;
    };
    var calc = function () {
      var v = {};
      for (var i = 0; i < inputs.length; i++) v[inputs[i].getAttribute('data-calc')] = Number(inputs[i].value);
      var raw = v.calls * 4.33 / v.share * v.value;
      out('calls', v.calls);
      out('share', v.share);
      out('value', v.value.toLocaleString('en-GB'));
      out('total', (Math.round(raw / 25) * 25).toLocaleString('en-GB'));
      out('jobs', Math.max(1, Math.round(v.calls * 4.33 / v.share)));
    };
    for (var i = 0; i < inputs.length; i++) inputs[i].addEventListener('input', calc);
    calc();
  }

  // ---- How-to page: category filter ----
  var chips = document.querySelectorAll('[data-cat]');
  if (chips.length) {
    var cards = document.querySelectorAll('[data-video-cat]');
    var pick = function (cat) {
      for (var i = 0; i < chips.length; i++) {
        var on = chips[i].getAttribute('data-cat') === cat;
        chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        chips[i].style.background = on ? 'var(--fg,#fff)' : 'var(--bg,#000)';
        chips[i].style.color = on ? 'var(--bg,#000)' : 'var(--fg,#fff)';
      }
      for (var j = 0; j < cards.length; j++) {
        cards[j].style.display = cat === 'All' || cards[j].getAttribute('data-video-cat') === cat ? 'flex' : 'none';
      }
    };
    for (var k = 0; k < chips.length; k++) {
      chips[k].addEventListener('click', (function (c) { return function () { pick(c.getAttribute('data-cat')); }; })(chips[k]));
    }
  }

  // ---- Enquiry forms: demo booking (home) and call-back (receptionist) ----
  function note(form, text, isError) {
    var el = form.parentNode.querySelector('[data-form-note]');
    if (!el) {
      el = document.createElement('p');
      el.setAttribute('data-form-note', '');
      el.setAttribute('role', 'status');
      form.parentNode.insertBefore(el, form.nextSibling);
    }
    el.style.cssText = 'margin:0;font-size:16px;line-height:1.6;flex:1 1 460px;align-self:center;color:' + (isError ? '#E3977C' : 'var(--fg,#fff)');
    el.textContent = text;
    el.style.display = text ? 'block' : 'none';
    return el;
  }
  function hint(form, text) {
    var el = form.querySelector('[data-form-hint]');
    if (!el) {
      el = document.createElement('p');
      el.setAttribute('data-form-hint', '');
      el.setAttribute('role', 'alert');
      el.style.cssText = 'margin:0;font-size:14px;line-height:1.5;color:#E3977C';
      form.insertBefore(el, form.querySelector('button[type="submit"]'));
    }
    el.textContent = text;
    el.style.display = text ? 'block' : 'none';
  }
  var forms = document.querySelectorAll('form[data-form]');
  for (var f = 0; f < forms.length; f++) {
    (function (form) {
      var kind = form.getAttribute('data-form');
      var day = form.elements['preferred_day'];
      if (day) { var t = new Date(); t.setDate(t.getDate() + 1); day.min = t.toISOString().slice(0, 10); }
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = {};
        new FormData(form).forEach(function (v, k) { v = String(v).trim(); if (v) data[k] = v; });
        if (kind === 'demo') {
          if (!data.first_name || !data.last_name || !data.email) { hint(form, 'Please add your first name, last name and email.'); return; }
          // The board expects a single name and message, so fold the demo details into those.
          data.name = data.first_name + ' ' + data.last_name; delete data.first_name; delete data.last_name;
          var when = [data.preferred_day ? new Date(data.preferred_day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '', data.preferred_time || ''].filter(Boolean).join(', ');
          data.message = 'DEMO REQUEST' + (when ? ' (preferred: ' + when + ')' : '') + (data.message ? '\n\n' + data.message : '');
        } else if (!data.name || (!data.email && !data.phone)) {
          hint(form, 'Please add your name and an email or phone number.'); return;
        }
        hint(form, '');
        var btn = form.querySelector('button[type="submit"]');
        var label = btn.textContent;
        btn.disabled = true; btn.textContent = 'Sending…';
        // Show the thank-you straight away (the app's junk check takes a few seconds); keepalive lets
        // the request finish even if they close the page. If it fails, the form comes back with the error.
        form.style.display = 'none';
        note(form, kind === 'demo'
          ? 'Thanks, that’s booked in with us. Josh will email you to confirm a time, usually the same day. Everything, connected.'
          : 'Thanks — that’s with us. Josh will be in touch shortly, usually the same day. Everything, connected.', false);
        window.fetch(SYNC_FORM_LINK, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (res) { if (!res.ok) throw new Error('status ' + res.status); })
          .catch(function (err) {
            if (window.console) console.error(err);
            form.style.display = '';
            note(form, '', false);
            hint(form, 'Something went wrong sending that. Please email hello@sy-nc.co.uk instead.');
            btn.disabled = false; btn.textContent = label;
          });
      });
    })(forms[f]);
  }
  // ---- Background infinity marks: slow drift, fade and zoom, leaning towards the pointer ----
  // Runs on the marketing pages. The legal pages stay still (they are for reading), and so
  // does everything for visitors who have asked their device to reduce motion.
  (function () {
    var marks = Array.prototype.slice.call(document.querySelectorAll('.bgmark'));
    if (!marks.length || still || !window.requestAnimationFrame) return;
    if (/^\/(privacy|terms|test)(\/|\.|$)/.test(window.location.pathname)) return;
    var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    var aimX = 0, aimY = 0;
    if (canHover) {
      window.addEventListener('pointermove', function (e) {
        aimX = e.clientX - window.innerWidth / 2;
        aimY = e.clientY - window.innerHeight / 2;
      }, { passive: true });
    }
    // One setting per mark, so they never move, fade or zoom in step with each other.
    var SETTINGS = [
      { pull: 0.22, period: 6000, phase: 0, drift: 80, dx: 3600, dy: 5200, min: 0.92, max: 1.12, low: 0.35 },
      { pull: 0.12, period: 4200, phase: 1.7, drift: 70, dx: 2800, dy: 4400, min: 0.85, max: 1.15, low: 0.2 },
      { pull: 0.3, period: 5200, phase: 3.4, drift: 76, dx: 3200, dy: 4000, min: 0.88, max: 1.18, low: 0.2 },
      { pull: 0.16, period: 7400, phase: 5, drift: 64, dx: 4000, dy: 4800, min: 0.85, max: 1.1, low: 0.2 }
    ];
    var items = marks.map(function (el, i) {
      var turn = /rotate\((-?[\d.]+)deg\)/.exec(el.style.transform || '');
      el.style.willChange = 'transform, opacity';
      return { el: el, turn: turn ? parseFloat(turn[1]) : 0, x: 0, y: 0, seen: true, s: SETTINGS[i % SETTINGS.length] };
    });
    // Only marks on or near the screen are moved.
    if ('IntersectionObserver' in window) {
      var watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          for (var k = 0; k < items.length; k++) if (items[k].el === entry.target) items[k].seen = entry.isIntersecting;
        });
      }, { rootMargin: '300px' });
      items.forEach(function (it) { watcher.observe(it.el); });
    }
    var frame = 0;
    var step = function (t) {
      for (var k = 0; k < items.length; k++) {
        var it = items[k], s = it.s;
        if (!it.seen) continue;
        var wave = (Math.sin(t / s.period + s.phase) + 1) / 2;
        it.x += (aimX * s.pull + Math.sin(t / s.dx + s.phase) * s.drift - it.x) * 0.02;
        it.y += (aimY * s.pull + Math.cos(t / s.dy + s.phase) * s.drift * 0.6 - it.y) * 0.02;
        it.el.style.opacity = (s.low + wave * (1 - s.low)).toFixed(3);
        it.el.style.transform = 'translate(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px) rotate(' + it.turn + 'deg) scale(' + (s.min + wave * (s.max - s.min)).toFixed(3) + ')';
      }
      frame = window.requestAnimationFrame(step);
    };
    var start = function () { if (!frame) frame = window.requestAnimationFrame(step); };
    var stop = function () { if (frame) { window.cancelAnimationFrame(frame); frame = 0; } };
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  })();

  // ---- Floating "Book your free demo" button, bottom right on every page ----
  // Goes to the demo form on the home page; tucks away while that form is on screen.
  (function () {
    var demo = document.getElementById('demo');
    var fab = document.createElement('a');
    fab.className = 'demo-fab';
    fab.href = demo ? '#demo' : '/#demo';
    fab.textContent = 'Book your free demo';
    document.body.appendChild(fab);
    if (demo && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        fab.classList.toggle('is-hidden', entries[0].isIntersecting);
      }, { threshold: 0.25 }).observe(demo);
    }
  })();
})();
