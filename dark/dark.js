(() => {
const $ = id => document.getElementById(id), B = document.body, ASSETS = '';
const S = WORK.sectors, clients = [];
S.forEach((s, si) => { s.n = s.clients.reduce((a, c) => a + c.items.length, 0); s.clients.forEach(c => { c.s = s; c.si = si; c.hash = s.key + '-' + c.id; clients.push(c); }); });
clients.forEach(c => c.also = clients.filter(d => d !== c && d.name === c.name));
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 860 && innerWidth < innerHeight;
let picked = -1, view = 'intro';

/* ---------- letters and ovals ---------- */
function reveal(el, text, step = .028) {
  el.setAttribute('aria-label', text);
  let i = 0; el.innerHTML = text.split(' ').map(w => '<span style="white-space:nowrap" aria-hidden="true">' + [...w].map(c => `<span class="ltr" style="--d:${(i++ * step).toFixed(3)}s">${esc(c)}</span>`).join('') + '</span>').join(' ');
}
function oval(el, px = 12, py = 5) {
  const w = el.offsetWidth, h = el.offsetHeight; if (!w) return;
  let s = el.querySelector(':scope>.oval'); if (s && s.dataset.w == w) return; if (s) s.remove();
  const r = (el.textContent.length * 37 % 10) / 10, x0 = -px, x1 = w + px, y0 = -py + h * .06, y1 = h * .94 + py, my = h / 2, j = 2 + r * 3;
  el.insertAdjacentHTML('beforeend', `<svg class="oval" data-w="${w}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path pathLength="1" d="M${w * (.42 + r * .2)} ${y0 - j}C${w * .12} ${y0 - 1} ${x0} ${my - h * .3} ${x0} ${my + 1}S${w * .2} ${y1 + 1} ${w * .52} ${y1}S${x1 + 2} ${my + h * .34} ${x1} ${my - 1}S${w * .72} ${y0 - 1} ${w * (.3 - r * .1)} ${y0 + j * .6}"/></svg>`);
}
const ovals = root => root.querySelectorAll('.ov,.go,.skills li').forEach(e => oval(e, e.className === 'go' ? 4 : e.className === 'ov' ? 8 : 14));

/* ---------- emblem: six petals, one per sector ---------- */
const petal = (R, k) => `M0 0A${R * k} ${R * k} 0 0 1 0 ${-R}A${R * k} ${R * k} 0 0 1 0 0`;
$('mini').innerHTML = S.map((_, i) => `<path transform="rotate(${i * 60})" d="${petal(12, .66)}"/>`).join('');
$('rose').innerHTML = `<svg viewBox="${small() ? -168 : -150} -118 ${small() ? 336 : 300} 236"><defs><radialGradient id="pg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="80"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".62"/></radialGradient></defs>` + S.map((s, i) => {
  const a = (i * 60 - 90) * Math.PI / 180, c = Math.cos(a), y = Math.sin(a), side = Math.abs(c) > .1;
  const lab = s.name.split(' & '), lx = c * 88, ly = y * 92 + (y < -.9 ? -4 : y > .9 ? 11 : 3);
  return `<g class="petal" role="button" tabindex="0" aria-pressed="false" data-i="${i}" aria-label="${esc(s.name)}, ${s.n} pieces"><path class="hit" transform="rotate(${i * 60})" d="M0 -14L-32 -44L-40 -112H40L32 -44Z"/><path class="shape" transform="rotate(${i * 60})" d="${petal(80, .66)}"/><text x="${c * 47}" y="${y * 47 + 4}">${i + 1}</text><text class="lab" x="${lx}" y="${ly}" style="text-anchor:${side ? (c > 0 ? 'start' : 'end') : 'middle'}">${esc(s.name)}</text></g>`;
}).join('') + '</svg>';
const petals = [...document.querySelectorAll('.petal')], HINT = 'Select a sector or enter to see everything';
function pick(i, quiet) { picked = i; petals.forEach((p, k) => p.setAttribute('aria-pressed', k === i)); if (!quiet) reveal($('hint'), i < 0 ? HINT : `${S[i].name}, ${S[i].n} pieces`); light(); }
petals.forEach((p, i) => { p.onclick = () => pick(picked === i ? -1 : i); p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.onclick(); } }; });
$('go').onclick = () => { focusOn = picked; location.hash = 'tree'; };

/* ---------- the tree ---------- */
const world = $('world'), CWS = [390, 306, 306, 390, 350, 330], order = [[3, 2], [0, 3], [2, 1], [1, 5], [4, 2], [5, 1]], parts = S.map(() => []);
let WW = 0, WH = 0, focusOn = -1, rootX = 0; const secPos = [], lines = S.map(() => []), dots = S.map(() => []);
(function build() {
  let h = '', x = 120; const TOP = 356, [AW, AH] = WORK.atlas, jig = [0, 58, 22, 80, 10];
  const tile = (it, w, ht, X, Y, c, i, dl) => { const [ax, ay, aw, ah] = it[5], kx = w / aw, ky = ht / ah;
    return `<button type="button" class="node" tabindex="${i === 1 ? 0 : -1}" data-c="${clients.indexOf(c)}" data-i="${i}" data-s="${c.si}" aria-label="${esc(c.name + ', ' + it[3])}" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${ht.toFixed(1)}px;background-size:${(AW * kx).toFixed(2)}px ${(AH * ky).toFixed(2)}px;background-position:${(-ax * kx).toFixed(2)}px ${(-ay * ky).toFixed(2)}px;--dl:${dl}s"></button>`; };
  /* sizes for one client: every image keeps its own shape */
  const plan = (c, cw) => {
    const box = (it, w, h) => { const k = Math.min(w / it[1], h / it[2]); return [it[1] * k, it[2] * k]; };
    const [w, ht] = box(c.items[0], cw * .52, 132), kids = c.items.slice(1).filter(i => i[5]), rows = [];
    for (let q = 0; q < kids.length; q += 3) { const r = kids.slice(q, q + 3), sum = r.reduce((a, i) => a + i[1] / i[2], 0), k = Math.min(86, (cw - 46 - (r.length - 1) * 16) / sum, (cw * .42) / Math.max(...r.map(i => i[1] / i[2]))); rows.push(r.map(i => [i, i[1] / i[2] * k, k])); }
    return { w, h: ht, rows, all: 28 + ht + rows.reduce((a, r) => a + 48 + r[0][2] + (r.length > 1 ? 20 : 0), 0) + 44 };
  };
  order.forEach(([si, cols]) => {
    const s = S[si], CW = CWS[si], x0 = x, mid = x0 + (cols * CW - 40) / 2; secPos[si] = { x: mid, y: 208, w: cols * CW - 40 };
    const L = (d, dl) => lines[si].push([d, dl]), busY = 298, feeds = [], fill = Array.from({ length: cols }, (_, c) => ({ h: jig[(c + si) % 5], l: [] }));
    s.clients.forEach(c => { c.plan = plan(c, CW); const f = fill.reduce((a, b) => b.h < a.h - 40 ? b : a); f.l.push(c); f.h += c.plan.all; });
    for (let c = 0; c < cols; c++) {
      const fx = x0 + c * CW; let y = TOP + jig[(c + si) % 5], lastY = 0; feeds.push(fx);
      fill[c].l.forEach((cl, r) => {
        const p = cl.plan, dl = +(.3 + (Math.abs(fx - 2100) / 2600) + r * .16).toFixed(2), X = fx + 34, Y = y + 28, cx = X + p.w / 2, my = Y + p.h / 2;
        cl.pos = { x: cx, y: my };
        h += `<span class="nm" data-s="${si}" style="left:${X}px;top:${y}px;--dl:${dl}s">${esc(cl.name)} <i>${cl.items.length}</i></span>` + tile(cl.items[0], p.w, p.h, X, Y, cl, 1, dl);
        L(`M${fx} ${my}H${X - 5}`, dl); dots[si].push([X - 5, my]); lastY = my;
        let base = Y + p.h, n = 2;
        p.rows.forEach((row, q) => {
          const by = base + 24, ky = base + 48, tot = row.reduce((a, k) => a + k[1], 0) + (row.length - 1) * 16; let kx = Math.min(fx + CW - 10 - tot, Math.max(fx + 14, cx - tot / 2)); const xs = [];
          L(`M${cx} ${base + 5}V${by}`, dl + .2 + q * .1);
          row.forEach(([it, w, kh], i) => { const st = row.length > 1 ? [0, 20, 8][i] : 0, mx = row.length > 1 ? kx + w / 2 : cx, left = row.length > 1 ? kx : cx - w / 2; xs.push(mx); L(`M${mx} ${by}V${ky + st - 5}`, dl + .5); dots[si].push([mx, ky + st - 5]); h += tile(it, w, kh, left, ky + st, cl, n++, dl + .45); kx += w + 16; });
          L(`M${Math.min(cx, ...xs)} ${by}H${Math.max(cx, ...xs)}`, dl + .35);
          base = ky + row[0][2] + (row.length > 1 ? 20 : 0);
        });
        y += p.all;
      });
      L(`M${fx} ${busY}V${lastY}`, .25); WH = Math.max(WH, y); secPos[si].b = Math.max(secPos[si].b || 0, y);
    }
    L(`M${Math.min(feeds[0], mid)} ${busY}H${Math.max(feeds[feeds.length - 1], mid)}`, .15); L(`M${mid} 264V${busY}`, .1);
    x += cols * CW + 90;
  });
  WW = x + 40; rootX = secPos[2].x;
  const xs = secPos.map(p => p.x), trunk = `<path class="w" pathLength="1" d="M${rootX} 92V116"/><path class="w" pathLength="1" d="M${rootX} 116H${Math.min(...xs)}"/><path class="w" pathLength="1" d="M${rootX} 116H${Math.max(...xs)}"/>` + xs.map(v => `<path class="w" pathLength="1" d="M${v} 116V152"/>`).join('');
  h = `<svg width="${WW}" height="${WH}" aria-hidden="true">${trunk}${S.map((_, i) => `<g data-s="${i}">${lines[i].map(([d, dl]) => `<path class="w" pathLength="1" d="${d}" style="--dl:${(+dl).toFixed(2)}s"/>`).join('')}${dots[i].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4"/>`).join('')}</g>`).join('')}<g id="arcs"></g></svg><span class="rootn" style="left:${rootX}px;top:58px">SHAFEY</span>`
    + S.map((s, i) => `<button type="button" class="sec" data-s="${i}" data-sec="${i}" style="left:${secPos[i].x}px;top:208px"><span>${esc(s.name)}<small>${s.n} pieces</small></span><svg class="oval" viewBox="0 0 200 112" aria-hidden="true"><ellipse cx="100" cy="56" rx="98" ry="54"/></svg></button>`).join('') + h;
  world.style.width = WW + 'px'; world.style.height = WH + 'px'; world.innerHTML = h;
})();
function light() { world.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('off', picked >= 0 && +e.dataset.s !== picked)); }

const cam = { x: rootX, y: 480, z: 1, tx: rootX, ty: 480, tz: 1, rx: 0, ry: 0, trx: 0, try_: 0 };
const minZ = () => Math.max(.1, Math.min((innerWidth - 60) / WW, (innerHeight - 110) / WH));
function clamp() { cam.tz = Math.min(1.8, Math.max(minZ(), cam.tz)); const hx = innerWidth / 2 / cam.tz, hy = innerHeight / 2 / cam.tz, e = 90, t = 76 / cam.tz, keep = (v, a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v)); cam.tx = keep(cam.tx, hx - e, WW - hx + e); const low = Math.max(700, ...secPos.filter(p => Math.abs(p.x - cam.tx) < p.w / 2 + 70).map(p => p.b)); cam.ty = keep(cam.ty, hy - t, hx * 2 > WW ? WH - hy + e : Math.max(hy - t, low - hy + e)); }
function fly(i) { const p = i < 0 ? null : secPos[i]; cam.tz = small() ? .66 : p ? Math.min(1, Math.max(.62, innerWidth * .88 / p.w)) : Math.min(1.05, Math.max(.6, innerWidth / 1760)); cam.tx = p ? p.x : rootX; cam.ty = innerHeight / 2 / cam.tz + (p ? 135 - 76 / cam.tz : -70); clamp(); }
(function tick() {
  requestAnimationFrame(tick); if (view !== 'tree') return;
  const e = calm ? 1 : .11; ['x', 'y', 'z'].forEach(k => cam[k] += (cam['t' + k] - cam[k]) * e); cam.rx += (cam.trx - cam.rx) * .05; cam.ry += (cam.try_ - cam.ry) * .05;
  world.style.transform = `translate(${innerWidth / 2}px,${innerHeight / 2}px) rotateX(${cam.rx.toFixed(3)}deg) rotateY(${cam.ry.toFixed(3)}deg) scale(${cam.z.toFixed(4)}) translate(${-cam.x.toFixed(2)}px,${-cam.y.toFixed(2)}px)`;
})();
const tree = $('v-tree'), pts = new Map(); let moved = 0, vx = 0, vy = 0, pinch = 0;
const hush = () => $('tip').classList.add('gone'); let told = 0;
tree.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; vx = vy = 0; pinch = 0; hush(); });
addEventListener('pointermove', e => {
  if (view !== 'tree') return;
  if (e.pointerType === 'mouse' && !calm) { cam.try_ = (e.clientX / innerWidth - .5) * 7; cam.trx = -(e.clientY / innerHeight - .5) * 6; }
  const p = pts.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
  if (moved > 6) tree.classList.add('drag');
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.tz *= d / pinch; pinch = d; }
  const n = pts.size; cam.tx -= dx / cam.z / n; cam.ty -= dy / cam.z / n; vx = dx; vy = dy; clamp();
});
const up = e => { if (!pts.delete(e.pointerId)) return; pinch = 0; tree.classList.remove('drag'); if (!pts.size && moved > 6) { cam.tx -= vx * 9 / cam.z; cam.ty -= vy * 9 / cam.z; clamp(); } };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
tree.addEventListener('dragstart', e => e.preventDefault());
tree.addEventListener('wheel', e => { e.preventDefault(); hush(); if (e.ctrlKey || e.metaKey) cam.tz *= Math.exp(-e.deltaY * .01); else { cam.tx += (e.shiftKey ? e.deltaY : e.deltaX) / cam.z; cam.ty += (e.shiftKey ? 0 : e.deltaY) / cam.z; } clamp(); }, { passive: false });
$('zin').onclick = () => { cam.tz *= 1.35; clamp(); }; $('zout').onclick = () => { cam.tz /= 1.35; clamp(); };
world.addEventListener('click', e => {
  if (moved > 6) return; const n = e.target.closest('.node'), s = e.target.closest('.sec');
  if (n) { const c = clients[n.dataset.c]; location.hash = c.hash; }
  else if (s) { const i = +s.dataset.sec; pick(picked === i ? -1 : i, true); fly(i); }
});
world.addEventListener('focusin', e => { const n = e.target; if (!n.matches(':focus-visible') || !n.style.left) return; cam.tx = parseFloat(n.style.left) + 50; cam.ty = parseFloat(n.style.top) + 60; clamp(); hush(); });
/* the same client elsewhere in the tree */
const arcs = $('arcs');
world.addEventListener('pointerover', e => { const n = e.target.closest('.node'); if (!n) { arcs.innerHTML = ''; return; } const c = clients[n.dataset.c]; arcs.innerHTML = c.also.map(d => { const a = c.pos, b = d.pos, mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - Math.abs(a.x - b.x) * .16; return `<path class="link" d="M${a.x} ${a.y}Q${mx} ${my} ${b.x} ${b.y}"/><circle cx="${b.x}" cy="${b.y}" r="6"/>`; }).join(''); });

/* ---------- a client, piece by piece ---------- */
let cur = null, at = 0, busy = 0, zoomed = false;
const top = () => Math.max(innerHeight * .125, 72), tall = () => Math.min(innerHeight * .69, innerHeight - top() - 70);
const src = it => ASSETS + it[0], cv = $('v-client'), plate = $('plate');
function frameFor(it, title) {
  const W = innerWidth, H = innerHeight, r = it[1] / it[2];
  if (title && small()) { const h = Math.max(H * .5, W * .5 / r); return [W / 2, H * .5 - h, h * r, h]; }
  if (title) { const h = Math.max(H, W * .5 / r); return [W / 2, (H - h) / 2, h * r, h]; }
  let x, y, w, h;
  if (zoomed) { x = W * .02; y = H * .02; w = W * .96; h = H * .96; }
  else if (small()) { x = 18; y = 84; w = W - 36; h = H - 84 - 300; }
  else { x = W * .41; y = top(); w = W * .59 - Math.max(W * .024, 18) - 20; h = tall(); }
  const k = Math.min(w / it[1], h / it[2]), fw = it[1] * k, fh = it[2] * k;
  return [x + (w - fw) / 2, y + (h - fh) / 2, fw, fh];
}
function place(now, fresh) { const it = cur.items[Math.max(0, at - 1)], r = frameFor(it, !at); if (!fresh) GL.rect(r, now); Object.assign(plate.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); plate.hidden = !at; return r; }
/* every piece at once, as large as the space allows, none cropped */
const all = $('all'), thumb = it => ASSETS + it[0].replace('/full/', '/thumb/');
function lay() {
  const W = innerWidth, H = innerHeight, m = small(), g = m ? 7 : 14;
  const b = m ? [18, 84, W - 36, H - 84 - 322] : [W * .41, top(), W * .59 - Math.max(W * .024, 18) - 20, tall()], ar = cur.items.map(i => i[1] / i[2]);
  const fits = h => { let x = 0, rows = 1; for (const a of ar) { const w = Math.floor(a * h); if (w > b[2]) return false; if (x && x + g + w > b[2]) { rows++; x = w; } else x += (x ? g : 0) + w; } return rows * h + (rows - 1) * g <= b[3]; };
  let lo = 20, hi = b[3]; while (hi - lo > .5) { const h = (lo + hi) / 2; fits(h) ? lo = h : hi = h; }
  Object.assign(all.style, { left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 1 + 'px', height: b[3] + 'px', gap: g + 'px' });
  [...all.children].forEach((e, i) => { e.style.width = Math.floor(ar[i] * lo) + 'px'; e.style.height = lo + 'px'; });
}
const links = () => (cur.also.length ? 'Also in ' + cur.also.map(d => `<a class="ov" href="#${d.hash}">${esc(d.s.name)}</a>`).join(' &nbsp;and&nbsp; ') + '. ' : '') + '<br>Back to <a class="ov" href="#tree">the tree</a>';
const nextClient = () => { const l = cur.s.clients; return l[(l.indexOf(cur) + 1) % l.length]; };
function slide(i) {
  if (view !== 'client') return;
  at = i; mark(0); zoomed = false; B.classList.remove('zoomed'); busy = performance.now() + 950;
  const n = cur.items.length, it = cur.items[Math.max(0, i - 1)];
  cv.classList.toggle('isTitle', !i); all.inert = !!i; cv.classList.toggle('solo', n === 1);
  cv.classList.add('wait'); GL.show(src(it), frameFor(it, !i), !i, () => cv.classList.remove('wait')); place(true, true);
  $('plate-img').src = i ? src(it) : ''; if (!i) $('plate-img').removeAttribute('src'); $('plate-img').alt = it[3];
  reveal($('kick'), i ? `${cur.s.name}, ${i} of ${n}` : cur.s.name); reveal($('cname'), cur.name, .05);
  const cap = $('cap');
  if (i) { cap.innerHTML = (it[4] ? `<span class="ltr" style="--d:.45s;white-space:normal">${esc(it[4].replace(/(\w)-(\w)/g, '$1 $2'))}.</span><br>` : '') + (n > 1 ? `<button type="button" class="ov" id="back">All ${n} pieces</button>` : links()); if (n > 1) $('back').onclick = () => slide(0); }
  else { cap.innerHTML = `<span>${n} pieces, open any one. ${links()}</span>`; }
  setTimeout(() => ovals(cap), 60);
  $('next-l').textContent = i < n ? (i ? 'Next piece' : 'Begin') : nextClient() === cur ? 'Back to the tree' : nextClient().name;
  $('line').style.setProperty('--p', `calc(14px + (100% - 14px) * ${i / n})`);
  $('line').querySelectorAll('button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  const nx = cur.items[i] || (nextClient().items[0]); nx && GL.prefetch(src(nx));
}
function open(c) { cur = c; $('line').innerHTML = ['All', ...c.items].map((_, i) => `<button type="button" aria-label="${i ? 'Piece ' + i : 'All pieces'}"><span>${i || ''}</span></button>`).join(''); [...$('line').children].forEach((b, i) => b.onclick = () => slide(i)); 
  all.innerHTML = c.items.map((it, i) => `<button type="button" style="--d:${(.35 + i * .045).toFixed(2)}s" aria-label="${esc(it[3])}"><img src="${thumb(it)}" alt="" draggable="false" /></button>`).join('');
  [...all.children].forEach((b, i) => { b.onclick = () => { if (sw <= 12) slide(i + 1); }; b.onpointerenter = b.onfocus = () => { GL.prefetch(src(c.items[i])); mark(i + 1); }; b.onpointerleave = b.onblur = () => mark(0); });
  lay(); slide(c.items.length > 1 ? 0 : 1); }
const mark = k => [...$('line').children].forEach((b, i) => b.classList.toggle('hot', !!k && i === k));
function step(d) {
  if (view !== 'client' || location.hash.slice(1) !== cur.hash) return; if (performance.now() < busy) return; const n = cur.items.length;
  if (at + d > n) location.hash = nextClient() === cur ? 'tree' : nextClient().hash; else if (at + d < (n > 1 ? 0 : 1)) location.hash = 'tree'; else slide(at + d);
}
$('next').onclick = () => { busy = 0; step(1); };
plate.onclick = () => { if (sw > 12) return; zoomed = !zoomed; B.classList.toggle('zoomed', zoomed); plate.setAttribute('aria-label', zoomed ? 'Back to the story' : 'View larger'); place(); };
let sw = 0, sy = 0, sx = 0, down = false;
/* one scroll gesture moves one slide: the momentum a trackpad keeps sending afterwards is ignored until it stops, turns back or clearly speeds up again */
function flick(el, go, ready) {
  let acc = 0, wt = 0, held = false, speed = 0, peak = 0, low = 0, lastD = 0, heldAt = 0;
  el.addEventListener('wheel', e => {
    e.preventDefault(); if (e.ctrlKey) return;
    const t = e.timeStamp, gap = t - wt, d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 40 : 1); if (!d) return; wt = t;
    if (gap > 180 || d * lastD < 0) { acc = 0; held = false; speed = 0; }
    const notch = Math.abs(d) >= 100 && d === lastD && gap > 40; lastD = d;
    speed += (Math.abs(d) / Math.min(Math.max(gap, 8), 60) - speed) * .4;
    if (held) {
      peak = Math.max(peak, speed); if (low < 1e9 || speed < peak * .6) low = Math.min(low, speed);
      if (t - heldAt > 500 && (notch || (low < peak * .6 && speed > low * 2.5 + .4))) { held = false; acc = 0; } else return;
    }
    acc += d; if (Math.abs(acc) <= 40 || !ready()) return;
    go(Math.sign(acc)); acc = 0; held = true; heldAt = t; peak = speed; low = 1e9;
  }, { passive: false });
}
flick(cv, step, () => performance.now() >= busy);
cv.addEventListener('pointerdown', e => { down = true; sw = 0; sx = e.clientX; sy = e.clientY; });
addEventListener('pointerup', e => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy, d = Math.abs(dx) > Math.abs(dy) ? dx : dy; sw = Math.abs(d); if (view === 'client' && sw > 45) step(d < 0 ? 1 : -1); });
addEventListener('pointercancel', () => down = false);

/* ---------- the PDF, page by page ---------- */
const PDF = { n: 121, secs: [[1, 'Start'], [6, 'Key Visuals'], [38, 'Social Media'], [75, 'Pitching'], [90, 'Posters'], [95, 'Retouching'], [111, 'Logos & Marks'], [116, 'Packaging'], [121, 'Contact']] };
const leafSrc = n => `${ASSETS}assets/pdf/pages/${String(n).padStart(3, '0')}.webp`, sheet = $('sheet'), leafImg = $('leaf'); let pn = 1;
$('psec').innerHTML = PDF.secs.map(([p, t]) => `<button type="button" class="caps" data-p="${p}">${esc(t)}</button>`).join('');
$('prange').max = PDF.n;
function leaf(n) {
  pn = Math.max(1, Math.min(PDF.n, n)); const want = pn, k = PDF.secs.findLastIndex(s => s[0] <= pn), im = new Image();
  $('prange').value = pn; $('prange').style.setProperty('--p', (pn - 1) / (PDF.n - 1) * 100 + '%'); $('pcount').textContent = `Page ${pn} of ${PDF.n}`;
  $('pprev').disabled = pn === 1; $('pnext').disabled = pn === PDF.n;
  [...$('psec').children].forEach((b, i) => { b.toggleAttribute('aria-current', i === k); if (i === k) $('psec').scrollTo({ left: b.offsetLeft - ($('psec').clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); });
  sheet.classList.add('load'); im.src = leafSrc(pn);
  const show = () => { if (want !== pn) return; leafImg.src = im.src; leafImg.alt = `Page ${want} of the portfolio PDF, ${PDF.secs[k][1]}`; sheet.classList.remove('load'); [want + 1, want - 1, want + 2].forEach(m => { if (m > 0 && m <= PDF.n) new Image().src = leafSrc(m); }); };
  im.decode().then(show, show);
}
$('psec').onclick = e => { const b = e.target.closest('button'); if (b) leaf(+b.dataset.p); };
$('pprev').onclick = () => leaf(pn - 1); $('pnext').onclick = () => leaf(pn + 1); $('prange').oninput = e => leaf(+e.target.value);
flick($('v-preview'), d => leaf(pn + d), () => view === 'preview');
/* swipe or click a side to turn the page; pinched in, the finger moves around the page instead */
let px = null; const near = () => window.visualViewport && visualViewport.scale > 1.05;
if (window.visualViewport) visualViewport.addEventListener('resize', () => sheet.style.touchAction = near() ? 'auto' : '');
sheet.addEventListener('pointerdown', e => px = e.isPrimary && !e.button ? e.clientX : null);
sheet.addEventListener('pointercancel', () => px = null);
sheet.addEventListener('pointerup', e => { if (px === null || near()) return; const dx = e.clientX - px; px = null; if (Math.abs(dx) > 40) leaf(pn - Math.sign(dx)); else if (Math.abs(dx) < 8 && e.pointerType === 'mouse') leaf(pn + (e.clientX > innerWidth / 2 ? 1 : -1)); });

/* ---------- pages, menu, routing ---------- */
const L = [['burger-king', 52, .908], ['riyadh-airports', 41, 2.941], ['wendys', 40, 2.366], ['darah', 65, .594], ['al-yamamah', 35, 5.044], ['pizza-hut', 47, 1.189], ['medgulf', 33, 4.082], ['itel', 40, 1.583], ['kkia', 37, 4.028], ['raha', 48, 1.383], ['seyaha', 41, 2.242], ['derayah', 57, 1.1], ['oxi', 46, 1.623]];
const LN = ['Burger King', 'Riyadh Airports', 'Wendy’s', 'Darah', 'Al Yamamah University', 'Pizza Hut', 'MedGulf', 'itel', 'King Khalid International Airport', 'Raha', 'Seyaha', 'Derayah', 'Oxi'];
$('logos').innerHTML = L.map(([f, h, r], i) => `<span role="img" aria-label="${LN[i]}" style="--logo:url(${new URL(`assets/clients/${f}.svg`, document.baseURI)});--h:${h}px;--r:${r}"></span>`).join('');
$('acc').innerHTML = S.map(s => `<details><summary>${esc(s.name)}</summary><ul>${s.clients.map(c => `<li><a href="#${c.hash}"><span>${esc(c.name)}</span><span>${c.items.length}</span></a></li>`).join('')}</ul></details>`).join('');
$('q').oninput = e => { const q = e.target.value.trim().toLowerCase().replace(/’/g, "'"); $('acc').querySelectorAll('details').forEach(d => { let any = false; d.querySelectorAll('li').forEach(l => { const ok = !q || l.textContent.toLowerCase().replace(/’/g, "'").includes(q); l.hidden = !ok; any = any || ok; }); d.hidden = !any; d.open = !!q && any; }); };
const menu = $('menu'), toggle = on => { menu.classList.toggle('on', on); $('menu-btn').setAttribute('aria-expanded', on); (on ? $('menu-x') : $('menu-btn')).focus({ preventScroll: true }); };
$('menu-btn').onclick = () => toggle(true); $('menu-x').onclick = () => toggle(false);
menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
addEventListener('pointerdown', e => { if (menu.classList.contains('on') && !menu.contains(e.target)) toggle(false); });

const PAGES = ['about', 'experience', 'skills', 'contact', 'download', 'preview']; let first = true;
function route() {
  const h = location.hash.slice(1), c = clients.find(c => c.hash === h), sec = S.findIndex(s => s.key === h || (!c && h.startsWith(s.key + '-')));
  if (sec > -1 && !c) { pick(sec, true); focusOn = sec; }
  const v = c ? 'client' : PAGES.includes(h) ? h : h === 'tree' || sec > -1 ? 'tree' : 'intro', was = view;
  if (!first) B.classList.remove('booting');
  zoomed = false; B.classList.remove('zoomed');
  $('v-intro').classList.toggle('leaving', v !== 'intro');
  view = v; B.dataset.view = v; document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  if (c) { picked = -1; petals.forEach(p => p.setAttribute('aria-pressed', false)); light(); open(c); cam.tx = cam.x = c.pos.x + 60; cam.ty = cam.y = c.pos.y + 60; clamp(); }
  else GL.clear();
  if (v === 'tree') { if (was === 'intro' || sec > -1) { fly(focusOn); cam.x = cam.tx; cam.y = cam.ty; cam.z = cam.tz * (calm ? 1 : .6); } told = told || setTimeout(hush, 5200); light(); requestAnimationFrame(() => requestAnimationFrame(() => world.classList.add('live'))); }
  if (v === 'preview') leaf(pn);
  if (v === 'intro' && !first) { world.classList.remove('live'); pick(picked); }
  setTimeout(() => ovals($('v-' + v)), 120);
  document.title = (c ? c.name + ', ' : '') + 'Elshafey Ahmed'; first = false;
}
addEventListener('hashchange', route);
addEventListener('resize', () => { if (cur && view === 'client') { lay(); place(true); } ovals($('v-' + view)); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (menu.classList.contains('on')) toggle(false); else if (zoomed) plate.onclick(); else if (view === 'client' && at && cur.items.length > 1) slide(0); else if (view !== 'intro' && view !== 'tree') location.hash = 'tree'; return; }
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || menu.classList.contains('on')) return;
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], PageDown: [0, 1], PageUp: [0, -1] }[e.key]; if (!d) return;
  if (view === 'client') { e.preventDefault(); step(d[0] + d[1]); }
  if (view === 'preview') { e.preventDefault(); leaf(pn + d[0] + d[1]); }
  if (view === 'tree') { e.preventDefault(); cam.tx += d[0] * 160; cam.ty += d[1] * 160; clamp(); hush(); }
});
$('form').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target);
  location.href = 'mailto:ellshaffey@outlook.com?subject=' + encodeURIComponent(f.get('kind') + ' from ' + f.get('name')) + '&body=' + encodeURIComponent(f.get('message') + '\n\n' + f.get('name') + '\n' + f.get('email'));
  $('sent').hidden = false;
};

/* ---------- a low hum, off until asked for ---------- */
let ac, gain;
$('snd').onclick = e => {
  const on = $('snd').getAttribute('aria-pressed') !== 'true'; $('snd').setAttribute('aria-pressed', on);
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; lp.connect(gain); gain.connect(ac.destination);
    [55, 55.4, 82.4, 110.3].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = i > 1 ? 'triangle' : 'sawtooth'; o.frequency.value = f; g.gain.value = .22; l.frequency.value = .05 + i * .03; lg.gain.value = .14; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(lp); o.start(); l.start(); });
  }
  ac.resume(); gain.gain.setTargetAtTime(on ? .22 : 0, ac.currentTime, .8);
};

const bare = !location.hash || location.hash === '#start';
let seen = false; try { seen = sessionStorage.getItem('dark-intro'); sessionStorage.setItem('dark-intro', 1); } catch (e) {}
if (bare && !calm && !seen) {
  B.classList.add('booting');
  const end = () => { if (B.classList.contains('booting')) { B.classList.remove('booting'); pick(-1); ovals($('v-intro')); } };
  setTimeout(end, 3500); ['pointerdown', 'keydown', 'wheel'].forEach(t => addEventListener(t, end, { once: true, passive: true }));
} else pick(-1);
route();
})();
