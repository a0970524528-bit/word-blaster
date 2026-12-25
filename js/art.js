// 原創美術：全部用程式畫，沒有圖片檔。
(function (g) {
  const COL = { red: '#e5484d', blue: '#3b82e0', green: '#37a860', black: '#2b2b33', white: '#fbfbff', pink: '#ff8fc0', brown: '#94613a', yellow: '#ffd23f', orange: '#ff8b2b', purple: '#8e5bd0' };
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }, INK = '#26324a';
  const SKIN = ['#ffd9b5', '#f0bd90', '#c98d5e', '#8f5f3f'], HAIR = ['#3a2a22', '#6b4427', '#22242e', '#a8672f'], CLOTH = ['#7fb7c9', '#c9b27f', '#9fc08a', '#b9a3c9', '#c99a8a', '#8fa6c9'];
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); }, fs = (c, f, s = INK, w = 2.5) => { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
  const el = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); }, line = (c, pts, w, s = INK) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = s; c.stroke(); };

  // 腳底在 (0,0)，一般身高約 74
  function person(c, p, t = 0) {
    const h = p.look || 0, sk = p.ghost ? '#c8d0dc' : SKIN[h % 4], hr = p.ghost ? '#aab4c4' : HAIR[(h >> 2) % 4], cl = p.ghost ? '#b4becd' : CLOTH[(h >> 4) % 6], it = p.items || {}, act = p.act, lift = p.prep === 'in' && ['car', 'bus', 'box'].includes(p.place), girl = p.type === 'girl', man = p.type === 'man';
    const sx = p.size === 'big' ? 1.38 : p.size === 'small' ? .68 : p.size === 'tall' ? .92 : 1, sy = p.size === 'big' ? 1.08 : p.size === 'small' ? .62 : p.size === 'tall' ? 1.42 : 1;
    c.save(); c.fillStyle = 'rgba(20,30,50,.18)'; el(c, 0, 0, 20 * sx, 6); c.fill(); c.scale(sx, sy); if (act === 'jumping') { line(c, [[-14, 0], [-14, 8]], 2.5, '#8aa0c0'); line(c, [[14, 0], [14, 8]], 2.5, '#8aa0c0'); c.translate(0, -14 - Math.abs(Math.sin(t * 6)) * 12); }
    const w = Math.sin(t * 9), run = act === 'running' || act === 'walking', sit = act === 'sitting', y0 = sit ? 8 : 0, bw = man ? 17 : 13;
    if (it.umbrella) { line(c, [[19, -30], [19, -92]], 2.5); c.beginPath(); c.moveTo(-20, -84); c.quadraticCurveTo(12, -122, 46, -84); c.quadraticCurveTo(35, -90, 24, -84); c.quadraticCurveTo(13, -90, 2, -84); c.quadraticCurveTo(-9, -90, -20, -84); fs(c, COL[it.umbrella.color]); }
    if (it.backpack) { rr(c, -bw - 9, -43, bw * 2 + 18, 29, 9); fs(c, COL[it.backpack.color]); }
    if (girl) { rr(c, -17, -74, 34, 40, 14); fs(c, hr); }
    if (sit) { rr(c, -15, -12, 30, 12, 3); fs(c, '#b98a55'); line(c, [[-6, -16], [-12, -10], [-12, 0]], 7, '#4b5a75'); line(c, [[6, -16], [12, -10], [12, 0]], 7, '#4b5a75'); }
    else { const k = run ? w * 9 : 0; line(c, [[-5, -16], [-5 + k, -2]], 7, '#4b5a75'); line(c, [[5, -16], [5 - k, -2]], 7, '#4b5a75'); if (run) if (act === 'running') for (const y of [-52, -36, -20]) line(c, [[-30, y], [-42 - w * 3, y]], 2.5, '#8aa0c0'); }
    if (girl) { c.beginPath(); c.moveTo(-9, -44); c.lineTo(9, -44); c.lineTo(18, -13 + y0 / 2); c.lineTo(-18, -13 + y0 / 2); c.closePath(); fs(c, cl); } else { rr(c, -bw, -45, bw * 2, 31, 8); fs(c, cl); if (man) { c.beginPath(); c.moveTo(0, -44); c.lineTo(4, -30); c.lineTo(0, -22); c.lineTo(-4, -30); c.closePath(); c.fillStyle = INK; c.fill(); } }
    if (it.backpack) { line(c, [[-8, -44], [-8, -26]], 4, COL[it.backpack.color]); line(c, [[8, -44], [8, -26]], 4, COL[it.backpack.color]); }
    const R = act === 'jumping' ? [[bw, -40], [bw + 8, -58]] : act === 'waving' ? [[bw, -40], [26, -58], [25 + w * 5, -74]] : act === 'eating' ? [[bw, -38], [20, -42], [9, -51]] : act === 'looking' ? [[bw, -38], [23, -48], [12, -60]] : it.umbrella ? [[bw, -40], [19, -34]] : [[bw, -40], [bw + 6, -22]];
    line(c, [[-bw, -40], [-bw - 6, -22]], 6, sk); line(c, R, 6, sk);
    el(c, 0, -60, 15, 15); fs(c, sk); // 頭
    c.fillStyle = hr; if (girl) { c.beginPath(); c.arc(0, -61, 15.5, Math.PI, 0); c.quadraticCurveTo(4, -66, -15.5, -61); c.fill(); } else { c.beginPath(); c.arc(0, -62, 15.5, Math.PI * 1.05, -.05 * Math.PI); c.closePath(); c.fill(); }
    if (!p.ghost) { c.fillStyle = INK; for (const d of [-5.5, 5.5]) { el(c, d, -58, 2, 2.6); c.fill(); } if (man) line(c, [[-6, -51.5], [0, -53], [6, -51.5]], 3.5, hr); else { c.beginPath(); c.arc(0, -54, 4, .3, 2.8); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); } }
    if (act === 'sleeping') { c.fillStyle = sk; c.fillRect(-9, -62, 18, 7); line(c, [[-9, -57], [-3, -57]], 2.5); line(c, [[3, -57], [9, -57]], 2.5); c.fillStyle = INK; c.font = '800 17px system-ui,sans-serif'; c.fillText('Z', 18, -72); c.fillText('z', 29, -84); }
    if (it.glasses) { for (const d of [-6.5, 6.5]) { el(c, d, -58, 6, 6); fs(c, 'rgba(180,225,255,.55)', '#1d2433', 2.6); } line(c, [[-1, -58], [1, -58]], 2.5, '#1d2433'); }
    const k = i => i && i.big === 'big' ? 1.4 : i && i.big === 'small' ? .72 : 1;
    if (it.hat) { c.save(); c.translate(0, -69); c.scale(k(it.hat), k(it.hat)); el(c, 0, 0, 24, 6); fs(c, COL[it.hat.color]); rr(c, -13, -18, 26, 18, 7); fs(c, COL[it.hat.color]); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-12, -6, 24, 4); c.restore(); }
    if (it.cap) { c.save(); c.translate(0, -66); c.scale(k(it.cap), k(it.cap)); c.beginPath(); c.arc(0, 0, 15.5, Math.PI, 0); c.closePath(); fs(c, COL[it.cap.color]); rr(c, 4, -4, 24, 6, 3); fs(c, COL[it.cap.color]); c.restore(); }
    if (it.bag) { c.save(); c.translate(-bw - (lift ? 12 : 8), lift ? -62 : -22); c.scale(k(it.bag), k(it.bag)); c.beginPath(); c.arc(0, 2, 6, Math.PI, 0); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); rr(c, -11, 2, 22, 17, 4); fs(c, COL[it.bag.color]); c.restore(); }
    if (act === 'eating') { c.beginPath(); c.moveTo(2, -48); c.lineTo(15, -56); c.lineTo(17, -44); c.closePath(); fs(c, '#ffcf6b', INK, 2); }
    if (act === 'looking') { el(c, 7, -60, 8, 8); fs(c, 'rgba(190,235,255,.7)', '#7a4d1e', 3.5); }
    c.restore();
    if (it.dog || it.cat) { c.save(); c.translate(38 * Math.max(1, sx * .9), lift ? 38 - 76 * sy : 0); pet(c, it.dog ? 'dog' : 'cat', t); c.restore(); }
  }
  function pet(c, k, t = 0) { const d = k === 'dog', f = d ? '#c98a4b' : '#8c93a6'; line(c, [[10, -14], [18, -22 + Math.sin(t * 6) * 4]], 4, f); rr(c, -11, -18, 23, 14, 6); fs(c, f); for (const x of [-7, 7]) line(c, [[x, -5], [x, 0]], 4, f); if (d) { rr(c, -23, -29, 6, 13, 3); fs(c, '#8a5a2b'); } else for (const x of [-18, -7]) { c.beginPath(); c.moveTo(x - 4, -27); c.lineTo(x, -37); c.lineTo(x + 4, -27); fs(c, f); } el(c, -12, -22, 9, 8.5); fs(c, f); if (d) { rr(c, -7, -30, 6, 13, 3); fs(c, '#8a5a2b'); } c.fillStyle = INK; el(c, -15, -23, 1.5, 2); c.fill(); el(c, -9, -23, 1.5, 2); c.fill(); el(c, -12, -18.5, 2, 1.5); c.fill(); }

  // 地點：地面在 y=0，寬約 124
  const TREE = c => { el(c, 0, -96, 58, 40); fs(c, '#58b368'); el(c, -26, -84, 30, 24); fs(c, '#58b368', null); el(c, 24, -112, 22, 14); fs(c, '#74c983', null); };
  const PL = {
    tree: c => { rr(c, -10, -66, 20, 66, 5); fs(c, '#9a6b43'); TREE(c); },
    car: c => { rr(c, -40, -62, 80, 40, 14); fs(c, '#4fb7b3'); rr(c, -32, -55, 64, 27, 7); fs(c, '#dff4ff'); rr(c, -62, -32, 124, 24, 10); fs(c, '#4fb7b3'); for (const x of [-34, 34]) { el(c, x, -7, 12, 12); fs(c, '#39404f'); el(c, x, -7, 5, 5); fs(c, '#d5dbe6', null); } el(c, 55, -23, 4, 4); fs(c, '#ffe38a', null); },
    bus: c => { rr(c, -66, -84, 132, 76, 10); fs(c, '#f3b23c'); for (const x of [-58, 28]) { rr(c, x, -75, 28, 28, 5); fs(c, '#dff4ff'); } rr(c, -25, -75, 48, 34, 5); fs(c, '#dff4ff'); c.fillStyle = '#fff'; c.fillRect(-65, -36, 130, 7); for (const x of [-40, 40]) { el(c, x, -7, 11, 11); fs(c, '#39404f'); } },
    box: c => { rr(c, -36, -48, 72, 48, 3); fs(c, '#d2a066'); c.fillStyle = '#b98548'; c.fillRect(-7, -47, 14, 46); line(c, [[-36, -36], [36, -36]], 2); },
    door: (c, n) => { rr(c, -34, -98, 68, 98, 5); fs(c, '#d9dfe9'); rr(c, -25, -88, 50, 88, 4); fs(c, '#7a5bb0'); el(c, 16, -42, 4, 4); fs(c, '#ffd86b', INK, 2); if (n) { el(c, 0, -66, 15, 15); fs(c, '#fff'); c.fillStyle = INK; c.font = '800 19px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NUM[n], 0, -65); } },
    house: c => { rr(c, -52, -74, 104, 74, 3); fs(c, '#fbe6c4'); c.beginPath(); c.moveTo(-64, -72); c.lineTo(0, -122); c.lineTo(64, -72); c.closePath(); fs(c, '#cf6a55'); rr(c, -22, -58, 44, 58, 4); fs(c, '#6d4a35'); for (const x of [-38, 38]) { rr(c, x - 10, -56, 20, 20, 3); fs(c, '#dff4ff'); } },
    shop: c => { rr(c, -58, -92, 116, 92, 4); fs(c, '#eaf0f7'); for (let i = 0; i < 6; i++) { rr(c, -62 + i * 20.7, -96, 20.7, 26, 5); fs(c, i % 2 ? '#fff' : '#3e9c8f', INK, 1.5); } rr(c, -24, -60, 48, 60, 3); fs(c, '#6b7a90'); for (const x of [-42, 42]) { rr(c, x - 12, -54, 24, 28, 3); fs(c, '#ffe9b0'); } c.fillStyle = INK; c.font = '800 15px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHOP', 0, -104); },
    park: c => { el(c, 0, -14, 72, 30); fs(c, '#a7dc8c', '#5c9a50'); for (let i = 0; i < 7; i++) if (Math.abs(i - 3) > 1) { rr(c, -62 + i * 19, -48, 8, 26, 3); fs(c, '#fff', INK, 1.5); } for (const [x, y, k] of [[-48, -8, '#ff8fc0'], [46, -6, '#ffd23f'], [-30, 4, '#8e5bd0'], [32, 6, '#e5484d']]) { el(c, x, y, 5, 5); fs(c, k, null); el(c, x, y, 2, 2); fs(c, '#fff', null); } },
    desk: c => { for (const x of [-48, 42]) { c.fillStyle = '#8a5f3a'; c.fillRect(x, -52, 7, 52); } rr(c, -58, -62, 116, 12, 3); fs(c, '#c08a55'); rr(c, 30, -80, 20, 18, 2); fs(c, '#e5e9f2'); },
    bed: c => { for (const x of [-60, 53]) { c.fillStyle = '#8a5f3a'; c.fillRect(x, -88, 7, 88); } rr(c, -56, -64, 112, 18, 6); fs(c, '#7fa8dd'); rr(c, -54, -74, 32, 14, 6); fs(c, '#fff'); },
    wall: c => { rr(c, -62, -56, 124, 56, 3); fs(c, '#c77f63'); for (let y = 0; y < 4; y++) { line(c, [[-61, -14 * y], [61, -14 * y]], 1.5, '#8f5140'); for (let x = -50 + (y % 2) * 14; x < 60; x += 28) line(c, [[x, -14 * y], [x, -14 * y - 14]], 1.5, '#8f5140'); } },
    bike: c => { for (const x of [-32, 32]) { el(c, x, -18, 18, 18); fs(c, null, '#39404f', 4); } line(c, [[-32, -18], [-10, -44], [20, -44], [0, -18], [-32, -18]], 4, '#d8483f'); line(c, [[0, -18], [-12, -50]], 4, '#d8483f'); line(c, [[32, -18], [18, -54], [28, -58]], 4, '#d8483f'); line(c, [[-20, -51], [-4, -51]], 6); }
  };
  // 人和地點的相對位置；clip＝只露出窗戶或門裡的部分
  const WIN = { car: [-32, -55, 64, 27, -8, .6], bus: [-25, -75, 48, 34, -30, .6], house: [-22, -58, 44, 58, 0, .72], shop: [-24, -60, 48, 60, 0, .74] };
  const TOP = { car: 62, bus: 84, box: 48, house: 116, desk: 62, bed: 66, wall: 56, bike: 46 };
  const SY = { big: 1.08, small: .62, tall: 1.42 }, tallOf = p => (p.items && p.items.umbrella ? 112 : p.items && p.items.hat ? 90 : p.items && p.items.cap ? 84 : 76) * (SY[p.size] || 1);
  function where(place, prep, p = {}) { // 高矮和帽子都算進去，躲在哪裡都看得到頭和東西
    const h = tallOf(p), umb = !!(p.items && p.items.umbrella);
    if (prep === 'near') return { x: 96, y: 52, s: 1 }; if (prep === 'next to') return { x: place === 'box' ? 62 : place === 'door' ? 60 : 88, y: 3, s: 1 };
    if (prep === 'on') return { x: place === 'bike' ? -10 : -6, y: -TOP[place], s: .82 }; if (prep === 'under') return place === 'tree' ? { x: 26, y: 8, s: .82 } : { x: 0, y: 2, s: Math.min(1, (place === 'bed' ? 49 : 53) / h) };
    if (place === 'car' || place === 'bus') { const s = umb ? .4 : .6; return { x: 0, y: WIN[place][1] + 2 + h * s, s, clip: WIN[place] }; } if (WIN[place]) return { x: 0, y: 0, s: Math.min(.74, 57 / h), clip: WIN[place] }; if (place === 'box') return { x: 0, y: Math.min(-2, -86 + h * .85), s: .85, front: true }; return { x: 0, y: -4, s: .9 };
  }
  function spot(c, pl, p, t) { // 在原點畫一個地點，和站在那裡的人
    const w = p && where(pl.place, p.prep, p); const man = () => { c.save(); if (w.clip) { rr(c, w.clip[0], w.clip[1], w.clip[2], w.clip[3], 5); c.clip(); } c.translate(w.x, w.y); c.scale(w.s, w.s); person(c, p, t); c.restore(); };
    if (w && w.front) { rr(c, -36, -60, 72, 20, 3); fs(c, '#8d6233'); man(); } PL[pl.place](c, pl.n); if (w && !w.front) man();
    if (w && p.prep === 'under' && pl.place !== 'tree') { rr(c, pl.place === 'bed' ? -56 : -58, pl.place === 'bed' ? -64 : -62, pl.place === 'bed' ? 112 : 116, pl.place === 'bed' ? 18 : 12, 4); fs(c, pl.place === 'bed' ? '#7fa8dd' : '#c08a55'); }
  }
  // 變形怪與機器人對手
  const MON = ['#63d471', '#ff7fa8', '#59b8f0', '#b48cf2', '#ffab4a'];
  function monster(c, k, s, t) { c.save(); c.scale(s, s); c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, r = 30 + Math.sin(a * 5 + t * 4) * 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.05); } c.closePath(); fs(c, MON[k % 5], INK, 3); for (const d of [-1, 1]) { line(c, [[d * 12, -28], [d * 18, -44]], 4, MON[k % 5]); el(c, d * 18, -46, 5, 5); fs(c, '#ffe38a'); } el(c, 0, -6, 13, 13); fs(c, '#fff'); el(c, Math.sin(t * 2) * 4, -5, 5.5, 5.5); fs(c, INK, null); c.beginPath(); c.arc(0, 13, 8, .2, 2.9); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); }
  function robot(c, t, mad) { c.save(); c.fillStyle = 'rgba(20,30,50,.2)'; el(c, 0, 0, 24, 7); c.fill(); const b = Math.sin(t * 8) * 2; c.translate(0, -b - 6); el(c, 0, -2, 18, 7); fs(c, '#39404f'); rr(c, -19, -42, 38, 36, 9); fs(c, '#8894aa'); rr(c, -17, -70, 34, 26, 8); fs(c, '#a9b4c8'); rr(c, -12, -63, 24, 12, 5); fs(c, '#1d2433'); c.fillStyle = mad ? '#ff5d5d' : '#7de3ff'; for (const d of [-5, 5]) { el(c, d, -57, 3, 3); c.fill(); } line(c, [[0, -70], [0, -80]], 3); el(c, 0, -82, 4, 4); fs(c, mad ? '#ff5d5d' : '#7de3ff'); line(c, [[-19, -34], [-28, -20 + b]], 6, '#6a768c'); line(c, [[19, -34], [28, -20 - b]], 6, '#6a768c'); c.restore(); }
  const SKINS = [{ n: '訓練泡泡槍', cost: 0, a: '#e8edf5', b: '#4fa3ff' }, { n: '薄荷汽水', cost: 1, a: '#c8f5e4', b: '#2fc79a' }, { n: '草莓果醬', cost: 2, a: '#ffd3df', b: '#f0527f' }, { n: '檸檬閃電', cost: 3, a: '#fff2b0', b: '#f2b300' }, { n: '葡萄星雲', cost: 4, a: '#e3d2ff', b: '#8447e0' }, { n: '彩虹任務', cost: 5, a: '#fff', b: 'rainbow' }];
  const hue = (s, t) => s.b === 'rainbow' ? `hsl(${t * 90 % 360},85%,58%)` : s.b;
  function gun(c, s, t = 0) { rr(c, -6, -7, 34, 13, 5); fs(c, s.a); rr(c, 0, 3, 10, 15, 3); fs(c, hue(s, t)); el(c, 30, -1, 5, 9); fs(c, hue(s, t)); el(c, 10, -11, 7, 6); fs(c, hue(s, t)); }
  function agent(c, t, moving, face, s) { c.save(); c.fillStyle = 'rgba(20,30,50,.2)'; el(c, 0, 0, 20, 6); c.fill(); c.scale(face, 1); const w = moving ? Math.sin(t * 13) * 9 : 0; line(c, [[-5, -16], [-5 + w, -2]], 7, '#1f2b45'); line(c, [[5, -16], [5 - w, -2]], 7, '#1f2b45'); rr(c, -15, -46, 30, 33, 8); fs(c, '#2f4a7d'); c.fillStyle = '#ffd34d'; c.fillRect(-15, -26, 30, 4); el(c, 0, -60, 15, 15); fs(c, '#f0bd90'); c.beginPath(); c.arc(0, -62, 16, Math.PI, 0); c.closePath(); fs(c, '#2f4a7d'); rr(c, -13, -64, 27, 9, 4); fs(c, '#7de3ff'); c.beginPath(); c.arc(3, -53, 4, .3, 2.8); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.save(); c.translate(17, -32); gun(c, s, t); c.restore(); c.restore(); }

  function ground(c, W, H, k) { const [a, b, p] = [['#cfe9bd', '#bfdfab', '#efe3c4'], ['#d9e4ee', '#cad8e6', '#f3f0e6'], ['#f0e0bd', '#e6d3a8', '#fbf3df']][k % 3]; c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let y = 0; y < H; y += 80) for (let x = (y / 80 % 2) * 80; x < W; x += 160) c.fillRect(x, y, 80, 80); c.fillStyle = p; rr(c, 20, H / 2 - 34, W - 40, 68, 34); c.fill(); rr(c, W / 2 - 32, 20, 64, H - 40, 32); c.fill(); }
  const arrow = (c, a) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-34, -11); c.lineTo(4, -11); c.lineTo(4, -28); c.lineTo(38, 0); c.lineTo(4, 28); c.lineTo(4, 11); c.lineTo(-34, 11); c.closePath(); fs(c, '#4fa3ff'); c.restore(); }, DIR = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  function verb(c, w) { if (w === 'stop') { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(Math.cos(Math.PI / 8 + i * Math.PI / 4) * 32, Math.sin(Math.PI / 8 + i * Math.PI / 4) * 32); c.closePath(); fs(c, '#e5484d'); rr(c, -18, -5, 36, 10, 2); fs(c, '#fff', null); } else if (w === 'look') { c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(0, -34, 34, 0); c.quadraticCurveTo(0, 34, -34, 0); fs(c, '#fff'); el(c, 0, 0, 13, 13); fs(c, '#4fa3ff'); el(c, 0, 0, 5, 5); fs(c, INK, null); } else { c.save(); c.translate(0, 36); person(c, { ghost: true, act: w === 'run' ? 'running' : null }, .2); c.restore(); } }
  // 以 (0,0) 為中心、約 170×150 的範圍內畫一句話的意思
  function fact(c, f, t = 0) {
    c.save(); if (f.k === 'order') { const [v, d] = f.words; if (d && DIR[d] !== undefined) { c.translate(-40, 0); verb(c, v); c.translate(84, 0); arrow(c, DIR[d]); } else verb(c, v); }
    else if (f.k === 'where') { const nr = f.prep === 'near'; c.translate(nr || f.prep === 'next to' ? -32 : 0, nr ? 22 : 58); c.scale(nr ? .74 : .92, nr ? .74 : .92); spot(c, f, { ghost: true, prep: f.prep }, t); }
    else { c.translate(0, 56); if (f.k === 'who') { line(c, [[-58, 0], [-58, -108]], 3, '#8aa0c0'); for (let i = 0; i <= 4; i++) line(c, [[-58, -i * 27], [-48, -i * 27]], 3, '#8aa0c0'); person(c, { type: f.type, size: f.size }, t); } else if (f.k === 'has') { const pet = f.item === 'dog' || f.item === 'cat', z = f.item === 'umbrella' ? 1.28 : f.big === 'big' ? 1.4 : 1.55; c.translate(pet ? -30 : 0, 14); c.scale(z, z); person(c, { ghost: true, items: { [f.item]: f } }, t); } else { c.translate(0, 14); c.scale(1.6, 1.6); person(c, { ghost: true, act: f.act }, t); } }
    c.restore();
  }
  function icon(c, key, s) { // 字的圖示
    const [k, w] = key.split(':'); c.save(); c.translate(s / 2, s / 2); c.scale(s / 150, s / 150);
    if (k === 'color') { c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(48, -4, 44, 48, 0, 50); c.bezierCurveTo(-44, 48, -48, -4, 0, -56); fs(c, COL[w], INK, 4); }
    else if (k === 'num') { rr(c, -50, -50, 100, 100, 22); fs(c, '#fff', INK, 4); c.fillStyle = '#e0701a'; c.font = '800 72px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NUM[w], 0, 6); }
    else if (k === 'place') { c.translate(0, 58); c.scale(.9, .9); if (w === 'tree') c.scale(.88, .88); PL[w](c); } else if (k === 'who') { c.translate(0, 52); c.scale(1.35, 1.35); person(c, { type: w }); }
    else if (k === 'item') { if (w === 'dog' || w === 'cat') { c.translate(8, 36); c.scale(2.4, 2.4); pet(c, w); } else fact(c, { k: 'has', item: w, color: 'red' }); }
    else if (k === 'size') { c.translate(-26, 56); person(c, { ghost: true }); c.translate(56, 0); person(c, { type: 'boy', size: w }); }
    else if (k === 'prep') fact(c, { k: 'where', prep: w, place: w === 'under' ? 'desk' : 'box' }); else if (k === 'act') DIR[w] !== undefined ? arrow(c, DIR[w]) : verb(c, w); else if (k === 'doing') fact(c, { k: 'doing', act: w });
    else { rr(c, -56, -40, 112, 80, 18); fs(c, '#fff', INK, 4); c.fillStyle = INK; c.font = `800 ${w.length > 4 ? 30 : 40}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w, 0, 3); }
    c.restore();
  }
  function pic(w, h, f) { const d = Math.min(2, g.devicePixelRatio || 1), v = document.createElement('canvas'); v.width = w * d; v.height = h * d; v.style.width = w + 'px'; v.style.height = h + 'px'; const c = v.getContext('2d'); c.scale(d, d); f(c); return v; }
  const factPic = (f, w = 150, h = 130) => pic(w, h, c => { c.translate(w / 2, h / 2 + 4); const k = Math.min(w / 200, h / 178); c.scale(k, k); fact(c, f, .1); });
  const iconPic = (key, s = 64) => pic(s, s, c => icon(c, key, s));
  const facePic = (p, w = 120, h = 130) => pic(w, h, c => { c.translate(w / 2 - (p.items.dog || p.items.cat ? 14 : 0), h - 12); const k = h / 160; c.scale(k, k); person(c, Object.assign({}, p, { prep: null }), .1); });
  // ---------- boss（原創）：腳底在 (0,0)，約 130 寬、150 高 ----------
  const eye = (c, x, y, r, t, mad) => { el(c, x, y, r, r); fs(c, '#fff'); el(c, x + Math.sin(t * 1.7) * r * .3, y + 1, r * .45, r * .45); fs(c, INK, null); if (mad) line(c, [[x - r, y - r - 3], [x + r, y - r + 3]], 4); };
  const cloud = (c, col, t) => { c.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, r = 1 + .1 * Math.abs(Math.sin(a * 4 + t)); c.lineTo(Math.cos(a) * 60 * r, -58 + Math.sin(a) * 40 * r); } c.closePath(); fs(c, col, INK, 3); };
  const BOSS = {
    moko(c, t) { // 頂著小燈籠的薄荷色雲團，三隻短腳
      for (const x of [-30, 0, 30]) line(c, [[x, -22], [x + Math.sin(t * 5 + x) * 3, -3]], 11, '#6fb8a4'); cloud(c, '#b9ecdc', t); line(c, [[0, -98], [14, -122], [30, -120]], 4); rr(c, 22, -120, 18, 24, 6); fs(c, '#ffd34d'); c.fillStyle = '#ff9d3c'; el(c, 31, -108, 4, 6 + Math.sin(t * 8)); c.fill();
      for (const d of [-20, 20]) { el(c, d, -64, 11, 9); fs(c, '#fff'); el(c, d, -62, 5, 5); fs(c, INK, null); c.fillStyle = '#8fd4bf'; c.fillRect(d - 12, -75, 24, 8); } line(c, [[-10, -42], [-3, -38], [4, -42], [11, -38]], 3);
    },
    tito(c, t) { // 橘色豆形，肚子是一面鏡子，兩根捲捲的天線
      for (const d of [-1, 1]) { line(c, [[d * 16, -18], [d * 20, -3]], 10, '#c9622a'); line(c, [[d * 34, -62], [d * 54, -74 + Math.sin(t * 6 + d) * 8]], 8, '#f08a4b'); c.beginPath(); c.arc(d * 26, -134, 9, 0, 5); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); line(c, [[d * 12, -112], [d * 18, -130]], 4); }
      c.beginPath(); c.moveTo(-34, -30); c.bezierCurveTo(-52, -84, -34, -122, 4, -120); c.bezierCurveTo(48, -118, 42, -62, 36, -32); c.bezierCurveTo(30, -8, -26, -8, -34, -30); c.closePath(); fs(c, '#f08a4b', INK, 3);
      el(c, 0, -44, 22, 24); fs(c, '#d8f1fb', INK, 3); line(c, [[-10, -40], [2, -58]], 4, '#fff'); line(c, [[-3, -34], [10, -52]], 3, '#fff'); eye(c, -13, -90, 9, t); eye(c, 13, -90, 9, t + 1); line(c, [[-7, -74], [0, -71], [8, -74]], 3);
    },
    kuro(c, t) { // 方形大鎖，鎖孔是嘴巴，尾巴彎成問號
      for (const d of [-24, 24]) line(c, [[d, -16], [d, -3]], 12, '#39404f'); c.save(); c.translate(62, -40); c.rotate(Math.sin(t * 3) * .12); c.beginPath(); c.arc(8, -26, 14, Math.PI, Math.PI * .5 + 6.28); c.lineTo(6, 2); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#7a8bb0'; c.stroke(); el(c, 6, 16, 5, 5); fs(c, '#7a8bb0', null); c.restore();
      c.beginPath(); c.arc(0, -92, 32, Math.PI, 0); c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#a9b4c8'; c.stroke(); rr(c, -52, -96, 104, 84, 14); fs(c, '#4a5f93', INK, 3); rr(c, -44, -88, 88, 68, 9); fs(c, '#6a80b8', null); eye(c, -22, -66, 11, t, 1); eye(c, 22, -66, 11, t, 1);
      el(c, 0, -42, 8, 8); fs(c, INK, null); c.beginPath(); c.moveTo(-4, -40); c.lineTo(4, -40); c.lineTo(8, -23); c.lineTo(-8, -23); c.closePath(); c.fillStyle = INK; c.fill();
    },
    gorbo(c, t) { // 變形王：三支角，身上混著三隻的顏色
      c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 1 + Math.sin(a * 6 + t * 3) * .06; c.lineTo(Math.cos(a) * 82 * r, -72 + Math.sin(a) * 68 * r); } c.closePath(); fs(c, '#b8527e', INK, 4); c.save(); c.clip(); el(c, -62, -40, 44, 40); fs(c, '#b9ecdc', null); el(c, 66, -52, 40, 46); fs(c, '#f08a4b', null); el(c, 6, -8, 46, 26); fs(c, '#6a80b8', null); c.restore();
      for (const [x, y, h] of [[-44, -124, 26], [0, -140, 38], [44, -124, 26]]) { c.beginPath(); c.moveTo(x - 13, y + 8); c.lineTo(x + Math.sin(t * 2) * 3, y - h); c.lineTo(x + 13, y + 8); c.closePath(); fs(c, '#ffd34d', INK, 3); }
      eye(c, 0, -90, 24, t); eye(c, -42, -78, 10, t + 1, 1); eye(c, 42, -78, 10, t + 2, 1); c.beginPath(); c.moveTo(-34, -48); c.quadraticCurveTo(0, -18, 34, -48); c.closePath(); fs(c, '#4b1f36', INK, 3); for (const x of [-18, 2]) { rr(c, x, -46, 14, 9, 2); fs(c, '#fff', INK, 1.5); }
    }
  };
  const boss = (c, id, s, t) => { c.save(); c.fillStyle = 'rgba(20,30,50,.2)'; el(c, 0, 0, 58 * s, 12 * s); c.fill(); c.scale(s, s); c.translate(0, Math.sin(t * 2.4) * 4 - 4); BOSS[id](c, t); c.restore(); };
  const puff = (c, t) => { c.save(); c.globalAlpha = .93; c.translate(0, Math.sin(t * 3) * 3); c.scale(.42, .42); c.translate(0, 58); cloud(c, '#b9ecdc', t); for (const d of [-20, 20]) { el(c, d, -62, 9, 11); fs(c, INK, null); el(c, d + 3, -66, 3, 3); fs(c, '#fff', null); } c.restore(); };
  const bossPic = (id, w = 150, h = 150) => pic(w, h, c => { c.translate(w / 2, h - 10); boss(c, id, h / (id === 'gorbo' ? 205 : 165), .4); });
  const gearPic = (id, s = 76) => pic(s, s, c => {
    c.translate(s / 2, s / 2); c.scale(s / 100, s / 100);
    if (id === 'power') { el(c, -6, 6, 30, 30); fs(c, 'rgba(95,180,245,.75)', INK, 4); el(c, 26, -22, 14, 14); fs(c, 'rgba(95,180,245,.75)', INK, 4); line(c, [[-20, -4], [-10, -14]], 5, '#fff'); }
    if (id === 'shoes') { c.beginPath(); c.moveTo(-34, -20); c.lineTo(-8, -20); c.lineTo(4, 0); c.lineTo(36, 8); c.lineTo(36, 24); c.lineTo(-34, 24); c.closePath(); fs(c, '#e5484d', INK, 4); line(c, [[-34, 24], [36, 24]], 7, '#fff'); line(c, [[-44, -8], [-30, -8]], 4, '#8aa0c0'); line(c, [[-46, 6], [-30, 6]], 4, '#8aa0c0'); }
    if (id === 'shield') { c.beginPath(); c.moveTo(0, -38); c.lineTo(32, -26); c.quadraticCurveTo(32, 20, 0, 38); c.quadraticCurveTo(-32, 20, -32, -26); c.closePath(); fs(c, '#4fa3ff', INK, 4); line(c, [[-12, 0], [-3, 10], [14, -12]], 7, '#fff'); }
    if (id === 'radar') { el(c, 0, 0, 36, 36); fs(c, '#d9f3e4', INK, 4); el(c, 0, 0, 18, 18); fs(c, null, '#1f8a55', 3); line(c, [[0, 0], [22, -20]], 5, '#1f8a55'); el(c, -14, 10, 5, 5); fs(c, '#e5484d', null); }
    if (id === 'slow') { c.beginPath(); c.moveTo(-24, -34); c.lineTo(24, -34); c.lineTo(4, 0); c.lineTo(24, 34); c.lineTo(-24, 34); c.lineTo(-4, 0); c.closePath(); fs(c, '#fff', INK, 4); c.beginPath(); c.moveTo(-14, 30); c.lineTo(14, 30); c.lineTo(0, 12); c.closePath(); c.fillStyle = '#f2b300'; c.fill(); }
    if (id === 'heart') { c.beginPath(); c.moveTo(0, 32); c.bezierCurveTo(-52, -4, -30, -44, 0, -18); c.bezierCurveTo(30, -44, 52, -4, 0, 32); fs(c, '#e5484d', INK, 4); }
  });
  g.EAA = { boss, puff, bossPic, gearPic, arrow, DIR, COL, SY, person, spot, where, monster, robot, agent, gun, ground, SKINS, hue, pic, factPic, iconPic, facePic };
})(window);
