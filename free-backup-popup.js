/* Free Back-E backup software offer: one-time popup for every page. */
(function () {
  var FILE = 'downloads/Back-E-Setup-1_1_1.exe';
  var KEY = 'pgi_backup_offer';          // localStorage: {"d": dismissedAt, "c": claimed}
  var HIDE_DAYS = 14;                    // after "No thanks", wait this long before asking again
  var DELAY_MS = 8000;                   // show after 8 seconds on the page
  var root = null, lastFocus = null, shown = false, timer = null;

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage blocked: fine */ } }
  function suppressed() {
    if (/[?&]nopopup\b/.test(location.search)) return true;
    var s = read();
    if (s.c) return true;
    return !!(s.d && Date.now() - s.d < HIDE_DAYS * 864e5);
  }

  var css = '\
.bo-back{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(14,12,40,.62);opacity:0;transition:opacity .25s}\
.bo-back.in{opacity:1}\
.bo-box{position:relative;width:min(460px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:var(--ink,#14122b);border-top:6px solid var(--blue,#3519df);padding:30px 28px 24px;box-shadow:0 24px 70px rgba(14,12,40,.35);transform:translateY(14px);transition:transform .25s}\
.bo-back.in .bo-box{transform:none}\
.bo-x{position:absolute;top:8px;right:8px;width:40px;height:40px;display:grid;place-items:center;border:0;background:transparent;color:inherit;font-size:26px;line-height:1;cursor:pointer;border-radius:50%}\
.bo-x:hover{background:var(--tint,#f0effd)}\
.bo-tag{display:inline-block;margin:0 0 12px;padding:4px 12px;border-radius:999px;background:var(--blue,#3519df);color:#fff;font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}\
.bo-box h2{margin:0 0 10px;font-size:clamp(1.5rem,5vw,1.85rem);line-height:1.15}\
.bo-box p{margin:0 0 16px;color:var(--muted,#4b4968);line-height:1.5}\
.bo-facts{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 20px;padding:12px 0;border-block:1px solid var(--line,#dedcf0);list-style:none;font-size:.92rem;font-weight:600}\
.bo-facts li::before{content:"\\2713";margin-right:6px;color:var(--blue,#3519df)}\
.bo-acts{display:flex;flex-direction:column;gap:10px}\
.bo-acts .btn{width:100%;justify-content:center;text-align:center}\
.bo-no{align-self:center;margin-top:4px;padding:8px 12px;border:0;background:none;color:var(--muted,#4b4968);font:inherit;font-size:.92rem;text-decoration:underline;cursor:pointer}\
.bo-thanks{display:none}\
.bo-box.done .bo-main{display:none}\
.bo-box.done .bo-thanks{display:block}\
@media (prefers-reduced-motion:reduce){.bo-back,.bo-box{transition:none}}';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = el('div', 'bo-back'); root.hidden = true;
    var box = el('div', 'bo-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'bo-title');
    var x = el('button', 'bo-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', function () { close(true); });

    var main = el('div', 'bo-main');
    main.appendChild(el('span', 'bo-tag', 'Free for life'));
    var h = el('h2', '', 'Get Back-E backup software free, for life'); h.id = 'bo-title'; main.appendChild(h);
    main.appendChild(el('p', '', 'Back-E is the backup and recovery manager from Pan Global Infotech. Download it today and use it free, for life. No subscription and no renewal.'));
    var ul = el('ul', 'bo-facts'); ['Free lifetime licence', 'For Windows PCs', 'Version 1.1.1 \u00b7 64 MB'].forEach(function (t) { ul.appendChild(el('li', '', t)); }); main.appendChild(ul);
    var acts = el('div', 'bo-acts');
    var dl = el('a', 'btn btn-primary', 'Download Back-E free'); dl.href = FILE; dl.setAttribute('download', ''); dl.setAttribute('data-track', 'backup_download');
    dl.addEventListener('click', function () { write({ c: 1 }); box.classList.add('done'); var t = box.querySelector('.bo-done-btn'); if (t) t.focus(); });
    var wa = el('a', 'btn btn-outline', 'Need help? Message us on WhatsApp'); wa.href = 'https://wa.me/917021478955?text=' + encodeURIComponent('Hello Pan Global Infotech, I would like help with the free Back-E backup software.'); wa.target = '_blank'; wa.rel = 'noopener'; wa.setAttribute('data-track', 'whatsapp_click');
    var no = el('button', 'bo-no', 'No thanks'); no.type = 'button'; no.addEventListener('click', function () { close(true); });
    acts.appendChild(dl); acts.appendChild(wa); acts.appendChild(no); main.appendChild(acts);

    var thanks = el('div', 'bo-thanks');
    var th = el('h2', '', 'Your download has started'); thanks.appendChild(th);
    thanks.appendChild(el('p', '', 'Open the file when it finishes and follow the setup steps. If the download does not start, use the button below. Call +91 70214 78955 if you need a hand.'));
    var again = el('a', 'btn btn-primary', 'Download again'); again.href = FILE; again.setAttribute('download', ''); thanks.appendChild(again);
    var done = el('button', 'bo-no bo-done-btn', 'Close'); done.type = 'button'; done.addEventListener('click', function () { close(false); }); thanks.appendChild(done);

    box.appendChild(x); box.appendChild(main); box.appendChild(thanks); root.appendChild(box); document.body.appendChild(root);
    root.addEventListener('mousedown', function (e) { if (e.target === root) close(true); });
  }

  function focusables() { return Array.prototype.filter.call(root.querySelectorAll('a[href],button'), function (n) { return n.offsetParent !== null; }); }
  function onKey(e) {
    if (e.key === 'Escape') { close(true); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open() {
    if (shown || suppressed()) return;
    if (!root) build();
    shown = true; lastFocus = document.activeElement;
    root.hidden = false; void root.offsetWidth; root.classList.add('in');
    document.addEventListener('keydown', onKey);
    var f = root.querySelector('.bo-acts .btn'); if (f) f.focus();
  }
  function close(remember) {
    if (!root || root.hidden) return;
    if (remember && !read().c) write({ d: Date.now() });
    root.classList.remove('in'); document.removeEventListener('keydown', onKey);
    setTimeout(function () { root.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* ignore */ }
  }

  function start() {
    if (suppressed()) return;
    timer = setTimeout(open, DELAY_MS);
    // Desktop: also offer when the pointer heads for the browser bar (leaving the page).
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0 && document.readyState === 'complete') { clearTimeout(timer); open(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.pgiBackupOffer = { open: function () { shown = false; var s = read(); delete s.d; write(s); open(); } };
})();
