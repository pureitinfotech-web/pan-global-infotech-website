/* Fills the rotating "Companies we manage" strip on the home page from data/companies.json. */
(function () {
  var sec = document.getElementById('cm-strip');
  if (!sec) return;
  var track = sec.querySelector('.cm-track');

  function chip(c, dup) {
    var d = document.createElement('li'); d.className = 'cm-chip';
    if (dup) d.setAttribute('aria-hidden', 'true');
    var done = function () { d.textContent = ''; var m = document.createElement('span'); m.className = 'cm-mono'; m.setAttribute('aria-hidden', 'true'); m.textContent = (c.name.trim().charAt(0) || '?').toUpperCase(); d.appendChild(m); if (!dup) d.setAttribute('title', c.name); };
    if (!c.logo) { done(); return d; }
    var img = new Image(); img.alt = dup ? '' : c.name + ' logo'; img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = done; img.src = c.logo; d.appendChild(img); return d;
  }

  fetch('data/companies.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
    var list = (data && data.companies || []).filter(function (c) { return c && c.active !== false && typeof c.name === 'string' && c.name.trim(); });
    if (!list.length) return;
    // Repeat the list until one copy is wider than the viewport, then double it for a seamless loop.
    var reps = Math.max(1, Math.ceil(8 / list.length));
    var once = [], i, j;
    for (j = 0; j < reps; j++) for (i = 0; i < list.length; i++) once.push(list[i]);
    once.forEach(function (c) { track.appendChild(chip(c, false)); });
    once.forEach(function (c) { track.appendChild(chip(c, true)); });
    track.style.setProperty('--cm-dur', Math.max(24, once.length * 5) + 's');
    sec.hidden = false;
  }).catch(function () { /* leave the strip hidden */ });
})();
