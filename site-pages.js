/* Shared behaviour: navigation, analytics events, enquiry forms */
(function () {
  var cfg = window.PGI_CONFIG || {};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  // ---- Analytics (loads only when real IDs are configured) ----
  function loadScript(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  if (cfg.gtmId) {
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.gtmId));
  } else if (cfg.ga4Id) {
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id));
    gtag('js', new Date()); gtag('config', cfg.ga4Id);
  }
  function track(name, params) {
    params = params || {};
    window.dataLayer.push(Object.assign({ event: name }, params));
    if (cfg.ga4Id && !cfg.gtmId) gtag('event', name, params);
  }
  window.pgiTrack = track;
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-track]');
    if (el) track(el.getAttribute('data-track'), { link_url: el.getAttribute('href') || '' });
  });

  document.addEventListener('DOMContentLoaded', function () {
    var y = document.getElementById('currentYear'); if (y) y.textContent = new Date().getFullYear();
    var nav = document.getElementById('navbar');
    if (nav) window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 30); });
    var tg = document.getElementById('mobileToggle'), menu = document.getElementById('navMenu');
    if (tg && menu) {
      tg.addEventListener('click', function () {
        var open = menu.classList.toggle('open'); tg.classList.toggle('active', open); tg.setAttribute('aria-expanded', open);
      });
      menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('open'); tg.classList.remove('active'); }); });
    }

    // ---- Enquiry forms ----
    var loadedAt = Date.now();
    document.querySelectorAll('form.pg-form').forEach(function (form) {
      var fb = form.querySelector('.pg-feedback');
      function setErr(input, msg) {
        var wrap = input.closest('.pg-field'); if (!wrap) return;
        var out = wrap.querySelector('.pg-err'); if (out) out.textContent = msg || '';
        wrap.classList.toggle('invalid', !!msg);
      }
      function validate() {
        var ok = true, f = form.elements;
        var name = f.name.value.trim(), phone = f.phone.value.replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, ''), email = f.email.value.trim();
        setErr(f.name, ''); setErr(f.phone, ''); setErr(f.email, ''); setErr(f.topic, ''); setErr(f.consent, '');
        if (name.length < 2) { setErr(f.name, 'Please enter your name.'); ok = false; }
        if (!/^[6-9]\d{9}$/.test(phone)) { setErr(f.phone, 'Enter a valid 10-digit Indian mobile number.'); ok = false; }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr(f.email, 'Enter a valid email address.'); ok = false; }
        if (!f.topic.value) { setErr(f.topic, 'Please choose an option.'); ok = false; }
        if (!f.consent.checked) { setErr(f.consent, 'Please tick the consent box so we can contact you.'); ok = false; }
        return ok;
      }
      function show(msg, isErr, html) {
        fb.hidden = false; fb.className = 'pg-full pg-feedback' + (isErr ? ' error' : '');
        if (html) fb.innerHTML = msg; else fb.textContent = msg;
      }
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!validate()) return;
        var f = form.elements;
        if (f.website.value) { show('Thank you. We will contact you shortly.', false); form.reset(); return; } // honeypot
        if (Date.now() - loadedAt < 2500) { show('Please take a moment to review the form and submit again.', true); return; }
        var data = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), topic: f.topic.value, message: f.message.value.trim(), page: location.href, form: form.getAttribute('data-form-kind'), consent: 'yes' };
        var evName = /demo/i.test(data.topic) ? 'demo_request' : 'service_enquiry';
        var text = 'Hello Pan Global Infotech, I am ' + data.name + '. Enquiry: ' + data.topic + '. Mobile: ' + data.phone + (data.email ? '. Email: ' + data.email : '') + (data.message ? '. Message: ' + data.message : '') + '. (Sent from ' + location.pathname + ')';
        var waUrl = 'https://wa.me/' + (cfg.whatsappNumber || '917021478955') + '?text=' + encodeURIComponent(text);
        if (cfg.formEndpoint) {
          var payload = Object.assign({}, data); if (cfg.formAccessKey) payload.access_key = cfg.formAccessKey; payload.subject = 'Website enquiry: ' + data.topic;
          var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
          fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
            .then(function (r) { if (!r.ok) throw new Error(r.status); track('form_submit', { form: data.form }); track(evName, { topic: data.topic }); show('Thank you, ' + data.name + '. Your enquiry has been sent and we will contact you during business hours.', false); form.reset(); })
            .catch(function () { show('We could not send the form. <a href="' + waUrl + '" target="_blank" rel="noopener">Send the same enquiry on WhatsApp</a> or call +91 7021478955.', true, true); })
            .finally(function () { btn.disabled = false; });
        } else {
          track('form_submit', { form: data.form }); track(evName, { topic: data.topic });
          show('Thank you, ' + data.name + '. Your enquiry is ready: <a href="' + waUrl + '" target="_blank" rel="noopener">tap here to send it on WhatsApp</a> so our team receives it instantly. You can also call +91 7021478955.', false, true);
          window.open(waUrl, '_blank', 'noopener');
          form.reset();
        }
      });
    });
  });
})();
