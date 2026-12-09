/* Sy-nc test pages: day/night theme, hidden logo switch, hero scroll animation,
   missed-call calculator and how-to video filter. No dependencies. */
(function () {
  'use strict';
  var ACCENT = '#6FAFA2';
  var ACCENT_ON_LIGHT = '#385851';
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

  // Hidden switch: right-click the header logo to flip light/dark.
  document.addEventListener('contextmenu', function (e) {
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
  }, true);

  // ---- Hero: pin while scrolling and drive the --p progress variable ----
  var hero = document.querySelector('[data-hero]');
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (hero && !still) {
    var base = Number(hero.getAttribute('data-hero')) || 780;
    hero.style.height = (base + 900) + 'px';
    var raf = 0;
    var tick = function () {
      raf = 0;
      var span = Math.max(hero.offsetHeight - base, 0) || base;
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

  // ---- Forms are not connected on the test pages: say so instead of doing nothing ----
  var forms = document.querySelectorAll('form');
  for (var f = 0; f < forms.length; f++) {
    (function (form) {
      var btn = form.querySelector('button[type="button"]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var note = form.querySelector('[data-form-note]');
        if (!note) {
          note = document.createElement('p');
          note.setAttribute('data-form-note', '');
          note.setAttribute('role', 'status');
          note.style.cssText = 'margin:0;font-size:14px;line-height:1.5;color:var(--muted,#B0B0B0)';
          form.appendChild(note);
        }
        note.textContent = 'This is a test page, so the form is not connected yet. Please email hello@sy-nc.co.uk instead.';
      });
    })(forms[f]);
  }
})();
