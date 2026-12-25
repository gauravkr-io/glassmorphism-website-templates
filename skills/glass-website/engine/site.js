/*
 * Browser behaviour. Everything here is an enhancement: the pages are complete
 * HTML and stay readable if this file never loads.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var boot = JSON.parse(document.getElementById('gc-data').textContent);
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var still = function () { return calm.matches || root.dataset.motion === 'off'; };

  /* Saved choices. Storage can be blocked, so every access is guarded. */
  function load(name) { try { return JSON.parse(localStorage.getItem(boot.key + name)); } catch (e) { return null; } }
  function save(name, value) { try { localStorage.setItem(boot.key + name, JSON.stringify(value)); } catch (e) { /* not saved */ } }

  /* ---------------------------------------------------------------- Theme */
  var system = matchMedia('(prefers-color-scheme: dark)');
  var look = load('look') || {};
  function resolved() { var m = look.theme || boot.theme; return m === 'auto' ? (system.matches ? 'dark' : 'light') : m; }
  function paint() {
    root.dataset.theme = resolved();
    root.dataset.motion = look.motion === false ? 'off' : 'on';
    ['nav', 'glass'].forEach(function (k) {
      var prop = k === 'nav' ? '--nav-user' : '--glass-a';
      if (typeof look[k] === 'number') root.style.setProperty(prop, look[k]); else root.style.removeProperty(prop);
      var input = $('[data-look="' + k + '"]');
      if (!input) return;
      var shown = typeof look[k] === 'number' ? look[k] : parseFloat(getComputedStyle(root).getPropertyValue(k === 'nav' ? '--nav-scrolled' : '--glass-a'));
      input.value = Math.round(shown * 100);
      input.style.setProperty('--v', input.value + '%');
      input.closest('.range').querySelector('output').textContent = input.value + '%';
    });
    $$('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === (look.theme || boot.theme))); });
    $$('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-label', root.dataset.theme === 'dark' ? boot.text.toLight : boot.text.toDark); });
    $$('[data-look="motion"]').forEach(function (m) { m.checked = look.motion !== false; });
  }
  function setLook(part) { Object.assign(look, part); save('look', look); paint(); }
  system.addEventListener('change', paint);
  paint();
  window.glasscraft = { set: setLook, get: function () { return Object.assign({}, look); }, repaint: paint };

  /* -------------------------------------------------------------- Dialogs */
  function open(name) { var d = document.getElementById('gc-' + name); if (d && !d.open) d.showModal(); return d; }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var opener = t.closest('[data-open]');
    if (opener) { open(opener.dataset.open); if (opener.dataset.open === 'search') find(''); return; }
    if (t.closest('[data-close]') || t.closest('dialog a')) { var d = t.closest('dialog'); if (d) d.close(); }
    if (t.tagName === 'DIALOG') {
      var r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
    }
    if (t.closest('[data-theme-toggle]')) setLook({ theme: root.dataset.theme === 'dark' ? 'light' : 'dark' });
    var mode = t.closest('[data-mode]');
    if (mode) setLook({ theme: mode.dataset.mode });
    if (t.closest('[data-look-reset]')) { look = {}; save('look', look); paint(); }
  });
  document.addEventListener('input', function (e) {
    var k = e.target.dataset && e.target.dataset.look;
    if (k === 'nav' || k === 'glass') { var p = {}; p[k] = e.target.value / 100; setLook(p); }
    if (k === 'motion') setLook({ motion: e.target.checked });
  });

  /* ----------------------------------------------------- Navigation state */
  var nav = $('.nav');
  if (nav) {
    var mark = document.createElement('div');
    mark.style.cssText = 'position:absolute;top:0;height:24px;width:1px';
    /* The inset navigation lives inside the hero, so it lets go when the hero has passed. */
    var slab = root.dataset.nav === 'inset' && $('.hero--cockpit');
    if (slab) new ResizeObserver(function () { mark.style.height = matchMedia('(min-width: 78rem)').matches ? slab.offsetHeight - 40 + 'px' : '24px'; }).observe(slab);
    document.body.prepend(mark);
    new IntersectionObserver(function (x) { nav.classList.toggle('is-stuck', !x[0].isIntersecting); }).observe(mark);
  }

  /* --------------------------------------------------------------- Search */
  var searchBox = $('#gc-search input');
  function find(q) {
    var list = $('#gc-search .search__list');
    if (!list) return;
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = boot.index.filter(function (it) { var hay = (it.t + ' ' + it.d).toLowerCase(); return words.every(function (w) { return hay.indexOf(w) > -1; }); }).slice(0, 12);
    list.textContent = '';
    hits.forEach(function (it, i) {
      var a = document.createElement('a'); a.href = it.u; if (!i) a.className = 'on';
      var b = document.createElement('b'); b.textContent = it.t;
      var s = document.createElement('small'); s.textContent = it.d;
      a.append(b, s); list.append(a);
    });
    if (!hits.length) { var p = document.createElement('p'); p.className = 'search__none'; p.textContent = boot.text.noResults; list.append(p); }
  }
  if (searchBox) {
    searchBox.addEventListener('input', function () { find(searchBox.value); });
    searchBox.addEventListener('keydown', function (e) {
      var all = $$('#gc-search a'), at = all.findIndex(function (a) { return a.classList.contains('on'); });
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!all.length) return;
        all[at].classList.remove('on');
        var next = all[(at + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length];
        next.classList.add('on'); next.scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && all[at]) { e.preventDefault(); all[at].click(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchBox.value = ''; find(''); open('search'); }
    });
  }

  /* ------------------------------------------------- Reveal and pointer */
  var seen = new IntersectionObserver(function (items) {
    items.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms');
    seen.observe(el);
  });

  if (matchMedia('(hover: hover)').matches) {
    var floats = $$('.float'), queued = false, px = 0, py = 0, over = null;
    addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY; over = e.target.closest ? e.target.closest('.glass') : null;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        if (over) { var r = over.getBoundingClientRect(); over.style.setProperty('--mx', px - r.left + 'px'); over.style.setProperty('--my', py - r.top + 'px'); }
        if (still() || scrollY > innerHeight) return;
        var dx = px / innerWidth - .5, dy = py / innerHeight - .5;
        floats.forEach(function (f) { var k = +f.dataset.depth; f.style.setProperty('--px', dx * k * -46 + 'px'); f.style.setProperty('--py', dy * k * -34 + 'px'); });
      });
    }, { passive: true });
  }

  /* -------------------------------------------- Filters, pricing, gallery */
  $$('[data-filter-group]').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      $$('[data-filter]', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-tags]', group).forEach(function (c) { c.hidden = b.dataset.filter !== '*' && c.dataset.tags.split('|').indexOf(b.dataset.filter) < 0; });
    });
  });
  $$('[data-pricing]').forEach(function (box) {
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-period]'); if (!b) return;
      $$('[data-period]', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('[data-monthly]', box).forEach(function (x) { x.textContent = x.dataset[b.dataset.period]; });
    });
  });
  document.addEventListener('click', function (e) {
    var shot = e.target.closest('[data-shot]'); if (!shot) return;
    var box = open('lightbox'), stage = $('.lightbox__stage', box);
    stage.textContent = ''; stage.append(shot.querySelector('img,svg').cloneNode(true));
    $('h2', box).textContent = shot.dataset.shot;
  });

  /* --------------------------------------------- Tabs, pager, small tools */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    function choose(t) {
      tabs.forEach(function (o) { var on = o === t; o.setAttribute('aria-selected', String(on)); o.tabIndex = on ? 0 : -1; document.getElementById(o.getAttribute('aria-controls')).hidden = !on; });
    }
    box.addEventListener('click', function (e) { var t = e.target.closest('[role="tab"]'); if (t) choose(t); });
    box.addEventListener('keydown', function (e) {
      var at = tabs.indexOf(document.activeElement), by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (at < 0 || !by) return;
      var next = tabs[(at + by + tabs.length) % tabs.length]; choose(next); next.focus();
    });
  });
  $$('[data-pager]').forEach(function (box) {
    var row = $('ul', box), bar = $('.pager', box), here = 0, pages = 0;
    function go(n) { here = Math.max(0, Math.min(pages - 1, n)); row.scrollTo({ left: here * row.clientWidth, behavior: still() ? 'auto' : 'smooth' }); mark(); }
    function mark() { $$('[data-page]', bar).forEach(function (b, i) { b.setAttribute('aria-current', String(i === here)); }); }
    function draw() {
      var count = Math.max(1, Math.ceil((row.scrollWidth - 8) / row.clientWidth));
      if (count === pages) return;
      pages = count; bar.textContent = ''; bar.hidden = pages < 2;
      for (var i = 0; i < pages; i++) (function (n) { var b = document.createElement('button'); b.type = 'button'; b.dataset.page = n; b.textContent = n + 1; b.addEventListener('click', function () { go(n); }); bar.append(b); })(i);
      mark();
    }
    row.addEventListener('scroll', function () { var n = Math.round(row.scrollLeft / row.clientWidth); if (row.scrollLeft + row.clientWidth > row.scrollWidth - 4) n = pages - 1; if (n !== here) { here = n; mark(); } }, { passive: true });
    new ResizeObserver(draw).observe(row); draw();
  });
  $$('[data-steps]').forEach(function (box) {
    var names = JSON.parse(box.dataset.steps), at = $$('[data-step-to]', box).findIndex(function (b) { return b.getAttribute('aria-current') === 'step'; }) + 1;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      at = b.dataset.turn ? (at + names.length - 2) % names.length + 1 : +b.dataset.stepTo;
      $$('[data-step-to]', box).forEach(function (x, i) { x.setAttribute('aria-current', i + 1 === at ? 'step' : 'false'); });
      $$('.ring circle', box).forEach(function (c, i) { c.setAttribute('class', i < at ? 'on on' + i % 4 : ''); });
      $('.ring text', box).textContent = at; $('b[aria-live]', box).textContent = names[at - 1];
    });
  });
  document.addEventListener('change', function (e) { if (e.target.matches('[data-go]') && e.target.value) location.href = e.target.value; });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast); });

  /* ------------------------------------------------------------ Countdown */
  $$('[data-until]').forEach(function (el) {
    var end = new Date(el.dataset.until).getTime(), cells = $$('b', el);
    (function tick() {
      var left = Math.max(0, end - Date.now()) / 1000;
      [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].forEach(function (v, i) { cells[i].textContent = String(Math.floor(v)).padStart(2, '0'); });
      if (left > 0) setTimeout(tick, 1000);
    })();
  });

  /* ----------------------------------------------------------------- Cart */
  var cart = load('cart') || {}, toastEl = $('.toast'), toastTimer;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2400); }
  function money(n) { return new Intl.NumberFormat(document.documentElement.lang, { style: 'currency', currency: boot.currency }).format(n); }
  function drawCart() {
    var list = $('.cart__list'); if (!list) return;
    var ids = Object.keys(cart).filter(function (id) { return boot.products[id]; }), sum = 0, count = 0;
    list.textContent = '';
    ids.forEach(function (id) {
      var p = boot.products[id], n = cart[id]; sum += p.price * n; count += n;
      var li = document.createElement('li');
      li.innerHTML = '<b></b><span></span><div class="cart__qty"><button class="ibtn" type="button" data-step="-1">&minus;</button><span></span><button class="ibtn" type="button" data-step="1">+</button></div>';
      li.dataset.id = id;
      $('b', li).textContent = p.name; li.children[1].textContent = money(p.price * n); $('.cart__qty span', li).textContent = n;
      $$('button', li).forEach(function (b) { b.setAttribute('aria-label', (b.dataset.step > 0 ? boot.text.more : boot.text.fewer) + ' ' + p.name); });
      list.append(li);
    });
    if (!ids.length) { var e = document.createElement('p'); e.className = 'soft'; e.textContent = boot.text.cartEmpty; list.append(e); }
    $('[data-cart-total]').textContent = money(sum);
    $('[data-checkout]').disabled = !ids.length;
    $$('[data-cart-count]').forEach(function (b) { b.textContent = count; b.hidden = !count; });
  }
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { cart[add.dataset.add] = (cart[add.dataset.add] || 0) + 1; save('cart', cart); drawCart(); toast(boot.products[add.dataset.add].name + ' ' + boot.text.added); }
    var step = e.target.closest('[data-step]');
    if (step) {
      var id = step.closest('li').dataset.id; cart[id] += +step.dataset.step; if (cart[id] < 1) delete cart[id];
      save('cart', cart); drawCart();
      var again = $('.cart__list li[data-id="' + CSS.escape(id) + '"] [data-step="' + step.dataset.step + '"]') || $('#gc-cart [data-close]'); again.focus();
    }
    if (e.target.closest('[data-checkout]')) {
      var ids = Object.keys(cart);
      if (/^mailto:/.test(boot.checkout)) {
        var body = ids.map(function (i) { return cart[i] + ' x ' + boot.products[i].name; }).join('\n') + '\n\n' + $('[data-cart-total]').textContent;
        location.href = boot.checkout + '?subject=' + encodeURIComponent(boot.text.order) + '&body=' + encodeURIComponent(body);
      } else if (boot.checkout) {
        location.href = boot.checkout + (boot.checkout.indexOf('?') < 0 ? '?' : '&') + 'items=' + encodeURIComponent(ids.map(function (i) { return i + ':' + cart[i]; }).join(','));
      }
    }
  });
  drawCart();

  /* ---------------------------------------------------------------- Forms */
  $$('form[data-form]').forEach(function (form) {
    form.noValidate = true;
    form.addEventListener('submit', function (e) {
      var firstBad = null;
      $$('.input', form).forEach(function (f) {
        var err = $('#' + f.id + '-e'), bad = !f.checkValidity();
        f.setAttribute('aria-invalid', String(bad)); err.hidden = !bad;
        if (bad) { err.textContent = f.validity.valueMissing ? boot.text.required : boot.text.invalid; firstBad = firstBad || f; }
      });
      if (firstBad) { e.preventDefault(); firstBad.focus(); return; }
      if (form.dataset.mail) {
        e.preventDefault();
        var lines = $$('.input', form).map(function (f) { return f.dataset.label + ': ' + f.value; }).join('\n\n');
        location.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(document.title) + '&body=' + encodeURIComponent(lines);
      }
    });
  });

  /* Backdrop refraction only renders in Chromium, so ask before switching it on. */
  var brands = navigator.userAgentData && navigator.userAgentData.brands;
  if (brands && brands.some(function (b) { return b.brand === 'Chromium'; })) root.dataset.refract = '';
})();
