(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* top bar: hides on scroll down, returns on scroll up; mobile menu sheet */
  var bar = document.querySelector('.bar'), sheet = document.getElementById('sheet'), mb = document.querySelector('.menu-btn'), lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    bar.classList.toggle('scrolled', y > 40);
    bar.classList.toggle('hide', y > lastY && y > 300 && !sheet.classList.contains('open'));
    lastY = y;
  }, { passive: true });
  function setMenu(open) { sheet.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false'); mb.textContent = open ? 'Close' : 'Menu'; }
  mb.addEventListener('click', function () { setMenu(!sheet.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) { setMenu(false); mb.focus(); } });
  var here = location.pathname.split('/').pop() || 'index.html';
  [].forEach.call(document.querySelectorAll('.links a, .sheet a'), function (a) { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

  /* hero: one block that reacts to the pointer, clicks and holds */
  var stage = document.getElementById('stage');
  if (stage && !reduce) {
    var chars = [];
    [].forEach.call(stage.querySelectorAll('.big .line'), function (line) {
      var t = line.textContent; line.textContent = ''; line.setAttribute('aria-label', t);
      t.split('').forEach(function (c) {
        var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.setAttribute('aria-hidden', 'true');
        line.appendChild(s); chars.push({ el: s, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 });
      });
    });
    var sparks = stage.querySelector('.sparks'), px = -9999, py = -9999, inside = false, held = false, t0 = performance.now(), mood = 0;
    var gx = 72, gy = 26, tgx = 72, tgy = 26;
    function measure() { chars.forEach(function (c) { var r = c.el.getBoundingClientRect(); c.cx = r.left + r.width / 2 - c.x; c.cy = r.top + r.height / 2 - c.y + window.scrollY; }); }
    measure(); window.addEventListener('resize', measure); document.fonts && document.fonts.ready.then(measure);
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect(); px = e.clientX; py = e.clientY + window.scrollY; inside = true;
      tgx = (e.clientX - r.left) / r.width * 100; tgy = (e.clientY - r.top) / r.height * 100;
      stage.style.setProperty('--ry', ((tgx - 50) / 50 * 5).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (-(tgy - 50) / 50 * 4).toFixed(2) + 'deg');
      if (held || Math.random() < .25) trail(e.clientX - r.left, e.clientY - r.top);
    });
    stage.addEventListener('pointerleave', function () { inside = false; held = false; stage.style.setProperty('--rx', '0deg'); stage.style.setProperty('--ry', '0deg'); stage.style.setProperty('--glow', 1); });
    stage.addEventListener('pointerdown', function (e) { held = true; stage.style.setProperty('--glow', 1.6); var r = stage.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top, 16); });
    window.addEventListener('pointerup', function () { if (held) { held = false; stage.style.setProperty('--glow', 1); mood = (mood + 1) % 4; stage.dataset.mood = mood; chars.forEach(function (c) { c.vr += (Math.random() - .5) * 40; c.vy -= Math.random() * 30; }); } });
    function trail(x, y) {
      var d = document.createElement('span'); d.className = 'trail'; d.style.left = x + 'px'; d.style.top = y + 'px'; sparks.appendChild(d);
      d.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(0)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = function () { d.remove(); };
    }
    function burst(x, y, n) {
      for (var i = 0; i < n; i++) {
        var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'star');
        s.innerHTML = '<path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/>';
        s.style.left = (x - 11) + 'px'; s.style.top = (y - 11) + 'px'; sparks.appendChild(s);
        var ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 260, sc = .4 + Math.random() * 1.4;
        s.animate([{ transform: 'translate(0,0) scale(0) rotate(0deg)', opacity: 1 },
                   { transform: 'translate(' + Math.cos(ang) * dist + 'px,' + Math.sin(ang) * dist + 'px) scale(' + sc + ') rotate(' + (Math.random() * 540 - 270) + 'deg)', opacity: 0 }],
                  { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
      }
    }
    (function loop(now) {
      var t = (now - t0) / 1000, R = held ? 420 : 240;
      if (!inside) { tgx = 72 + Math.sin(t * .4) * 12; tgy = 26 + Math.cos(t * .5) * 10; }
      gx += (tgx - gx) * .08; gy += (tgy - gy) * .08;
      stage.style.setProperty('--px', gx.toFixed(2) + '%'); stage.style.setProperty('--py', gy.toFixed(2) + '%');
      chars.forEach(function (c, i) {
        var fx = 0, fy = 0, fr = 0;
        if (inside) {
          var dx = c.cx + c.x - px, dy = c.cy + c.y - py, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < R) { var f = (R - d) / R; fx = dx / d * f * (held ? 9 : 5); fy = dy / d * f * (held ? 9 : 5); fr = (dx > 0 ? 1 : -1) * f * 3; }
        } else { fy = Math.sin(t * 2 + i * .45) * .35; }
        c.vx = (c.vx + fx - c.x * .06) * .82; c.vy = (c.vy + fy - c.y * .06) * .82; c.vr = (c.vr + fr - c.r * .08) * .8;
        c.x += c.vx; c.y += c.vy; c.r += c.vr;
        c.el.style.setProperty('--x', c.x.toFixed(1) + 'px'); c.el.style.setProperty('--y', c.y.toFixed(1) + 'px'); c.el.style.setProperty('--r', c.r.toFixed(1) + 'deg');
      });
      requestAnimationFrame(loop);
    })(t0);
  }

  /* theme toggle label */
  var tts = [].slice.call(document.querySelectorAll('.theme-toggle'));
  function label() { var d = document.documentElement.getAttribute('data-theme') === 'dark'; tts.forEach(function (b) { b.textContent = d ? 'Light mode' : 'Dark mode'; }); }
  label();
  tts.forEach(function (b, i) {
    if (i > 0) b.addEventListener('click', function () {
      var root = document.documentElement, t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch (e) {}
    });
    b.addEventListener('click', function () { setTimeout(label, 0); });
  });

  /* scroll reveal */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  [].forEach.call(document.querySelectorAll('.reveal'), function (el) { io ? io.observe(el) : el.classList.add('in'); });

  /* magnetic hover on tiles */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    [].forEach.call(document.querySelectorAll('.tile .media, .work-item'), function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 14 + 'px');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 14 + 'px');
      });
      el.addEventListener('mouseleave', function () { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
    });
  }

  /* page transition: colour cells cover, then lift on the next page */
  var wipe = document.querySelector('.wipe');
  if (wipe && !reduce) {
    try {
      if (sessionStorage.getItem('wipe') === '1') {
        sessionStorage.removeItem('wipe');
        wipe.classList.add('cover', 'instant');
        requestAnimationFrame(function () { requestAnimationFrame(function () { wipe.classList.remove('instant'); wipe.classList.add('out'); wipe.classList.remove('cover'); }); });
      }
    } catch (e) {}
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var href = a.getAttribute('href') || '';
      if (!/\.html(#.*)?$/.test(href) || href.indexOf('://') > -1) return;
      e.preventDefault();
      try { sessionStorage.setItem('wipe', '1'); } catch (err) {}
      wipe.classList.remove('out'); wipe.classList.add('cover');
      setTimeout(function () { location.href = href; }, 560);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) wipe.classList.remove('cover'); });
  }

  /* lightbox */
  var lb = document.getElementById('lb');
  if (lb) {
    var items = [].slice.call(document.querySelectorAll('.work-item')), img = lb.querySelector('img'), cap = lb.querySelector('figcaption'), i = 0, opener = null;
    function show(n) {
      i = (n + items.length) % items.length;
      var it = items[i];
      img.src = it.dataset.full; img.alt = it.querySelector('img').alt;
      cap.textContent = it.dataset.caption + '  ·  ' + (i + 1) + ' / ' + items.length;
    }
    function close() { lb.hidden = true; img.removeAttribute('src'); document.body.style.overflow = ''; if (opener) opener.focus(); }
    items.forEach(function (it, n) { it.addEventListener('click', function () { opener = it; show(n); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }

  /* contact form: opens the email app, same as Bold */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cf-name').value.trim();
      var email = document.getElementById('cf-email').value.trim();
      var message = document.getElementById('cf-message').value.trim();
      var subject = encodeURIComponent(form.elements.kind.value + ' inquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n' + name + ' (' + email + ')');
      document.getElementById('cf-status').hidden = false;
      window.location.href = 'mailto:ellshaffey@outlook.com?subject=' + subject + '&body=' + body;
    });
    var copy = document.getElementById('cf-copy');
    if (copy) copy.addEventListener('click', function () {
      navigator.clipboard.writeText('ellshaffey@outlook.com').then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'ellshaffey@outlook.com'; });
    });
  }
})();
