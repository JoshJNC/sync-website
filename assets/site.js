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
  // ---- Background infinity marks: drifting, fading and zooming, leaning towards the pointer ----
  // The same recipe on every page: the large marks already in the page, plus a scatter of
  // smaller ones in mixed sizes added here. Nothing moves for visitors who have asked their
  // device to reduce motion; they simply get the large marks, standing still.
  (function () {
    var big = Array.prototype.slice.call(document.querySelectorAll('.bgmark'));
    if (!big.length || still || !window.requestAnimationFrame) return;
    if (/^\/test(\/|$)/.test(window.location.pathname)) return;
    var layer = big[0].parentNode;
    var small = !!(window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
    var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

    // A fixed seed, so the scatter is the same on every visit and never jumps about between pages.
    var seed = 20261214;
    var rand = function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    var between = function (lo, hi) { return lo + rand() * (hi - lo); };

    // The large marks keep their place in the page and move gently.
    var items = big.map(function (el, i) {
      var turn = /rotate\((-?[\d.]+)deg\)/.exec(el.style.transform || '');
      return {
        el: el, turn: turn ? parseFloat(turn[1]) : 0, x: 0, y: 0, seen: true,
        pull: [0.22, 0.12, 0.3, 0.16][i % 4], period: [6000, 4200, 5200, 7400][i % 4], phase: i * 1.7,
        drift: 80, dx: 3600 + i * 300, dy: 5200 - i * 300, min: 0.92, max: 1.12, low: 0.35, peak: 1
      };
    });

    // The scatter: three or four to a screen down the page, in sizes from small to medium.
    // On pages with the animated hero it starts below the hero, which has its own moving marks.
    var height = layer.offsetHeight || document.documentElement.scrollHeight;
    var heroBox = document.querySelector('[data-hero]');
    var start = heroBox ? Math.min(heroBox.offsetHeight + 80, height * 0.5) : 60;
    var SIZES = small ? [56, 76, 104, 140, 190] : [84, 120, 170, 240, 330, 430];
    var count = Math.max(small ? 5 : 8, Math.min(small ? 30 : 40, Math.round((height - start) / (small ? 340 : 230))));
    for (var n = 0; n < count; n++) {
      var size = SIZES[Math.floor(rand() * SIZES.length)];
      var el = document.createElement('div');
      el.className = 'bgmark';
      el.style.width = size + 'px';
      // Alternate sides loosely so the scatter never bunches up in one column.
      el.style.left = (n % 2 ? between(52, 92) : between(-2, 44)).toFixed(1) + '%';
      el.style.top = (start + (n + between(0.15, 0.85)) * ((height - start) / count)).toFixed(0) + 'px';
      el.style.opacity = '0';
      layer.appendChild(el);
      var depth = 1 - size / 430; // smaller marks sit "nearer" and follow the pointer more
      items.push({
        el: el, turn: between(-38, 38), x: 0, y: 0, seen: true,
        pull: 0.1 + depth * 0.34, period: between(3200, 7800), phase: between(0, 6.28),
        drift: between(60, 130), dx: between(2200, 4800), dy: between(2600, 5400),
        min: between(0.7, 0.9), max: between(1.1, 1.35), low: 0, peak: between(0.55, 1)
      });
    }

    var aimX = 0, aimY = 0;
    if (canHover) {
      window.addEventListener('pointermove', function (e) {
        aimX = e.clientX - window.innerWidth / 2;
        aimY = e.clientY - window.innerHeight / 2;
      }, { passive: true });
    }
    items.forEach(function (it) { it.el.style.willChange = 'transform, opacity'; });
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
        var it = items[k];
        if (!it.seen) continue;
        var wave = (Math.sin(t / it.period + it.phase) + 1) / 2;
        it.x += (aimX * it.pull + Math.sin(t / it.dx + it.phase) * it.drift - it.x) * 0.02;
        it.y += (aimY * it.pull + Math.cos(t / it.dy + it.phase) * it.drift * 0.6 - it.y) * 0.02;
        it.el.style.opacity = ((it.low + wave * (1 - it.low)) * it.peak).toFixed(3);
        it.el.style.transform = 'translate(' + it.x.toFixed(1) + 'px,' + it.y.toFixed(1) + 'px) rotate(' + it.turn.toFixed(1) + 'deg) scale(' + (it.min + wave * (it.max - it.min)).toFixed(3) + ')';
      }
      frame = window.requestAnimationFrame(step);
    };
    var go = function () { if (!frame) frame = window.requestAnimationFrame(step); };
    var halt = function () { if (frame) { window.cancelAnimationFrame(frame); frame = 0; } };
    document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); else go(); });
    go();
  })();

  // ---- AI receptionist page: live call demo (spec 27) ----
  // The section stays hidden unless the Sy-nc app says the demo is switched on.
  // A visitor enters their mobile and ticks the box; the assistant rings them, and
  // what it hears is drawn on the page as a lead card for two minutes.
  (function () {
    var box = document.querySelector('[data-live-demo]');
    if (!box || !window.fetch) return;
    var API = 'https://sy-nc.app/api/web-demo';
    var POLL_MS = 2000;
    var GIVE_UP_MS = 15 * 60 * 1000;
    var form = box.querySelector('form');
    var mobile = form.querySelector('input[name="mobile"]');
    var consent = form.querySelector('input[name="consent"]');
    var button = form.querySelector('button[type="submit"]');
    var errorLine = box.querySelector('[data-demo-error]');
    var note = box.querySelector('[data-demo-note]');
    var clock = box.querySelector('[data-demo-clock]');
    var bar = box.querySelector('[data-demo-bar]');
    var NOTES = { form: 'Waiting for your call', calling: 'On the call', card: '1 new lead', done: 'Cleared' };
    var session = null, pollTimer = 0, tickTimer = 0, secondsLeft = 0, startedAt = 0, cardShown = false;

    var each = function (sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), fn); };
    var show = function (state) {
      each('[data-demo-state]', function (el) { el.hidden = el.getAttribute('data-demo-state') !== state; });
      each('[data-demo-panel]', function (el) { el.hidden = el.getAttribute('data-demo-panel') !== state; });
      note.textContent = NOTES[state] || '';
    };
    var fail = function (text) { errorLine.textContent = text; errorLine.hidden = !text; };
    var digits = function () { return mobile.value.replace(/\D/g, ''); };
    var ready = function () { var d = digits(); return consent.checked && d.length >= 10 && d.length <= 13; };
    var refresh = function () { var ok = ready(); button.disabled = !ok; button.style.opacity = ok ? '1' : '.45'; };
    mobile.addEventListener('input', function () { fail(''); refresh(); });
    consent.addEventListener('change', function () { fail(''); refresh(); });

    var stop = function () { window.clearTimeout(pollTimer); window.clearInterval(tickTimer); pollTimer = 0; tickTimer = 0; };
    var finish = function (title, text) {
      stop(); session = null;
      if (title) box.querySelector('[data-demo-done-title]').textContent = title;
      if (text) box.querySelector('[data-demo-done-text]').textContent = text;
      show('done');
    };
    var drawClock = function () {
      var s = Math.max(0, secondsLeft);
      clock.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
      bar.style.width = Math.round((s / 120) * 100) + '%';
    };
    var drawCard = function (card) {
      // Text only, never markup: these are words a stranger said on a phone call.
      each('[data-demo-field]', function (el) {
        var key = el.getAttribute('data-demo-field');
        var value = card && typeof card[key] === 'string' ? card[key] : '';
        if (key === 'name') { el.textContent = value || 'New lead'; return; }
        el.textContent = value;
      });
      each('[data-demo-row]', function (el) {
        var value = card && card[el.getAttribute('data-demo-row')];
        el.hidden = !(typeof value === 'string' && value);
      });
    };
    var onCard = function (view) {
      drawCard(view.card);
      secondsLeft = Number(view.secondsLeft) || 0;
      drawClock();
      if (cardShown) return;
      cardShown = true;
      show('card');
      // On a phone the board sits below the words, so bring it into view.
      var board = box.querySelector('[data-demo-board]');
      if (board.scrollIntoView && window.matchMedia && window.matchMedia('(max-width: 820px)').matches) {
        try { board.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); } catch (e) { board.scrollIntoView(); }
      }
      tickTimer = window.setInterval(function () {
        secondsLeft -= 1; drawClock();
        if (secondsLeft <= 0) finish();
      }, 1000);
    };
    var poll = function () {
      if (!session) return;
      if (Date.now() - startedAt > GIVE_UP_MS) { finish('That took a while', 'We lost track of the call. You can start free now, or book a free walkthrough and we will show you round.'); return; }
      fetch(API + '/session?id=' + encodeURIComponent(session.id) + '&token=' + encodeURIComponent(session.token), { mode: 'cors', cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (view) {
          if (!session || !view) return;
          if (view.state === 'card') onCard(view);
          else if (view.state === 'cleared') { finish(); return; }
          else if (view.state === 'unanswered') { finish('We couldn’t reach you', 'We rang but didn’t get through. You can try again tomorrow, start free now, or book a free walkthrough.'); return; }
          else if (view.state === 'ended') { finish('Thanks for trying it', 'The call ended before there was enough to put on the board. Start free and try it with your own number, or book a free walkthrough.'); return; }
          else if (view.state === 'failed' || view.state === 'gone') { finish('That didn’t work', 'Sorry, the call couldn’t be placed. Start free now, or book a free walkthrough and we will show you round.'); return; }
          pollTimer = window.setTimeout(poll, POLL_MS);
        })
        .catch(function () { if (session) pollTimer = window.setTimeout(poll, POLL_MS * 2); });
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!ready() || session) return;
      fail('');
      button.disabled = true; button.style.opacity = '.45';
      var label = button.textContent; button.textContent = 'Calling…';
      var reset = function (text) { button.textContent = label; fail(text); refresh(); };
      fetch(API, {
        method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: mobile.value, consent: true, website: form.querySelector('input[name="website"]').value })
      })
        .then(function (r) { return r.json(); })
        .then(function (b) {
          if (!b || !b.ok || !b.id || !b.token) { reset((b && b.message) || 'Sorry, that didn’t work. Please try again in a minute.'); return; }
          button.textContent = label;
          session = { id: b.id, token: b.token }; startedAt = Date.now(); cardShown = false;
          show('calling');
          pollTimer = window.setTimeout(poll, POLL_MS);
        })
        .catch(function () { reset('Sorry, that didn’t work. Please try again in a minute.'); });
    });
    box.querySelector('[data-demo-clear]').addEventListener('click', function () { finish(); });

    // Only show the section when the app says the demo is switched on.
    fetch(API, { mode: 'cors', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (b) {
        if (!b || !b.available) return;
        box.hidden = false;
        Array.prototype.forEach.call(document.querySelectorAll('[data-live-demo-link]'), function (a) { a.hidden = false; });
      })
      .catch(function () { /* the app is unreachable: leave the demo hidden */ });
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
