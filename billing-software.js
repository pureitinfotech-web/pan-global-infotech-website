/**
 * BILL-E PRODUCT PAGE — interactions
 * (navigation, AOS and footer year are handled by the shared script.js)
 * Settings live in bill-e-config.js
 */
(function () {
  'use strict';

  var CFG = window.BILLE_CONFIG || {};
  var WA_NUMBER = CFG.whatsappNumber || '917021478955';
  var WA_MESSAGE = CFG.whatsappMessage || '';
  var PAGE_URL = CFG.pageUrl || window.location.href;

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- Keep "Products" highlighted (script.js clears active links on scroll) ---------- */
    var productsLink = document.querySelector('.has-dropdown > .nav-link');
    function keepActive() { if (productsLink) productsLink.classList.add('active'); }
    window.addEventListener('scroll', keepActive, { passive: true });

    /* ---------- WhatsApp links: pre-filled message ---------- */
    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.setAttribute('href', waLink(WA_MESSAGE));
    });

    /* ---------- Buttons that pre-fill the enquiry message ---------- */
    var msgBox = document.getElementById('eqMessage');
    document.querySelectorAll('[data-prefill]').forEach(function (a) {
      a.addEventListener('click', function () {
        if (msgBox && !msgBox.value.trim()) msgBox.value = a.getAttribute('data-prefill');
      });
    });

    /* ---------- Hero: nothing else needed (image shows itself when it loads) ---------- */

    /* ---------- Screenshot gallery + lightbox ---------- */
    var shots = Array.prototype.slice.call(document.querySelectorAll('#gallery .bs-shot'));
    shots.forEach(function (btn) {
      var img = btn.querySelector('img.shot');
      function ok() { img.classList.add('loaded'); btn.classList.add('has-img'); }
      function fail() { img.remove(); }
      if (img.complete && img.naturalWidth > 0) ok();
      else {
        img.addEventListener('load', ok);
        img.addEventListener('error', fail);
      }
    });

    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var current = -1;

    function available() { return shots.filter(function (b) { return b.classList.contains('has-img'); }); }

    function openAt(btn) {
      var list = available();
      current = list.indexOf(btn);
      if (current < 0) return;
      var im = btn.querySelector('img.shot');
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      lbCap.textContent = btn.getAttribute('data-caption') || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      document.getElementById('lbClose').focus();
    }
    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      lbImg.src = '';
    }
    function step(d) {
      var list = available();
      if (!list.length) return;
      current = (current + d + list.length) % list.length;
      openAt(list[current]);
    }

    shots.forEach(function (btn) {
      btn.addEventListener('click', function () { if (btn.classList.contains('has-img')) openAt(btn); });
    });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function () { step(-1); });
    document.getElementById('lbNext').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    /* ---------- Video (YouTube lite embed or uploaded file) ---------- */
    var box = document.getElementById('videoBox');
    var ytId = (CFG.youtubeVideoId || '').trim();
    var file = (CFG.videoFile || '').trim();
    if (box && ytId) {
      box.innerHTML =
        '<img class="poster" src="https://i.ytimg.com/vi/' + encodeURIComponent(ytId) + '/hqdefault.jpg" alt="Bill-E software demonstration video thumbnail" loading="lazy">' +
        '<button type="button" class="bs-play" aria-label="Play demonstration video"><svg class="bs-icon bs-icon-fill"><use href="#i-play"/></svg></button>';
      box.querySelector('.bs-play').addEventListener('click', function () {
        box.innerHTML =
          '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) +
          '?autoplay=1&rel=0" title="Bill-E Windows Billing Software demonstration" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      });
    } else if (box && file) {
      box.innerHTML = '<video controls preload="metadata" playsinline poster="assets/bill-e-logo-480.png"><source src="' + esc(file) + '"></video>';
    }

    /* ---------- Pricing (from config) ---------- */
    var grid = document.getElementById('pricingGrid');
    var plans = (CFG.pricing && CFG.pricing.plans) || [];
    if (grid && plans.length) {
      grid.innerHTML = plans.map(function (p) {
        var feats = (p.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
        return '<div class="bs-plan' + (p.popular ? ' popular' : '') + '">' +
          (p.popular ? '<span class="tag">Most Popular</span>' : '') +
          '<h3>' + esc(p.name || '') + '</h3>' +
          '<div class="price">' + esc(p.price || '') + '</div>' +
          '<span class="period">' + esc(p.period || '') + '</span>' +
          (feats ? '<ul>' + feats + '</ul>' : '') +
          '<div class="bs-plan-actions">' +
          '<a href="#enquiry" class="btn btn-primary" data-prefill="I would like a quote for the Bill-E ' + esc(p.name || '') + ' plan.">Get a Quote</a>' +
          '</div></div>';
      }).join('') +
      '<div class="bs-plan-actions" style="grid-column:1/-1;justify-content:center">' +
        '<a href="#enquiry" class="btn btn-accent" data-prefill="I would like to request a free demo of Bill-E Windows Billing Software.">Request Free Demo</a>' +
        '<a href="' + waLink(WA_MESSAGE) + '" class="btn btn-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp Us</a>' +
      '</div>';
      grid.querySelectorAll('[data-prefill]').forEach(function (a) {
        a.addEventListener('click', function () {
          if (msgBox && !msgBox.value.trim()) msgBox.value = a.getAttribute('data-prefill');
        });
      });
    }

    /* ---------- Share ---------- */
    var shareText = 'Bill-E – Windows Billing Software by Pan Global Infotech: GST billing, inventory, purchases, sales and reports.';
    var shareWa = document.getElementById('shareWa');
    if (shareWa) shareWa.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + PAGE_URL));

    var shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (navigator.share) {
          navigator.share({ title: 'Windows Billing Software – Pan Global Infotech', text: shareText, url: PAGE_URL }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(PAGE_URL).then(function () { toast('Page link copied!'); }, function () { toast(PAGE_URL); });
        } else {
          toast(PAGE_URL);
        }
      });
    }

    /* ---------- Enquiry form ---------- */
    var form = document.getElementById('enquiryForm');
    var feedback = document.getElementById('eqFeedback');
    var submitBtn = document.getElementById('eqSubmit');

    function setErr(id, text) {
      var el = document.getElementById(id);
      var msg = document.querySelector('.error-msg[data-for="' + id + '"]');
      if (msg) msg.textContent = text || '';
      if (el) el.classList.toggle('invalid', !!text);
    }

    function validate() {
      var ok = true;
      var v = function (id) { return document.getElementById(id).value.trim(); };

      var name = v('eqName');
      if (name.length < 2) { setErr('eqName', 'Please enter your name.'); ok = false; } else setErr('eqName');

      var biz = v('eqBusiness');
      if (biz.length < 2) { setErr('eqBusiness', 'Please enter your business name.'); ok = false; } else setErr('eqBusiness');

      var digits = v('eqPhone').replace(/[\s\-()]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) { setErr('eqPhone', 'Enter a valid 10-digit Indian mobile number.'); ok = false; } else setErr('eqPhone');

      var email = v('eqEmail');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr('eqEmail', 'Please enter a valid email address.'); ok = false; } else setErr('eqEmail');

      if (!v('eqType')) { setErr('eqType', 'Please select your business type.'); ok = false; } else setErr('eqType');
      if (!v('eqUsers')) { setErr('eqUsers', 'Please select the number of users.'); ok = false; } else setErr('eqUsers');

      var m = document.getElementById('eqMessage').value;
      if (m.length > 1000) { setErr('eqMessage', 'Message is too long (max 1000 characters).'); ok = false; } else setErr('eqMessage');

      return ok;
    }

    if (form) {
      form.addEventListener('input', function (e) {
        if (e.target && e.target.id) setErr(e.target.id);
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate()) {
          var first = form.querySelector('.invalid');
          if (first) first.focus();
          return;
        }

        var data = {
          name: form.name.value.trim(),
          business: form.business.value.trim(),
          phone: form.phone.value.trim(),
          email: form.email.value.trim(),
          businessType: form.businessType.value,
          users: form.users.value,
          message: form.message.value.trim(),
          product: 'Bill-E Windows Billing Software',
          page: PAGE_URL,
          submittedAt: new Date().toISOString()
        };

        var text = 'Hello Pan Global Infotech, I am interested in your Windows Billing Software.\n\n' +
          '*Name:* ' + data.name + '\n' +
          '*Business:* ' + data.business + '\n' +
          '*Mobile:* ' + data.phone + '\n' +
          '*Email:* ' + data.email + '\n' +
          '*Business Type:* ' + data.businessType + '\n' +
          '*Users:* ' + data.users +
          (data.message ? '\n*Message:* ' + data.message : '') +
          '\n\nPlease share the features, pricing and demo details.';

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';

        var send = CFG.formEndpoint
          ? fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
              .then(function (r) { if (!r.ok) throw new Error('bad status'); })
          : Promise.resolve();

        send.then(function () {
          feedback.className = 'form-feedback success';
          feedback.innerHTML = '<strong>Thank you, ' + esc(data.name) + '!</strong> Your enquiry is ready. ' +
            'If WhatsApp did not open, <a href="' + waLink(text) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700">tap here to send it on WhatsApp</a>. ' +
            'We will contact you on <strong>' + esc(data.phone) + '</strong>.';
          form.reset();
          window.open(waLink(text), '_blank', 'noopener');
        }).catch(function () {
          feedback.className = 'form-feedback error';
          feedback.innerHTML = 'Sorry, we could not send your enquiry. Please <a href="' + waLink(text) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700">send it on WhatsApp</a> or call +91 7021478955.';
        }).then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request Free Demo';
          feedback.classList.remove('hidden');
          feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    }
  });
})();
