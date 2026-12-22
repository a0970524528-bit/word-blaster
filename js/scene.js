// 畫面：黃昏的外星荒原、怪物、槍與特效。全部用程式即時畫，沒有圖片檔。
(function (g) {
  const cv = document.getElementById('cv'), c = cv.getContext('2d'); let W = 0, H = 0, bg, t = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const GUNS = [{ n: '訓練手槍', s: 0, a: '#cdd6e0', b: '#ff8a3d', w: 5 }, { n: '雙管雷射', s: 6, a: '#8fd3ff', b: '#4fb3ff', w: 4, two: 1 }, { n: '薄荷脈衝', s: 18, a: '#b7f5dd', b: '#5fe0b7', w: 9 }, { n: '烈焰砲', s: 36, a: '#ffb08a', b: '#ff5d3d', w: 13 }, { n: '星光狙擊', s: 60, a: '#ffe9a8', b: '#ffc857', w: 6, two: 1 }];
  const S = { GUNS, foes: [], boss: null, aim: { x: 0, y: 0 }, get W() { return W; }, get H() { return H; } };
  let beams = [], parts = [], shake = 0, recoil = 0, flash = 0;
  S.resize = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); S.aim = { x: W / 2, y: H * .4 }; bg = document.createElement('canvas'); bg.width = W; bg.height = H; paint(bg.getContext('2d')); };
  function paint(b) {
    const hz = H * .72, sk = b.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#23143a'); sk.addColorStop(.55, '#6b2f5c'); sk.addColorStop(.85, '#d8604a'); sk.addColorStop(1, '#ffb35c'); b.fillStyle = sk; b.fillRect(0, 0, W, H);
    let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    b.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { b.globalAlpha = .2 + R() * .6; b.beginPath(); b.arc(R() * W, R() * hz * .6, .6 + R() * 1.2, 0, 7); b.fill(); } b.globalAlpha = 1;
    const mr = Math.min(W, H) * .15; b.fillStyle = '#ffe0a3'; b.beginPath(); b.arc(W * .8, hz * .52, mr, 0, 7); b.fill(); b.fillStyle = 'rgba(216,96,74,.35)'; [[-.3, -.2, .22], [.25, .15, .3], [-.1, .45, .16]].forEach(k => { b.beginPath(); b.arc(W * .8 + k[0] * mr, hz * .52 + k[1] * mr, k[2] * mr, 0, 7); b.fill(); });
    const mesa = (y, h, col, n) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); let x = 0; b.lineTo(0, y); while (x < W) { const w = W / n * (.5 + R()), k = h * (.3 + R() * .7); b.lineTo(x + w * .12, y - k); b.lineTo(x + w * .62, y - k * (.85 + R() * .15)); b.lineTo(x + w * .78, y); x += w; b.lineTo(x, y); } b.lineTo(W, H); b.fill(); };
    mesa(hz, H * .16, '#7c3350', 6); mesa(hz + H * .03, H * .09, '#54233f', 8);
    const gd = b.createLinearGradient(0, hz, 0, H); gd.addColorStop(0, '#7a3a42'); gd.addColorStop(1, '#2a1530'); b.fillStyle = gd; b.fillRect(0, hz + H * .03, W, H);
    b.strokeStyle = 'rgba(255,190,120,.13)'; b.lineWidth = 2; for (let i = -7; i <= 7; i++) { b.beginPath(); b.moveTo(W / 2 + i * W * .05, hz + H * .03); b.lineTo(W / 2 + i * W * .24, H); b.stroke(); }
  }
  const eye = (x, y, r, look) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#22182b'; c.beginPath(); c.arc(x + look * r * .3, y + r * .15, r * .5, 0, 7); c.fill(); };
  // 五種怪物
  function monster(k, s, wob, hurt) {
    const col = ['#6fd66b', '#ff7fa8', '#59b8f0', '#b48cf2', '#ffab4a'][k % 5], dk = ['#3b9a45', '#cf4a7b', '#2b80bd', '#7d55c7', '#d4762a'][k % 5]; c.lineJoin = 'round';
    c.fillStyle = hurt ? '#fff' : col; c.strokeStyle = dk; c.lineWidth = s * .07;
    if (k % 5 === 0) { c.beginPath(); c.moveTo(-s * .8, s * .6); c.quadraticCurveTo(-s * .9, -s, 0, -s); c.quadraticCurveTo(s * .9, -s, s * .8, s * .6); for (let i = 0; i < 4; i++) c.quadraticCurveTo(s * (.6 - i * .4), s * (.95 + Math.sin(wob + i) * .08), s * (.4 - i * .4), s * .6); c.closePath(); c.fill(); c.stroke(); eye(-s * .3, -s * .25, s * .24, 0); eye(s * .3, -s * .25, s * .24, 0); }
    else if (k % 5 === 1) { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * s * .5, 0); c.quadraticCurveTo(d * s * 1.5, -s * (.7 + Math.sin(wob * 3) * .35), d * s * 1.25, s * .3); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, 0, s * .75, 0, 7); c.fill(); c.stroke(); eye(0, -s * .12, s * .38, 0); }
    else if (k % 5 === 2) { for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * s * .3, s * .2); c.quadraticCurveTo(i * s * .45 + Math.sin(wob * 2 + i) * s * .15, s * .7, i * s * .42, s * .98); c.lineWidth = s * .16; c.strokeStyle = dk; c.stroke(); } c.lineWidth = s * .07; c.beginPath(); c.ellipse(0, -s * .2, s * .9, s * .7, 0, 0, 7); c.fill(); c.stroke(); for (const i of [-1, 0, 1]) eye(i * s * .43, -s * .28, s * .19, 0); }
    else if (k % 5 === 3) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + Math.sin(wob) * .1, r = s * (i % 2 ? .72 : 1.02); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); eye(-s * .25, -s * .1, s * .2, 0); eye(s * .25, -s * .1, s * .2, 0); }
    else { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * s * .3, -s * .6); c.lineTo(d * s * .7, -s * 1.15); c.lineTo(d * s * .75, -s * .45); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.roundRect(-s * .8, -s * .7, s * 1.6, s * 1.5, s * .4); c.fill(); c.stroke(); eye(-s * .33, -s * .2, s * .22, 0); eye(s * .33, -s * .2, s * .22, 0); }
    c.strokeStyle = '#22182b'; c.lineWidth = s * .09; c.lineCap = 'round'; const ey = k % 5 === 1 ? -.62 : -.62; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * s * .5, s * (ey - .1)); c.lineTo(d * s * .12, s * (ey + .08)); c.stroke(); }
    c.fillStyle = '#22182b'; c.beginPath(); c.roundRect(-s * .3, s * .22, s * .6, s * .24, s * .1); c.fill(); c.fillStyle = '#fff'; for (const d of [-.2, 0, .2]) { c.beginPath(); c.moveTo(s * (d - .08), s * .22); c.lineTo(s * (d + .08), s * .22); c.lineTo(s * d, s * .36); c.fill(); }
  }
  S.monster = monster;
  S.fire = (x, y) => { const G = GUNS[WBS.gun] || GUNS[0]; S.aim = { x, y }; beams.push({ x, y, l: 1, G }); recoil = 1; flash = 1; if (!calm) shake = Math.max(shake, 3); };
  S.burst = (x, y, k, n = 26) => { const col = ['#6fd66b', '#ff7fa8', '#59b8f0', '#b48cf2', '#ffab4a'][k % 5]; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 300; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, l: 1, r: 3 + Math.random() * 8, c: Math.random() < .3 ? '#fff4dc' : col }); } if (!calm) shake = 8; };
  S.hurt = () => { if (!calm) shake = 12; S.red = 1; };
  S.draw = dt => {
    t += dt; c.save(); if (shake > .3) { c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .86; } c.drawImage(bg, 0, 0);
    for (const f of S.foes) { c.save(); c.translate(f.x, f.y); c.fillStyle = 'rgba(0,0,0,.25)'; monster(f.k, f.s, t * 2 + f.k, f.hurt > 0); c.restore(); if (f.hurt > 0) f.hurt -= dt; }
    if (S.boss) { const b = S.boss; c.save(); c.translate(b.x + Math.sin(t) * 12, b.y + Math.sin(t * 1.7) * 6); monster(b.k, b.s, t * 2, b.hurt > 0); c.restore(); if (b.hurt > 0) b.hurt -= dt; const w = b.s * 2.2; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(b.x - w / 2, b.y - b.s * 1.42, w, 11); c.fillStyle = '#ff5d6c'; c.fillRect(b.x - w / 2, b.y - b.s * 1.42, w * Math.max(0, b.hp), 11); }
    if (S.gunOn) {
      const G = GUNS[WBS.gun] || GUNS[0], L = Math.min(150, H * .2), gx = W / 2, gy = H + L * .22, a = Math.max(-1, Math.min(1, Math.atan2(S.aim.x - gx, gy - S.aim.y))), tip = L * 1.12, mx = gx + Math.sin(a) * tip, my = gy - Math.cos(a) * tip;
      beams = beams.filter(b => { b.l -= dt * 6; if (b.l <= 0) return false; c.lineCap = 'round'; for (const o of b.G.two ? [-9, 9] : [0]) { c.globalAlpha = b.l; c.strokeStyle = b.G.b; c.lineWidth = b.G.w * 2; c.beginPath(); c.moveTo(mx + o, my); c.lineTo(b.x, b.y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = b.G.w * .6; c.stroke(); } c.globalAlpha = 1; return true; });
      c.save(); c.translate(gx, gy); c.rotate(a); c.translate(0, recoil * L * .14); recoil *= .82;
      c.fillStyle = '#3b3048'; c.beginPath(); c.roundRect(-L * .27, -L * .55, L * .54, L * .9, 14); c.fill(); c.fillStyle = G.a; for (const o of G.two ? [-9, 9] : [0]) { c.beginPath(); c.roundRect(o - (G.two ? 7 : 13), -L * 1.1, G.two ? 14 : 26, L * .75, 7); c.fill(); } c.fillStyle = S.hot > 0 ? '#ff5d6c' : G.b; c.beginPath(); c.roundRect(-L * .17, -L * .48, L * .34, L * .16, 6); c.fill();
      if (flash > .05) { c.globalAlpha = flash; c.fillStyle = '#fff4dc'; c.beginPath(); c.arc(0, -L * 1.12, 20 * flash + 6, 0, 7); c.fill(); c.globalAlpha = 1; flash *= .7; } c.restore();
    } else beams = [];
    parts = parts.filter(p => { p.l -= dt * 1.7; if (p.l <= 0) return false; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; c.globalAlpha = p.l; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * p.l, 0, 7); c.fill(); return true; }); c.globalAlpha = 1;
    if (S.red > .02) { c.fillStyle = `rgba(255,60,80,${S.red * .3})`; c.fillRect(-20, -20, W + 40, H + 40); S.red *= .9; } c.restore();
  };
  S.resize(); g.WBC = S;
})(window);
