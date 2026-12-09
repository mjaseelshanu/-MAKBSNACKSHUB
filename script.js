/* MAKB Snacks Hub – main script */
(function () {
  'use strict';

  // ---- CONFIG ----
  // WhatsApp number in international format, digits only (taken from your screenshot – please verify).
  var WHATSAPP_NUMBER = '919605088073';
  var ORDER_TEXT = 'Hello MAKB Snacks Hub, I would like to place a wholesale order.';

  var header = document.getElementById('header');
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('nav');
  var toTop = document.getElementById('toTop');

  // ---- WhatsApp ordering ----
  document.querySelectorAll('.whatsapp-order').forEach(function (el) {
    var product = el.getAttribute('data-product');
    var text = product
      ? 'Hello MAKB Snacks Hub, I would like to order: ' + product + '.'
      : ORDER_TEXT;
    el.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    el.target = '_blank';
    el.rel = 'noopener';
  });

  // ---- Mobile menu ----
  function closeMenu() {
    nav.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  // Tap on the dimmed area outside the drawer closes it
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });
  // Leaving the mobile layout (rotate / resize) must not leave the page scroll-locked
  window.addEventListener('resize', function () { if (window.innerWidth > 820) closeMenu(); });

  // ---- Scroll: sticky header, to-top, active link ----
  var links = document.querySelectorAll('.nav-link');
  var sections = Array.prototype.map.call(links, function (l) {
    return document.querySelector(l.getAttribute('href'));
  });
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    toTop.classList.toggle('show', y > 600);
    var current = 0;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top <= 120) current = i;
    });
    links.forEach(function (l, i) { l.classList.toggle('active', i === current); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ---- Hero photo on phones: a sharper portrait crop, with the tea cup centred horizontally ----
  var PHONE = window.matchMedia('(max-width: 600px)');
  function heroGeo() {   // size of the hero image file + where the cup rim sits in it
    return PHONE.matches ? { W: 1000, H: 885, X: 500, Y: 692 } : { W: 1920, H: 885, X: 845, Y: 692 };
  }
  function heroOffsets(w, h) {
    var g = heroGeo(), sc = Math.max(w / g.W, h / g.H);
    return { g: g, sc: sc,
      ox: PHONE.matches ? (w / 2 - g.X * sc) : (w - g.W * sc) / 2,   // phones: cup at horizontal centre
      oy: (h - g.H * sc) / 2 };
  }
  function centreHeroCup() {
    var bg = document.querySelector('.hero-bg');
    if (!bg) return;
    if (!PHONE.matches) { bg.style.backgroundPosition = ''; return; }
    bg.style.backgroundPosition = heroOffsets(bg.offsetWidth, bg.offsetHeight).ox + 'px 50%, center';
  }
  centreHeroCup();
  window.addEventListener('resize', centreHeroCup);

  // ---- Scroll animation: progress bar + hero parallax/fade ----
  (function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var hero = document.querySelector('.hero');
    var heroBg = document.querySelector('.hero-bg');
    var heroContent = document.querySelector('.hero-content');
    var steamLayer = null;
    var ticking = false;
    function frame() {
      ticking = false;
      if (!steamLayer) steamLayer = document.querySelector('.hero-steam');
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      if (reduce || !hero) return;
      var h = hero.offsetHeight;
      var p = Math.min(Math.max(y, 0), h);
      var par = PHONE.matches ? 0 : p * 0.12;
      if (heroBg) heroBg.style.translate = '0 ' + par + 'px';
      if (steamLayer) steamLayer.style.translate = '0 ' + par + 'px';
      if (heroContent) {
        heroContent.style.translate = '0 ' + (-p * 0.18) + 'px';
        heroContent.style.opacity = String(Math.max(1 - p / (h * 0.75), 0));
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    frame();
  })();

  // ---- Reveal on scroll ----
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // ---- Counters ----
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, target = +el.dataset.target, dur = 1800, start = null;
      function step(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / dur, 1);
        el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step); else el.textContent = target;
      }
      requestAnimationFrame(step);
      cio.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.counter').forEach(function (c) { cio.observe(c); });

  // ---- Enquiry form validation ----
  var form = document.getElementById('enquiryForm');
  var status = document.getElementById('formStatus');
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your name.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address.'; },
    message: function (v) { return v.trim().length >= 10 ? '' : 'Message should be at least 10 characters.'; },
    mobile: function (v) { return /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a valid 10-digit mobile number.'; }
  };
  function check(input) {
    var msg = rules[input.name](input.value);
    input.classList.toggle('invalid', !!msg);
    input.setAttribute('aria-invalid', !!msg);
    input.parentNode.querySelector('.error').textContent = msg;
    return !msg;
  }
  var fields = form.querySelectorAll('input, textarea');
  fields.forEach(function (f) {
    f.addEventListener('blur', function () { check(f); });
    f.addEventListener('input', function () { if (f.classList.contains('invalid')) check(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    fields.forEach(function (f) { if (!check(f)) ok = false; });
    status.className = 'form-status';
    if (!ok) { status.textContent = 'Please correct the highlighted fields.'; return; }

    /* NO BACKEND: this site has no server to store enquiries.
       Valid enquiries are forwarded to your WhatsApp so you actually receive them.
       To receive them by email instead, connect a service such as Formspree or
       Web3Forms and POST the form data to its endpoint here. */
    var d = new FormData(form);
    var text = 'New enquiry from website\nName: ' + d.get('name') + '\nEmail: ' + d.get('email') +
      '\nMobile: ' + d.get('mobile') + '\nMessage: ' + d.get('message');
    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    status.textContent = 'Thank you! Opening WhatsApp to send your enquiry.';
    status.classList.add('ok');
    form.reset();
  });

  // ---- Hero animation: word-by-word heading + tea steam rising from the cup ----
  (function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var h1 = document.querySelector('.hero h1');
    var hero = document.querySelector('.hero');
    if (!h1 || !hero || reduce) return;
    var n = 0;
    function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var outer = document.createElement('span'); outer.className = 'hw';
            var inner = document.createElement('span'); inner.className = 'hw-in';
            inner.style.animationDelay = (0.35 + n * 0.12) + 's'; n++;
            inner.textContent = part; outer.appendChild(inner); frag.appendChild(outer);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) { wrap(c); }
      });
    }
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    wrap(h1);
    // Tea steam: rises from the cup in hero.jpg (1920x885, cup rim at about 845,692)
    var heroBg = hero.querySelector('.hero-bg');
    var layer = document.createElement('div');
    layer.className = 'hero-steam'; layer.setAttribute('aria-hidden', 'true');
    var steam = document.createElement('div'); steam.className = 'steam';
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0';
    // Phones: cheaper filter (fewer noise octaves, no animated noise) so scrolling stays smooth
    var small = window.matchMedia && window.matchMedia('(max-width: 820px)').matches;
    svg.innerHTML = '<filter id="steamFx" x="-80%" y="-10%" width="260%" height="130%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.007 0.016" numOctaves="' + (small ? 1 : 3) + '" seed="7" result="n">' +
      (small ? '' : '<animate attributeName="baseFrequency" dur="16s" values="0.007 0.016;0.010 0.022;0.007 0.016" repeatCount="indefinite"/>') +
      '</feTurbulence>' +
      '<feDisplacementMap id="steamDisp" in="SourceGraphic" in2="n" scale="90" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feGaussianBlur in="d" stdDeviation="2.5"/></filter>';
    document.body.appendChild(svg);
    var WISPS = [[-0.12, 0], [0.1, 1.1], [-0.02, 2.2], [0.16, 3.3], [-0.18, 4.4], [0.04, 5.5]];
    if (small) WISPS = WISPS.slice(0, 4);
    WISPS.forEach(function (w) {
      var puff = document.createElement('i');
      puff.style.cssText = '--ox:' + w[0] + 'em;animation-delay:' + (-w[1]) + 's;';
      steam.appendChild(puff);
    });
    layer.appendChild(steam);
    hero.querySelector('.hero-overlay').appendChild(layer);
    function place() {
      var w = layer.offsetWidth, h = layer.offsetHeight;
      var o = heroOffsets(w, h), sc = o.sc, ox = o.ox, oy = o.oy;
      layer.style.setProperty('--u', (sc * 100) + 'px');
      var disp = document.getElementById('steamDisp'); if (disp) disp.setAttribute('scale', String(Math.round(sc * 85)));
      steam.style.left = (o.g.X * sc + ox) + 'px';
      steam.style.top = (o.g.Y * sc + oy) + 'px';
    }
    place();
    window.addEventListener('resize', place);
  })();
})();
