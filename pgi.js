/* Pan Global Infotech. Behaviour for every page. Settings live in site-config.js and bill-e-config.js. */
(function () {
  'use strict';
  var cfg = window.PGI_CONFIG || {};
  var WA = cfg.whatsappNumber || '917021478955';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); };

  /* Analytics: loads only when an ID is set in site-config.js */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  if (cfg.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    load('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.gtmId));
  } else if (cfg.ga4Id) {
    load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id));
    gtag('js', new Date()); gtag('config', cfg.ga4Id);
  }
  function track(name, params) {
    if (cfg.ga4Id && !cfg.gtmId) gtag('event', name, params || {});
    else window.dataLayer.push(Object.assign({ event: name }, params));
  }

  /* Navigation */
  var nav = $('.nav'), menuBtn = $('.menu-btn'), drops = $$('.nav details');
  function closeDrops(except) { drops.forEach(function (d) { if (d !== except) d.open = false; }); }
  function setMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; }
  if (nav && menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    drops.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) closeDrops(d); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = drops.filter(function (d) { return d.open; })[0];
      if (open) { open.open = false; $('summary', open).focus(); }
      else if (nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav')) closeDrops();
    var t = e.target.closest('[data-track]');
    if (t) track(t.getAttribute('data-track'), { link_url: t.getAttribute('href') || '' });
  });

  $$('.year').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  /* Open or closed, always worked out in Mumbai time */
  var now = $('.now');
  if (now) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var mins = +p.hour * 60 + +p.minute, day = p.weekday;
    var open = day !== 'Sun' && mins >= 570 && mins < 1230;
    now.classList.toggle('open', open);
    $('span', now).textContent = open ? 'Open now, until 8:30 PM'
      : day !== 'Sun' && mins < 570 ? 'Opens today at 9:30 AM'
      : day === 'Sat' || day === 'Sun' ? 'Closed now, opens Monday at 9:30 AM' : 'Closed now, opens tomorrow at 9:30 AM';
  }

  /* Job card: pick a fault, get safe first steps and a ready message */
  var job = $('#job');
  if (job) {
    var faults = {
      power: ['will not turn on', 'Try the original charger in a different socket. Unplug everything else, hold the power button for 15 seconds, then try once more.', 'Charging circuit, power and display, down to board level.'],
      wet: ['got wet', 'Switch it off, unplug the charger and do not try to power it on. Bring it in as soon as you can.', 'We open it, inspect the board and clean it. Sooner is better.'],
      slow: ['is slow or freezing', 'Copy your important files somewhere safe while it still runs.', 'Drive health, memory and heat, and whether an SSD or RAM upgrade is worth it for your model.'],
      data: ['has a failing drive and I need the data', 'Stop using it. Switching a failing drive on again and again can make things worse.', 'The type and extent of the failure, before we quote for a recovery attempt.'],
      parts: ['needs a screen, keyboard or battery', 'Note the model number from the label underneath. If the battery looks swollen, stop using and charging it.', 'Whether the right part is available for your model, and the price.'],
      net: ['- our office network is down', 'Check that the router has power and restart it once. Note whether it affects one computer or everyone.', 'Router, switches, cabling, Wi-Fi and firewall, remotely or on site.']
    };
    var showFault = function () {
      var k = $('input:checked', job).value, f = faults[k];
      $('#job-first').textContent = f[1];
      $('#job-check').textContent = f[2];
      $('#job-send').href = wa(k === 'net'
        ? 'Hello Pan Global Infotech, our office network is down. Please let me know how soon you can help.'
        : 'Hello Pan Global Infotech, my computer ' + f[0] + '. Please let me know how to proceed.');
    };
    job.addEventListener('change', showFault);
    showFault();
  }

  /* Office planner: simple arithmetic, sent as an enquiry */
  var plan = $('#plan');
  if (plan) {
    var drawPlan = function () {
      var n = +$('#people').value, on = function (id) { return $('#' + id).checked; };
      $('#people-n').textContent = n;
      var printers = on('p-print') ? Math.ceil(n / 15) : 0, cams = on('p-cctv') ? Math.max(2, Math.ceil(n / 8)) : 0;
      var aps = Math.ceil(n / 25), srv = on('p-server') ? 1 : 0;
      var ports = Math.ceil((n + printers + cams + aps + srv) * 1.2), left = ports, sw = [];
      while (left > 48) { sw.push(48); left -= 48; }
      sw.push([8, 16, 24, 48].filter(function (s) { return s >= left; })[0]);
      var counts = {}; sw.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
      var rows = [['Laptops or desktops', n]];
      Object.keys(counts).sort(function (a, b) { return b - a; }).forEach(function (s) { rows.push([s + '-port network switch', counts[s]]); });
      rows.push(['Router or firewall', 1], ['Wi-Fi access points', aps]);
      if (printers) rows.push(['Office printers', printers]);
      if (cams) rows.push(['CCTV cameras', cams]);
      if (srv) rows.push(['File server or NAS with backup', 1]);
      if (on('p-ms')) rows.push(['Microsoft 365 licences', n]);
      if (on('p-bill')) rows.push(['Bill-E billing software', 'Demo']);
      if (on('p-amc')) rows.push(['Maintenance contract (AMC)', 'Yearly']);
      var ul = $('#plan-list'); ul.textContent = '';
      rows.forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
        a.textContent = r[0]; b.textContent = r[1]; li.append(a, b); ul.append(li);
      });
      $('#plan-send').href = wa('Hello Pan Global Infotech, I am setting up an office for ' + n + ' people. Please quote for:\n' +
        rows.map(function (r) { return '- ' + r[0] + ': ' + r[1]; }).join('\n'));
    };
    plan.addEventListener('input', drawPlan);
    drawPlan();
  }

  /* Bill-E screen tabs */
  var tabs = $$('[role=tab]');
  if (tabs.length) {
    var shot = $('#shot'), cap = $('#shot-cap');
    var pick = function (t, focus) {
      tabs.forEach(function (x) { var s = x === t; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; });
      shot.src = t.dataset.src; shot.alt = 'Bill-E: ' + t.textContent + ' screen'; cap.textContent = t.dataset.cap;
      $('#shot-panel').setAttribute('aria-labelledby', t.id);
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  }

  /* Full-size screenshots */
  var viewer = $('.viewer');
  if (viewer) {
    $$('.shots button').forEach(function (b) {
      b.addEventListener('click', function () {
        var im = $('img', b); $('img', viewer).src = im.src; $('img', viewer).alt = im.alt;
        $('span', viewer).textContent = b.textContent.trim(); viewer.showModal();
      });
    });
    viewer.addEventListener('click', function (e) { if (e.target === viewer || e.target.closest('button')) viewer.close(); });
  }

  /* Bill-E video and prices appear once they are filled in bill-e-config.js */
  var be = window.BILLE_CONFIG;
  if (be) {
    var vid = $('#video');
    if (vid && (be.youtubeVideoId || be.videoFile)) {
      var v = document.createElement(be.youtubeVideoId ? 'iframe' : 'video');
      v.className = 'video';
      if (be.youtubeVideoId) { v.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(be.youtubeVideoId); v.allowFullscreen = true; v.title = 'Bill-E demo video'; v.loading = 'lazy'; }
      else { v.src = be.videoFile; v.controls = true; v.preload = 'none'; }
      $('.container', vid).append(v); vid.hidden = false;
    }
    var plans = (be.pricing && be.pricing.plans) || [], pl = $('#plans');
    if (pl && plans.length) {
      plans.forEach(function (x) {
        var d = document.createElement('div'), h = document.createElement('h3'), s = document.createElement('strong'), per = document.createElement('p'), u = document.createElement('ul');
        h.textContent = x.name; s.textContent = x.price; per.textContent = x.period || '';
        (x.features || []).forEach(function (f) { var li = document.createElement('li'); li.textContent = f; u.append(li); });
        d.append(h, s, per, u); pl.append(d);
      });
      pl.hidden = false;
    }
  }

  /* Enquiry forms */
  $$('form.pg-form').forEach(function (form) {
    var fb = $('.pg-feedback', form), f = form.elements;
    function err(input, msg) {
      if (!input) return;
      var w = input.closest('.pg-field'); $('.pg-err', w).textContent = msg || '';
      w.classList.toggle('invalid', !!msg);
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
    var checks = {
      name: function (v) { return v.trim().length < 2 && 'Please enter your name.'; },
      phone: function (v) { return !/^[6-9]\d{9}$/.test(v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '')) && 'Enter a 10-digit Indian mobile number.'; },
      email: function (v) { return v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && 'Check the email address, or leave it blank.'; },
      topic: function (v) { return !v && 'Please choose an option.'; }
    };
    function check(k) { var i = f[k], m = i && checks[k](i.value); err(i, m || ''); return !m; }
    Object.keys(checks).forEach(function (k) {
      if (f[k]) f[k].addEventListener('change', function () { check(k); });
    });
    function show(isErr, text, url) {
      fb.hidden = false; fb.className = 'pg-full pg-feedback' + (isErr ? ' error' : ''); fb.textContent = '';
      var t = document.createElement('div'); t.textContent = text; fb.append(t);
      if (url) {
        var a = document.createElement('a'); a.className = 'btn btn-whatsapp'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'Send on WhatsApp'; a.setAttribute('data-track', 'whatsapp_click'); fb.append(a);
      }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Object.keys(checks).filter(function (k) { return f[k] && !check(k); });
      var noConsent = f.consent && !f.consent.checked;
      if (f.consent) err(f.consent, noConsent ? 'Please tick this so we can contact you.' : '');
      if (bad.length || noConsent) { (bad.length ? f[bad[0]] : f.consent).focus(); return; }
      if (f.website.value) { show(false, 'Thank you.'); return; }
      var val = function (k) { return f[k] ? f[k].value.trim() : ''; };
      var data = { name: val('name'), business: val('business'), phone: val('phone'), email: val('email'), topic: val('topic'), users: val('users'), message: val('message'), page: location.href, form: form.getAttribute('data-form-kind'), consent: 'yes' };
      var url = wa(['Hello Pan Global Infotech, I am ' + data.name + (data.business ? ' from ' + data.business : '') + '.',
        'Enquiry: ' + data.topic, data.users && 'Users: ' + data.users, 'Mobile: ' + data.phone, data.email && 'Email: ' + data.email, data.message && 'Details: ' + data.message].filter(Boolean).join('\n'));
      var ev = /demo/i.test(data.topic + data.form) ? 'demo_request' : 'service_enquiry';
      if (!cfg.formEndpoint) {
        track(ev, { topic: data.topic });
        show(false, 'One step left. Your message is ready in WhatsApp: press send there so it reaches us. If WhatsApp did not open, use the button below.', url);
        window.open(url, '_blank', 'noopener');
        return;
      }
      var btn = $('button[type=submit]', form); btn.disabled = true;
      var body = Object.assign({ subject: 'Website enquiry: ' + data.topic }, data);
      if (cfg.formAccessKey) body.access_key = cfg.formAccessKey;
      fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); track(ev, { topic: data.topic }); form.reset(); show(false, 'Thank you, ' + data.name + '. Your enquiry has been sent. We will contact you during business hours.'); })
        .catch(function () { show(true, 'The form could not be sent. Send the same enquiry on WhatsApp, or call +91 7021478955.', url); })
        .finally(function () { btn.disabled = false; });
    });
  });
})();
