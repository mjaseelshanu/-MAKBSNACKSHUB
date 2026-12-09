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
})();
