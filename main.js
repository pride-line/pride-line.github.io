/* PRIDE LINE — interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header scroll state ---------- */
  var header = document.getElementById('header');
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('header--scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  var menuClose = document.getElementById('menuClose');
  var menuOpen = false;

  function setMenu(open) {
    if (!menu || !burger) return;
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) {
      menu.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { menu.classList.add('is-open'); });
      });
      if (menuClose) menuClose.focus();
    } else {
      menu.classList.remove('is-open');
      document.body.style.overflow = '';
      window.setTimeout(function () {
        if (!menuOpen) menu.hidden = true;
      }, reduceMotion ? 0 : 400);
      burger.focus();
    }
  }

  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(!menuOpen); });
    if (menuClose) menuClose.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) {
      if (e.target === menu) setMenu(false); /* click on backdrop */
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false); /* close after navigating */
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) setMenu(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- parallax for atmosphere background ---------- */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (parallaxEls.length && !reduceMotion) {
    var ticking = false;
    var updateParallax = function () {
      ticking = false;
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var rect = el.parentElement.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  /* ---------- FAQ accordion ---------- */
  var faqButtons = document.querySelectorAll('.faq__q');
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      /* close others: single-open accordion */
      faqButtons.forEach(function (other) {
        if (other !== btn && other.getAttribute('aria-expanded') === 'true') {
          other.setAttribute('aria-expanded', 'false');
          var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        }
      });
      btn.setAttribute('aria-expanded', String(!expanded));
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

/* ---------- mobile sticky CTA ---------- */
(function () {
  'use strict';
  var bar = document.getElementById('mobileCta');
  if (!bar) return;
  var footer = document.querySelector('.footer');
  var past = false, atFooter = false;
  function update() { bar.classList.toggle('is-on', past && !atFooter); }
  window.addEventListener('scroll', function () {
    past = window.scrollY > 480;
    update();
  }, { passive: true });
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      atFooter = entries[0].isIntersecting;
      update();
    }, { threshold: 0.06 }).observe(footer);
  }
  update();
})();

/* ---------- события и источники трафика ----------
   UTM-метки и код трафера (?t=trf_… / ?ref=ref_…) запоминаются на сессию и прикладываются к каждому событию.
   События кладутся в window.dataLayer и уходят в свой счётчик HQ (sendBeacon на /api/hit): без cookie и личных данных,
   сервер хранит только счётчики по дням. Если метки utm_source нет, источник берётся из того, откуда пришёл человек.
   Яндекс Метрика: впишите номер счётчика в PL_METRIKA_ID ниже. Пока 0 — Метрика не подключена и ничего не загружается. */
(function () {
  'use strict';
  var PL_METRIKA_ID = 0;
  if (!window.PL_TRACK_URL) window.PL_TRACK_URL = 'https://pride-line-hq.prideline.workers.dev/api/hit';
  if (PL_METRIKA_ID > 0) {
    (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date(); k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a); })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(PL_METRIKA_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
  }
})();
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 't', 'ref'];
  var attr = {};
  try {
    var saved = JSON.parse(window.sessionStorage.getItem('pl_attr') || '{}');
    var q = new URLSearchParams(location.search);
    KEYS.forEach(function (k) { var v = q.get(k); if (v) saved[k] = String(v).slice(0, 80); });
    if (!saved.utm_source) {
      var ref = (document.referrer || '').toLowerCase(), src = 'direct';
      if (ref) {
        if (/tiktok\./.test(ref)) src = 'tiktok';
        else if (/youtube\.|youtu\.be/.test(ref)) src = 'youtube';
        else if (/instagram\./.test(ref)) src = 'instagram';
        else if (/threads\./.test(ref)) src = 'threads';
        else if (/dzen\.|zen\.yandex/.test(ref)) src = 'dzen';
        else if (/(^|\/\/|\.)vk\.com/.test(ref)) src = 'vk';
        else if (/t\.me|telegram\./.test(ref)) src = 'telegram';
        else if (/yandex\./.test(ref)) src = 'yandex';
        else if (/google\./.test(ref)) src = 'google';
        else if (ref.indexOf(location.host.toLowerCase()) === -1) src = 'other';
      }
      saved.utm_source = src;
    }
    window.sessionStorage.setItem('pl_attr', JSON.stringify(saved));
    attr = saved;
  } catch (e) { /* хранилище недоступно — работаем без памяти */ }
  function send(name, extra) {
    var payload = { event: name, ts: Date.now(), page: location.pathname };
    Object.keys(attr).forEach(function (k) { payload[k] = attr[k]; });
    if (extra) Object.keys(extra).forEach(function (k) { payload[k] = extra[k]; });
    window.dataLayer.push(payload);
    var url = window.PL_TRACK_URL;
    if (url && navigator.sendBeacon) { try { navigator.sendBeacon(url, JSON.stringify(payload)); } catch (e) { /* noop */ } }
  }
  window.plTrack = send;
  /* открытие считаем один раз за визит: перезагрузка страницы счётчик не раздувает */
  var seen = false; try { seen = window.sessionStorage.getItem('pl_seen') === '1'; window.sessionStorage.setItem('pl_seen', '1'); } catch (e) { /* без хранилища считаем каждое открытие */ }
  if (!seen) send('pl_view');
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-track]') : null;
    if (t) send('pl_click', { track: t.getAttribute('data-track') });
  }, true);
  /* один раз за визит: тарифы и пример отчёта попали в экран */
  if ('IntersectionObserver' in window) {
    [['pricing', 'pl_view_pricing'], ['analytics', 'pl_view_example']].forEach(function (p) {
      var el = document.getElementById(p[0]); if (!el) return;
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { send(p[1]); o.disconnect(); } }, { threshold: 0, rootMargin: '0px 0px -35% 0px' });
      o.observe(el);
    });
  }
})();

/* ---------- traffer attribution: ?t=trf_xxx подставляется в ссылки бота ---------- */
(function () {
  'use strict';
  var m = location.search.match(/[?&]ref=(ref_[0-9]{1,10})/i) || location.search.match(/[?&]t=(trf_[a-z0-9]{1,12})/i);
  var code = m ? m[1] : '';
  /* нет кода трафера: в ссылку бота кладём источник (src_tiktok, src_youtube…), чтобы бот считал, откуда пришли люди */
  if (!code) {
    try {
      var a = JSON.parse(window.sessionStorage.getItem('pl_attr') || '{}');
      var s = String(a.utm_source || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
      if (s) code = 'src_' + s;
    } catch (e) { /* хранилище недоступно — ссылка остаётся без метки */ }
  }
  if (!code) return;
  var fix = function () {
    /* основная ссылка, запасной адрес telegram.me и ссылка-приложение tg:// (если t.me не открывается): код трафера не теряется */
    document.querySelectorAll('a[href*="t.me/PrideLine1GateBot"], a[href*="telegram.me/PrideLine1GateBot"], a[href^="tg://resolve?domain=PrideLine1GateBot"]').forEach(function (a) {
      var h = a.getAttribute('href') || '';
      if (h.indexOf('start=') > -1) return;
      a.setAttribute('href', h + (h.indexOf('?') > -1 ? '&' : '?') + 'start=' + code);
    });
  };
  fix();
  document.addEventListener('DOMContentLoaded', fix);
})();

/* ---------- reviews: branded next-arrow ---------- */
(function () {
    var strip = document.querySelector('.reviews__carousel');
    var next = document.querySelector('.reviews__next');
    if (!strip || !next) { return; }
    function stepPx() {
      var card = strip.querySelector('.review-card');
      if (!card) { return strip.clientWidth; }
      var cs = getComputedStyle(strip);
      var gap = parseFloat(cs.columnGap || cs.gap || '0') || 0;
      return card.getBoundingClientRect().width + gap;
    }
    function update() {
      var end = strip.scrollWidth - strip.clientWidth - 8;
      next.classList.toggle('is-end', strip.scrollLeft >= end);
    }
    next.addEventListener('click', function () {
      strip.scrollBy({ left: stepPx(), behavior: 'smooth' });
    });
    strip.addEventListener('scroll', function () {
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
})();


/* ---------- демо-разбор: ползунки факторов (условный матч, без реальных данных) ---------- */
(function () {
  'use strict';
  var box = document.getElementById('demo'); if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var inp = { fa: $('dFormA'), fb: $('dFormB'), loss: $('dLoss'), load: $('dLoad') };
  var out = { fa: $('dFormAOut'), fb: $('dFormBOut'), loss: $('dLossOut'), load: $('dLoadOut') };
  var rows = {}; Array.prototype.forEach.call(box.querySelectorAll('.demo__row'), function (r) { rows[r.getAttribute('data-k')] = r; });
  var why = $('dWhy'), reset = $('dReset');
  var DEF = { fa: 60, fb: 55, loss: 20, load: 40 };
  var RANK = ['Основной сценарий', 'Дополнительный сценарий', 'Рисковый сценарий'];
  var word = {
    form: function (v) { return v < 34 ? 'слабая' : v < 67 ? 'средняя' : 'сильная'; },
    loss: function (v) { return v < 25 ? 'почти нет' : v < 60 ? 'есть потери' : 'много потерь'; },
    load: function (v) { return v < 34 ? 'лёгкая' : v < 67 ? 'умеренная' : 'плотная'; }
  };
  var used = false;
  function update(userInput) {
    var fa = +inp.fa.value / 100, fb = +inp.fb.value / 100, loss = +inp.loss.value / 100, load = +inp.load.value / 100;
    ['fa', 'fb', 'loss', 'load'].forEach(function (k) {
      var el = inp[k]; el.style.setProperty('--p', el.value + '%');
      var w = k === 'fa' || k === 'fb' ? word.form(+el.value) : word[k](+el.value);
      out[k].textContent = w; el.setAttribute('aria-valuetext', w);
    });
    var sc = { a: Math.max(.15, 1 + 1.2 * fa - .9 * loss - .5 * load), b: 1 + 1.2 * fb, d: .9 + .5 * (1 - Math.abs(fa - fb)) };
    var order = ['a', 'd', 'b'].sort(function (x, y) { return sc[y] - sc[x]; });
    var max = sc[order[0]];
    order.forEach(function (k, i) {
      var r = rows[k]; r.style.order = i; r.setAttribute('data-rank', i + 1);
      r.querySelector('.demo__rank').textContent = RANK[i];
      r.querySelector('.demo__bar i').style.width = Math.max(12, Math.round(sc[k] / max * 100)) + '%';
    });
    var parts = [], diff = fa - fb;
    if (Math.abs(diff) < .12) parts.push('Формы близки: вес сценариев выравнивается, решают составы и календарь.');
    else if (diff > 0) parts.push(order[0] === 'a' ? 'Форма «А» выше: её сценарий выходит вперёд.' : 'Форма «А» выше, но другие факторы перевешивают.');
    else parts.push(order[0] === 'b' ? 'Форма «Б» выше: её сценарий выходит вперёд.' : 'Форма «Б» выше, но другие факторы перевешивают.');
    if (loss > .6) parts.push('Потери в составе «А» заметно снижают вес её сценария.');
    if (load > .6) parts.push('Плотный календарь «А» добавляет риск просадки.');
    why.textContent = parts.join(' ');
    if (userInput && !used) { used = true; (window.dataLayer = window.dataLayer || []).push({ event: 'pl_demo_use' }); }
  }
  Object.keys(inp).forEach(function (k) { inp[k].addEventListener('input', function () { update(true); }); });
  if (reset) reset.addEventListener('click', function () { Object.keys(inp).forEach(function (k) { inp[k].value = DEF[k]; }); update(false); });
  update(false);
})();
