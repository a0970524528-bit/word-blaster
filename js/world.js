// 2D 畫面層：俯視地圖。學生切到 2D 時、和老師的搭檔畫面共用。
(function (g) {
  const A = g.EAA, E = g.EAC, { W, H, cell, optAt, BOSS_AT } = E, bg = {};
  const posOf = p => { const c = cell(p.at), w = A.where(p.place, p.prep, p); return { x: c.x + w.x, y: c.y + w.y, s: w.s * (A.SY[p.size] || 1), up: w.clip || w.front ? 54 : 38 }; };
  const mid = p => { const o = posOf(p); return { x: o.x, y: o.y - o.up * o.s }; };
  // v：{R, me, rival, bubble, pop, aim, fog, ping, spy, t}
  function fit(cw, ch, top, bottom) { const k = Math.min(cw / W, (ch - top - bottom) / H); return { k, x: (cw - W * k) / 2, y: top + Math.max(0, (ch - top - bottom - H * k) / 2) }; }
  const zoomed = () => Math.min(innerWidth, innerHeight) < 560;
  const tri = (c, x, y, a, s, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(26 * s, 0); c.lineTo(-14 * s, -20 * s); c.lineTo(-14 * s, 20 * s); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = '#26324a'; c.stroke(); c.restore(); };
  function guide(c, v, t) { const g = v.guide, up = Math.sin(t * 6) * 9; c.save(); c.shadowColor = '#ffd34d'; c.shadowBlur = 24; tri(c, g.x, g.y - 84 + up, Math.PI / 2, 1.5, '#ffd34d'); if (v.way && v.me && Math.hypot(g.x - v.me.x, g.y - v.me.y) > 190) { const a = Math.atan2(g.y - v.me.y + 30, g.x - v.me.x); tri(c, v.me.x + Math.cos(a) * 78, v.me.y - 34 + Math.sin(a) * 78, a, .9, '#ffd34d'); } c.restore(); }
  function arena(c, v, t) {
    const b = v.b, q = b.q; c.save(); c.translate(BOSS_AT.x + (b.shake > 0 ? Math.sin(t * 60) * 8 : 0), BOSS_AT.y); A.boss(c, b.id, b.id === 'gorbo' ? 1.05 : 1.15, t); c.restore();
    if (!zoomed()) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.roundRect(W / 2 - 190, 14, 380, 26, 13); c.fill(); for (let i = 0; i < b.max; i++) { const w = 372 / b.max; c.fillStyle = i < b.hp ? '#e5484d' : '#c6d4e6'; c.beginPath(); c.roundRect(W / 2 - 186 + i * w + 2, 18, w - 4, 18, 8); c.fill(); } }
    if (q && q.options) q.options.forEach((o, i) => { const p = optAt(q, i); c.save(); c.translate(p.x, p.y);
      if (q.kind !== 'dir') { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(-104, -140, 216, 222, 24); c.fill(); }
      if (q.kind === 'spot') { const w = A.where(o.place, o.prep, {}), dx = o.prep === 'near' ? -30 : 0; c.translate(dx, 10); A.spot(c, { place: o.place, n: o.n }, null, t); const y = o.prep === 'in' ? { car: -44, bus: -58, house: -36, shop: -36, box: -56, park: -34 }[o.place] : o.prep === 'under' ? (o.place === 'tree' ? -22 : -24) : w.y - 24; c.translate(o.prep === 'in' ? 0 : w.x * (o.prep === 'near' ? .82 : 1), o.prep === 'near' ? 26 : y); if (o.prep === 'under' && o.place !== 'tree' || o.prep === 'in' && (o.place === 'car' || o.place === 'bus')) c.scale(.7, .7); A.puff(c, t + i); }
      else if (q.kind === 'look') { c.translate(o.item === 'dog' || o.item === 'cat' ? -18 : 0, 50); { const z = zoomed() ? 1.5 : 1.18; c.scale(z, z); } A.person(c, { type: o.type, size: o.size, look: b.looks[i], items: { [o.item]: { color: o.color } } }, t + i); }
      else { c.scale(1.5, 1.5); A.puff(c, t + i); }
      c.restore(); if (q.key === i || q.good === i) { c.strokeStyle = '#1f8a55'; c.lineWidth = 9; c.beginPath(); if (q.kind === 'dir') c.arc(p.x, p.y, 62, 0, 7); else c.roundRect(p.x - 104, p.y - 140, 216, 222, 24); c.stroke(); } });
    (b.hits || []).forEach(h => { const k = 1 - h.t / h.T; c.fillStyle = 'rgba(229,72,77,.28)'; c.strokeStyle = '#e5484d'; c.lineWidth = 6; c.beginPath(); c.arc(h.x, h.y, h.r, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(229,72,77,.6)'; c.beginPath(); c.arc(h.x, h.y, h.r * k, 0, 7); c.fill(); });
  }
  function draw(c, v, f, t) {
    c.save(); c.translate(f.x, f.y); c.scale(f.k, f.k); c.beginPath(); c.roundRect(0, 0, W, H, 26); c.clip();
    if (!bg[v.R.map]) { const b = bg[v.R.map] = document.createElement('canvas'); b.width = W; b.height = H; A.ground(b.getContext('2d'), W, H, v.R.map); } c.drawImage(bg[v.R.map], 0, 0);
    const who = {}; if (v.b) arena(c, v, t); v.R.people.forEach(p => who[p.at] = p); const list = (v.b ? [] : v.R.places).map((pl, i) => ({ y: cell(i).y, f: () => { const p = who[i], o = cell(i); c.save(); c.translate(o.x, o.y); A.spot(c, pl, p && !(v.gone === p.id) ? p : null, t + i); c.restore(); } }));
    if (v.me) list.push({ y: v.me.y, f: () => { c.save(); c.translate(v.me.x, v.me.y); A.agent(c, t, v.me.moving, v.me.face || 1, A.SKINS[v.skin || 0]); c.restore(); } });
    if (v.rival && !v.b) list.push({ y: v.rival.y, f: () => { c.save(); c.translate(v.rival.x, v.rival.y); A.robot(c, t, v.rival.on); c.restore(); } });
    list.sort((a, b) => a.y - b.y).forEach(x => x.f());
    if (v.mark) { c.strokeStyle = '#ffd34d'; c.lineWidth = 10; c.beginPath(); c.ellipse(v.mark.x, v.mark.y, 46 + Math.sin(t * 5) * 5, 24, 0, 0, 7); c.stroke(); }
    if (!v.b) v.R.people.forEach(p => { if (v.gone === p.id) return; const m = mid(p); if (v.lock === p.id) { c.setLineDash([9, 7]); c.lineDashOffset = -t * 30; c.strokeStyle = '#e5484d'; c.lineWidth = 4; c.beginPath(); c.arc(m.x, m.y, 40, 0, 7); c.stroke(); c.setLineDash([]); } if (v.asked && v.asked.includes(p.id)) { c.fillStyle = '#26324a'; c.beginPath(); c.arc(m.x + 26, m.y - 38, 11, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(m.x + 21, m.y - 38); c.lineTo(m.x + 25, m.y - 34); c.lineTo(m.x + 31, m.y - 42); c.stroke(); } if (v.hint && v.hint.includes(p.id)) { c.strokeStyle = '#1f8a55'; c.lineWidth = 7; c.beginPath(); c.arc(m.x, m.y, 46 + Math.sin(t * 5) * 4, 0, 7); c.stroke(); } if (v.spy && p.id === v.R.spyId) { c.strokeStyle = '#8447e0'; c.lineWidth = 6; c.beginPath(); c.arc(m.x, m.y, 48, 0, 7); c.stroke(); } });
    if (v.bubble) { const b = v.bubble, x = b.x0 + (b.x1 - b.x0) * b.p, y = b.y0 + (b.y1 - b.y0) * b.p; c.globalAlpha = .8; c.fillStyle = A.hue(A.SKINS[v.skin || 0], t); c.beginPath(); c.arc(x, y, 12 + 26 * b.p, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
    if (v.gone != null && !v.b) { const m = mid(v.R.people[v.gone]); c.save(); c.translate(m.x, m.y - 6); A.monster(c, v.R.map + 1, 1.25, t); c.strokeStyle = A.hue(A.SKINS[v.skin || 0], t); c.lineWidth = 5; c.beginPath(); c.arc(0, -4, 62, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.restore(); }
    if (v.ping) { const k = (t * 1.4) % 1; c.strokeStyle = '#e5484d'; c.lineWidth = 6; c.globalAlpha = 1 - k; c.beginPath(); c.arc(v.ping.x, v.ping.y, 14 + k * 40, 0, 7); c.stroke(); c.globalAlpha = 1; c.fillStyle = '#e5484d'; c.beginPath(); c.arc(v.ping.x, v.ping.y, 9, 0, 7); c.fill(); }
    if (v.guide) guide(c, v, t);
    if (v.cover && v.me) { c.strokeStyle = '#4fa3ff'; c.lineWidth = 5; c.globalAlpha = .7; c.beginPath(); c.arc(v.me.x, v.me.y - 36, 54, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (v.fog && v.me && !v.b) { const R = 215, G = c.createRadialGradient(v.me.x, v.me.y - 30, R * .72, v.me.x, v.me.y - 30, R); G.addColorStop(0, 'rgba(24,34,56,0)'); G.addColorStop(1, 'rgba(24,34,56,1)'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (v.ping) { const d = Math.atan2(v.ping.y - v.me.y, v.ping.x - v.me.x); c.save(); c.translate(v.me.x + Math.cos(d) * 150, v.me.y - 30 + Math.sin(d) * 150); c.rotate(d); c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(24, 0); c.lineTo(-12, -17); c.lineTo(-12, 17); c.fill(); c.restore(); } }
    c.restore();
  }
  function create(cv) { // 和 3D 一樣的介面
    const c = cv.getContext('2d'); let f = null, w = 0, h = 0, tp = 0, zoom = false;
    return { name: '2D', level: 9, lower: () => false, dir: (x, y) => [x, y], info: () => ({}),
      resize(top) { const d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); tp = top; zoom = Math.min(w, h) < 560; f = fit(w, h, top + 6, h > w ? h * .3 : 6); },
      draw(v, t) { // 手機：放大，鏡頭跟著主角走，人才看得清楚、點得到
        if (zoom && !(v.b && w > h)) { const k = v.b ? Math.min((h - tp - 12) / H, w / 690) : Math.max((h - tp) / H, .6), mid = (m, p, a) => W2(a - p * k, m, a, k), W2 = (o, m) => o; const cx = w / 2, cy = v.b ? 0 : (tp + h) / 2 - (v.panel ? h * .22 : 0), px = v.b ? W / 2 : v.me.x, lim = (o, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, o)); f = { k, x: v.b ? cx - px * k : lim(cx - px * k, w - W * k, 0), y: v.b ? tp + 6 : v.panel ? cy - v.me.y * k : lim(cy - v.me.y * k, h - H * k - 90, tp + 6) }; } else if (zoom) { const k = Math.min((h - 54) / 670, w / 1180); f = { k, x: w / 2 - W / 2 * k, y: 50 - 130 * k }; }
        c.clearRect(0, 0, w, h); draw(c, v, f, t); },
      where(k, i, v) { const p = k === 'person' ? mid(v.R.people[i]) : k === 'opt' ? optAt(v.b.q, i) : { x: k, y: i }; return [f.x + p.x * f.k, f.y + p.y * f.k]; },
      pick(px, py, v) { const x = (px - f.x) / f.k, y = (py - f.y) / f.k; if (v.b && !v.b.hits) { const q = v.b.q; if (!q) return {}; const i = q.options.findIndex((o, i) => { const p = optAt(q, i); return q.kind === 'dir' ? Math.hypot(p.x - x, p.y - y) < 85 : Math.abs(p.x - x) < 112 && y > p.y - 150 && y < p.y + 95; }); return i < 0 ? {} : { opt: i }; } if (!v.b) { const n = v.R.people.map(p => { const m = mid(p); return { p, d: Math.hypot(m.x - x, m.y - y) }; }).sort((a, b) => a.d - b.d)[0]; if (n && n.d < Math.max(44, 30 / f.k)) return { person: n.p.id }; const gd = v.guide; if (gd && gd.id != null && Math.hypot(gd.x - x, gd.y - 84 - y) < Math.max(40, 28 / f.k)) return { person: gd.id }; } return x > 0 && x < W && y > 0 && y < H ? { x, y } : {}; } };
  }
  g.EAW = { W, H, cell, posOf, mid, fit, draw, create };
})(window);
