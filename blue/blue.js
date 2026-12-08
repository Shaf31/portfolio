(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hanging tab menu */
  var tab = document.querySelector('.tab'), sheet = document.getElementById('sheet');
  function setMenu(open) {
    sheet.classList.toggle('open', open);
    tab.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  tab.addEventListener('click', function () { setMenu(!sheet.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) { setMenu(false); tab.focus(); } });
  document.addEventListener('click', function (e) { if (sheet.classList.contains('open') && !e.target.closest('.tab-wrap')) setMenu(false); });
  var here = location.pathname.split('/').pop() || 'index.html';
  [].forEach.call(sheet.querySelectorAll('a'), function (a) { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });

  /* theme toggle label */
  var tt = document.querySelector('.theme-toggle');
  function label() { tt.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode'; }
  if (tt) { label(); tt.addEventListener('click', function () { setTimeout(label, 0); }); }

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
