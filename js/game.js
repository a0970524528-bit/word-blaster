(function () {
  const $ = s => document.querySelector(s), S = window.WBS, A = window.WBA, C = window.WBC, L = window.WB;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, cls, fn) => { const b = el('button', cls, txt); b.onclick = fn; return b; };
  let data = S.boot && S.remote && S.boot.data || WB_DATA, items = L.buildItems(data), set = S.settingsNow();
  const today = () => L.day(Date.now()), phone = () => Math.min(innerWidth, innerHeight) < 600;
  let G = null, jobs = [], heard = false;
  const T = { speed: 1 }; // 測試時可加速
  const after = (s, f) => jobs.push({ s, f });
  const totalStars = () => Object.values(S.lv).reduce((a, l) => a + (l.stars || 0), 0);

  // ---------- 首頁 ----------
  function home() {
    G = null; jobs = []; C.foes = []; C.boss = null; C.gunOn = false; A.hush(); set = S.settingsNow();
    $('#play').hidden = true; $('#modal').hidden = true; const h = $('#home'); h.hidden = false; h.replaceChildren();
    const w = el('div', 'wrap'); h.append(w);
    const st = L.levelState(data.levels, items, S.prog, S.lv, set), passed = Object.values(st).filter(x => x.passed).length, stars = totalStars();
    const top = el('div', 'top'), t = el('h1', '', '單字獵人'); top.append(t); let hold;
    t.onpointerdown = () => hold = setTimeout(() => WBT.open(items, data, home), 3000); t.onpointerup = t.onpointerleave = t.onpointercancel = () => clearTimeout(hold); t.oncontextmenu = e => e.preventDefault();
    const s = el('div', 'stats'); for (const [n, l] of [[passed + ' / ' + data.levels.length, '關'], [stars, '顆星']]) { const d = el('div'); d.append(el('b', '', n), l); s.append(d); } top.append(s); w.append(top);
    const next = data.levels.find(l => st[l.id].open && !st[l.id].passed), go = el('button', 'go');
    const seenAny = Object.values(items).filter(i => i.main && S.prog[i.id]).length;
    if (next) { go.append(rounds() ? '繼續闖關' : '開始', Object.assign(el('small'), { textContent: next.name })); go.onclick = () => start(next.id); } else { go.append('無限複習', Object.assign(el('small'), { textContent: '全部關卡都打完了，來守住這些字' })); go.onclick = () => start('INF'); }
    w.append(go);
    const inf = (S.lv.B1 || {}).passed && next && seenAny >= 5; if (inf) w.append(btn('無限複習：打以前學過的字', 'btn', () => start('INF')));
    for (const [k, n] of [['B', '基礎基地'], ['C', '童話與世界'], ['V', '動詞變身工廠']]) {
      w.append(el('h2', '', n)); const g = el('div', 'lv');
      for (const l of data.levels.filter(x => x.kind === k).sort((a, b) => a.id < b.id ? -1 : 1)) { const x = st[l.id], b = el('button', x.open ? 'open' : ''); b.disabled = !x.open; if (x.passed) b.classList.add('pass'); if (next && next.id === l.id) b.classList.add('next'); b.append(el('b', '', l.name), el('span', '', x.open ? (x.passed ? '★'.repeat(x.stars) + '☆'.repeat(3 - x.stars) : `${x.seen} / ${x.total} 個`) : '未解鎖')); b.onclick = () => start(l.id); g.append(b); }
      w.append(g);
    }
    w.append(el('h2', '', '我的武器')); const gs = el('div', 'guns');
    C.GUNS.forEach((q, i) => { const b = el('button', S.gun === i ? 'sel' : ''); b.disabled = stars < q.s; const c = el('i'); c.style.background = `linear-gradient(90deg,${q.a},${q.b})`; b.append(c, stars < q.s ? `${q.s} 顆星解鎖` : q.n); b.onclick = () => { S.gun = i; S.save('gun'); home(); }; gs.append(b); }); w.append(gs);
    const r = el('div', 'row'); r.append(btn(S.mute ? '打開音效' : '關掉音效', 'btn', () => { S.mute = !S.mute; S.save('mute'); home(); })); w.append(r);
    if (/Line\//i.test(navigator.userAgent)) w.prepend(el('p', '', '請點右上角選單，改用 Safari 或 Chrome 開啟，才聽得到發音。'));
  }
  const rounds = () => S.rounds.length;
  function modal(fill, wide) { const m = $('#modal'); m.replaceChildren(); const c = el('div', 'card' + (wide ? ' wide' : '')); m.append(c); m.hidden = false; m.scrollTop = 0; fill(c); const f = c.querySelector('.main'); f && f.focus({ preventScroll: true }); }
  const closeModal = () => { $('#modal').hidden = true; };

  // ---------- 開始一回合 ----------
  function start(id) {
    A.unlock(); set = S.settingsNow();
    if (!heard && set.listen) { heard = true; return modal(c => { c.append(el('h2', '', '先試一下聲音'), el('p', '', '按下面的按鈕，會念一個英文字。')); const r = el('div', 'row'), test = btn('播放 hello', 'btn main', () => { A.say('hello', ok => { r.replaceChildren(btn('聽得到', 'btn main', () => { A.setOk(true); start(id); }), btn('聽不到', 'btn', () => { A.setOk(false); start(id); }), btn('再播一次', 'btn', () => A.say('hello'))); if (!ok) A.setOk(null); }); }); r.append(test); c.append(r); }); }
    const pick = L.pickRound(id, items, S.prog, today(), set, Math.random); if (!pick.list.length) return home();
    const waves = L.buildWaves(pick.list, items, S.prog, set, id, Math.random, A.speech);
    G = { id, level: data.levels.find(l => l.id === id), list: pick.list, waves, w: -1, qs: [], done: 0, total: waves.reduce((a, x) => a + x.length, 0) + (set.waves >= 3 ? 3 : 0), first: 0, asked: 0, score: 0, combo: 0, shield: 5, broke: false, breaks: 0, events: [], hist: [], k: 1, wrong: new Set(), ms: [], again: {}, t0: Date.now(), rid: S.uid(), state: 'brief', fast: 0, heat: 0, spells: null };
    const lv = data.levels.find(l => l.id === id), diff = set.levels[id + ':d'] || set.difficulty; G.diff = Math.max(1, Math.min(5, +diff || 2)); G.name = lv ? lv.name : '無限複習';
    closeModal(); $('#home').hidden = true; $('#play').hidden = false; C.gunOn = true; hud(); $('#prompt').replaceChildren(); $('#field').replaceChildren(); $('#tiles').hidden = true; $('#note').replaceChildren();
    if (pick.fresh.length) brief(pick.fresh); else nextWave();
  }
  function brief(list) {
    modal(c => {
      c.append(el('h2', '', '裝彈：新字'), el('p', '', '點一下聽發音，念出來，再出發。')); const w = el('div', 'words');
      list.forEach(it => { const b = el('button'), l = el('span'); l.append(el('b', '', it.kind === 'verb' ? `${it.base} → ${it.en}` : it.en)); b.append(l, el('span', '', it.kind === 'verb' ? `${it.zh}・${L.FNAME[it.form]}` : it.zh)); b.onclick = () => A.say(it.en); w.append(b); }); c.append(w);
      const r = el('div', 'row'); r.append(btn('出發', 'btn main', () => { closeModal(); nextWave(); }), btn('回地圖', 'btn', home)); c.append(r);
    });
  }
  function nextWave() {
    G.w++; if (G.w > 0) { G.shield = Math.min(5, G.shield + 1); hud(); }
    if (G.w < G.waves.length) { G.qs = G.waves[G.w].map(x => ({ ...x })); return banner(`第 ${G.w + 1} 波`, next); }
    if (set.waves >= 3 && !G.spells) {
      const c = L.shuffle(G.list.filter(L.canSpell), Math.random), bad = c.filter(i => G.wrong.has(i.id)); G.spells = [...new Set([...bad, ...c])].slice(0, 3); G.total += G.spells.length - 3; G.bossN = G.spells.length;
      if (G.spells.length) { C.boss = { x: C.W / 2, y: C.H * .44, s: Math.min(C.W, C.H) * .13, k: G.done, hp: 1, hurt: 0 }; layBoss(); return banner('魔王來了！射字母拼出單字', nextSpell); }
    }
    finish();
  }
  const layBoss = () => { if (!C.boss) return; const wide = C.H < 480; C.boss.x = C.W * (wide ? .5 : .5); C.boss.y = wide ? C.H * .52 : C.H * .42; C.boss.s = Math.min(C.W * .17, C.H * (wide ? .11 : .125)); };
  function banner(t, f) { G.state = 'banner'; note(t); $('#prompt').style.visibility = 'hidden'; after(1.3, () => { note(); $('#prompt').style.visibility = ''; f(); }); }
  function note(t, cls, sub) { const n = $('#note'); n.replaceChildren(); if (t) { const d = el('div'); d.append(el('div', cls || '', t)); if (sub) d.append(el('div', '', sub)); n.append(d); } }
  function hud() { const s = $('#shield'); s.replaceChildren(...[0, 1, 2, 3, 4].map(i => el('i', i < G.shield ? '' : 'off'))); s.setAttribute('aria-label', `護盾 ${G.shield}`); const p = el('i'); p.style.width = Math.min(100, G.done / Math.max(1, G.total) * 100) + '%'; $('#prog').replaceChildren(p); $('#score').textContent = G.score; }

  // ---------- 一般題 ----------
  function sentence(text, fill, mark) { const d = el('div', 'en'); text.split(/(\{[^}]*\}|___)/).forEach(p => { if (p === '___') d.append(el('span', 'blank', fill || '\u00a0')); else if (p[0] === '{') d.append(mark ? el('em', '', p.slice(1, -1)) : p.slice(1, -1)); else d.append(p); }); return d; }
  function prompt(q, reveal) {
    const p = $('#prompt'); p.replaceChildren();
    if (q.type === 'zh2en') p.append(el('div', 'big', q.zh));
    else if (q.type === 'listen') { p.append(btn('🔊 再聽一次', 'hear', () => A.say(q.say))); p.append(el('div', 'sub', reveal ? `${q.answer} ＝ ${q.zh}` : '聽到什麼字，就射什麼字')); }
    else if (q.type === 'cloze') p.append(sentence(q.text, reveal && q.answer), el('div', 'sub', q.zh));
    else if (q.type === 'morph') { p.append(el('div', 'big', `${q.base} → ${reveal ? q.answer : L.FHINT[q.form]}`), el('div', 'sub', `${q.zh}・${L.FNAME[q.form]}`)); }
    else if (q.type === 'clue') p.append(sentence(q.text, reveal && q.answer, q.markClue || reveal), el('div', 'sub', `（${q.base} ${q.zh}）`));
  }
  function next() {
    if (!G) return; if (!G.qs.length) return nextWave();
    const x = G.qs.shift(); G.cur = x; const pr = S.prog[x.it.id], n = phone() ? 3 : L.OPTS[G.diff - 1];
    let type = x.type; if (type === 'listen' && !A.speech) { type = 'zh2en'; x.fb = true; }
    const q = G.q = L.makeQ(x.it, type, n, items, pr ? pr.box : 0, Math.random); q.fb = !!x.fb; q.tries = 0; G.state = 'think'; C.foes = []; $('#field').replaceChildren(); note(); prompt(q);
    if (type === 'listen') A.say(q.say, ok => { if (!ok && G && G.q === q && q.tries === 0) { q.type = 'zh2en'; q.fb = true; prompt(q); } });
    after(1.2, spawn);
  }
  function slots(n) {
    const W = C.W, H = C.H, top = $('#prompt').getBoundingClientRect().bottom, small = phone(), big = !small && H >= 700, fw = big ? Math.min(230, Math.max(180, W / 5 - 6)) : small ? 148 : 172, fh = H < 480 ? 104 : big ? 210 : small ? 122 : 140, floor = H - Math.min(110, H * .2), out = [];
    const perRow = Math.max(1, Math.floor((W - 8) / fw)), rows = Math.ceil(n / perRow);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / perRow), inRow = r < rows - 1 ? perRow : n - perRow * (rows - 1), cI = i - r * perRow, cw = Math.min(W / inRow, fw * 1.6), x = W / 2 + (cI - (inRow - 1) / 2) * cw, y0 = top + 8 + r * (fh + 6), room = Math.max(0, floor - (top + 8 + rows * (fh + 6))); out.push({ x, y0, y1: y0 + room, w: fw, h: fh }); }
    return out;
  }
  function spawn() {
    const q = G.q, sl = slots(q.options.length), f = $('#field'); G.state = 'aim'; G.lock = .4; G.age = 0; G.fall = L.FALL[G.diff - 1] / G.k; G.shown = performance.now();
    C.foes = q.options.map((o, i) => { const b = el('button', 'foe lock' + (phone() ? ' sm' : C.H >= 700 ? ' lg' : '') + (o.length > 10 ? ' long' : '')); b.append(el('span', '', o), el('small', '', i + 1)); b.dataset.o = o; b.style.width = sl[i].w + 'px'; b.setAttribute('aria-label', o); const foe = { o, b, k: (G.done * 3 + i) % 5, s: 34, hurt: 0, sl: sl[i], x: 0, y: 0 }; b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); shoot(foe); }; b.onclick = e => { if (e.detail === 0) shoot(foe); }; f.append(b); return foe; }); place(0);
  }
  function place(dt) { const p = Math.min(1, G.age / G.fall); C.foes.forEach((f, i) => { const s = f.sl; f.y = s.y0 + (s.y1 - s.y0) * p; f.s = s.h * (.23 + .08 * p); const bob = Math.sin(performance.now() / 420 + i) * 3; f.b.style.transform = `translate(${s.x - s.w / 2}px,${f.y}px)`; f.x = s.x; const y = f.y; f.cy = y; f.drawY = y + f.s * 1.15 + bob; }); C.foes.forEach(f => { f.y = f.drawY; }); }
  function record(q, ok, chosen, ms) {
    const id = q.itemId, b0 = (S.prog[id] || {}).box || 0; if (q.tries === 0) S.prog[id] = L.review(S.prog[id], ok, q.type, q.fb, today());
    G.events.push({ id: S.uid(), rid: G.rid, at: new Date().toISOString(), item: id, q: q.type, ans: q.answer, ch: chosen, ok, att: q.tries + 1, ms: Math.round(ms), b0, b1: S.prog[id].box, fb: !!q.fb });
    S.set('live', { rid: G.rid, level: G.id, t0: G.t0, events: G.events }); S.save('prog');
    if (q.tries === 0 && !G.cur.re) { G.asked++; if (ok) G.first++; G.ms.push(ms); }
    if (q.tries === 0) { G.hist.push(ok); if (set.auto) G.k = L.adapt(G.hist, G.k); if (!ok) G.wrong.add(id); }
  }
  function lose() { G.shield--; C.hurt(); if (G.shield <= 0) { G.broke = true; G.breaks++; return true; } hud(); return false; }
  const rebuild = f => { G.state = 'hold'; hud(); note('護盾重新充電中…', 'bad', '5 秒後回來，慢慢看清楚再開火'); after(5, () => { G.shield = 3; hud(); note(); f(); }); };
  function shoot(foe) {
    if (!G || G.paused || !['aim', 'must'].includes(G.state) || G.lock > 0) return; if (G.heat > 0) return A.dry();
    const q = G.q, ok = foe.o === q.answer, ms = performance.now() - G.shown; C.fire(foe.x, foe.y); A.shot(); foe.hurt = .15;
    if (G.state === 'must') { if (ok) { kill(foe); G.state = 'done'; note(); after(.7, wrapUp); } return; }
    record(q, ok, foe.o, ms);
    if (ok) { G.fast = 0; if (q.tries === 0) { G.combo++; G.score += 100 + Math.min(50, G.combo * 10 - 10); } else G.score += 40; kill(foe); C.foes.forEach(f => f.b.remove()); G.state = 'done'; prompt(q, true); A.say(q.say); note(q.tries === 0 && G.combo >= 3 ? `連擊 ×${G.combo}` : '', 'good'); hud(); return after(q.type === 'clue' || q.type === 'cloze' ? 1.5 : 1.1, wrapUp); }
    A.bad(); G.combo = 0; G.heat = 1; q.tries++; G.fast = ms < 800 ? G.fast + 1 : 0; const dead = lose();
    foe.b.remove(); C.foes = C.foes.filter(f => f !== foe);
    const cont = () => { if (G.fast >= 3) { G.fast = 0; G.state = 'hold'; note('先看題目，再開火', 'bad'); return after(3, () => { note(); resume(); }); } resume(); };
    const resume = () => { if (q.tries >= 2) return must(); G.state = 'aim'; G.shown = performance.now(); };
    if (dead) return rebuild(cont);
    G.state = 'hold'; const other = Object.values(items).find(i => i.kind === 'word' && i.en === foe.o);
    note(q.tries >= 2 ? `你射到 ${foe.o}` : `你射到 ${foe.o}${other && q.base == null ? ' ＝ ' + other.zh : ''}`, 'bad', q.tries >= 2 ? '' : (q.base ? q.rule.split('：')[0] : '再找一次')); after(1.5, () => { note(); cont(); });
  }
  function must() { G.state = 'must'; G.lock = .3; prompt(G.q, true); A.say(G.q.say); note(G.q.rule, 'good', `射中 ${G.q.answer} 繼續`); C.foes.forEach(f => { if (f.o === G.q.answer) f.b.classList.add('key'); else f.b.remove(); }); C.foes = C.foes.filter(f => f.o === G.q.answer); requeue(); }
  function requeue() { const x = G.cur, id = x.it.id; if ((G.again[id] || 0) >= 2) return; G.again[id] = (G.again[id] || 0) + 1; G.qs.splice(Math.min(3, G.qs.length), 0, { it: x.it, type: x.type, re: true }); }
  function kill(foe) { C.burst(foe.x, foe.y, foe.k); A.boom(); foe.b.remove(); C.foes = C.foes.filter(f => f !== foe); }
  function wrapUp() { if (!G) return; if (G.q.tries === 1 && G.state === 'done') requeue(); if (!G.cur.re) G.done++; C.foes = []; $('#field').replaceChildren(); hud(); next(); }
  function timeout() { const q = G.q; record(q, false, '__timeout', G.fall * 1000); A.bad(); G.combo = 0; q.tries = 2; if (lose()) rebuild(must); else must(); }

  // ---------- 魔王：拼字 ----------
  function nextSpell() {
    if (!G) return; const it = G.spells.shift(); if (!it) { C.boss = null; $('#tiles').hidden = true; return finish(); }
    G.cur = { it }; const q = G.q = L.makeSpell(it, Math.random); q.tries = 0; q.bad = 0; q.got = 0; G.state = 'spell'; G.shown = performance.now(); note(); drawSpell(); const t = $('#tiles'); t.hidden = false; t.className = C.H < 480 && C.W >= 600 ? 'wide' : ''; t.replaceChildren(...q.tiles.map(ch => { const b = el('button', '', ch); b.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); letter(b, ch); }; b.onclick = e => { if (e.detail === 0) letter(b, ch); }; return b; })); A.say(q.say);
  }
  function drawSpell() { const q = G.q, p = $('#prompt'); p.replaceChildren(); const s = el('div', 'slots'); q.answer.split('').forEach((ch, i) => { const h = q.hide.indexOf(i); s.append(el('i', h < 0 ? '' : h < q.got ? 'f' : 'h', h < 0 || h < q.got ? ch : '\u00a0')); }); p.append(s, el('div', 'sub', q.base ? `${q.base} ${q.zh} → ${L.FNAME[q.form]}` : q.zh)); }
  function letter(b, ch) {
    if (!G || G.paused || G.state !== 'spell') return; if (G.heat > 0) return A.dry(); const q = G.q, want = q.answer[q.hide[q.got]].toLowerCase(), B = C.boss;
    if (ch !== want) { q.bad++; A.bad(); G.combo = 0; G.heat = .6; if (q.bad === 1) lose() && (G.shield = 3); hud(); if (q.bad >= 2) [...$('#tiles').children].forEach(x => x.classList.toggle('hint', !x.classList.contains('used') && x.textContent === want)); return; }
    C.fire(B.x, B.y); A.shot(); B.hurt = .12; b.classList.add('used'); [...$('#tiles').children].forEach(x => x.classList.remove('hint')); q.got++; drawSpell(); if (q.got < q.hide.length) { if (q.bad >= 2) { const w = q.answer[q.hide[q.got]].toLowerCase(), h = [...$('#tiles').children].find(x => !x.classList.contains('used') && x.textContent === w); h && h.classList.add('hint'); } return; }
    G.state = 'done'; const ok = q.bad === 0; record(q, ok, ok ? q.answer : '__spell', performance.now() - G.shown); G.done++; if (ok) { G.combo++; G.score += 200; } else G.score += 60; B.hp = G.spells.length / G.bossN; B.hurt = .4; C.burst(B.x, B.y, B.k, 45); A.boom(); A.say(q.say); note(ok ? '拼對了！' : q.rule, 'good'); hud(); if (!G.spells.length) { C.boss = null; A.win(); } after(1.5, nextSpell);
  }

  // ---------- 結算 ----------
  function saveRound(status) {
    const acc = G.asked ? Math.round(G.first / G.asked * 100) : 0, stars = status === 'done' ? L.starsOf(acc, G.broke) : 0;
    if (status === 'done' && G.level) S.lv[G.id] = L.finishLevel(S.lv[G.id], acc, stars, L.levelItems(items, G.id).every(i => S.prog[i.id]), set.pass);
    S.endRound({ rid: G.rid, start: new Date(G.t0).toISOString(), end: new Date().toISOString(), day: L.dayStr(today()), level: G.id, status, diff: G.diff, asked: G.asked, first: G.first, acc, stars, score: G.score, breaks: G.breaks, avgMs: G.ms.length ? Math.round(G.ms.reduce((a, b) => a + b, 0) / G.ms.length) : 0, device: /iPad|Macintosh.*Mobile/.test(navigator.userAgent) ? 'ipad' : /iPhone/.test(navigator.userAgent) ? 'iphone' : /Android/.test(navigator.userAgent) ? 'android' : 'desktop', audio: A.status() }, G.events); S.set('live', null); return { acc, stars };
  }
  function finish() {
    const was = (S.lv[G.id] || {}).passed, s0 = totalStars(), { acc, stars } = saveRound('done'), g = G, now = S.lv[g.id] || {}, s1 = totalStars(); G.state = 'end'; C.gunOn = false; A.win(); const gun = C.GUNS.find(x => x.s > s0 && x.s <= s1);
    modal(c => {
      c.append(el('h2', '', g.level && now.passed && !was ? `過關：${g.name}` : g.name)); const st = el('div', 'stars'); for (let i = 0; i < 3; i++) st.append(el(i < stars ? 'span' : 's', '', '★')); c.append(st, el('p', '', `一次就射中 ${g.first} / ${g.asked} 題・${g.score} 分`));
      if (g.level && !now.passed) { const left = L.levelItems(items, g.id).filter(i => !S.prog[i.id]).length; c.append(el('p', '', left ? `這關還有 ${left} 個新字，再打一次就會出現。` : `一次射中 ${set.pass}% 以上就過關。`)); }
      if (gun) c.append(el('p', '', `解鎖新武器：${gun.n}！回地圖可以換上。`));
      const weak = [...g.wrong].slice(0, 3).map(i => items[i]).filter(Boolean); if (weak.length) { c.append(el('p', '', '下次再打倒它們：')); const w = el('div', 'words'); weak.forEach(it => { const b = el('button'); b.append(el('b', '', it.en), el('span', '', it.kind === 'verb' ? `${it.base} 的${L.FNAME[it.form]}` : it.zh)); b.onclick = () => A.say(it.en); w.append(b); }); c.append(w); }
      const stt = L.levelState(data.levels, items, S.prog, S.lv, set), nx = g.id === 'INF' ? null : (now.passed ? data.levels.find(l => stt[l.id].open && !stt[l.id].passed) : g.level); const r = el('div', 'row'); r.append(btn(g.id === 'INF' ? '再來一回合' : nx ? (nx.id === g.id ? '再打一次' : '下一關') : '無限複習', 'btn main', () => start(g.id === 'INF' ? 'INF' : nx ? nx.id : 'INF')), btn('休息，回地圖', 'btn', home)); c.append(r);
    });
  }
  function pause() { if (!G || G.paused || ['brief', 'end'].includes(G.state)) return; G.paused = true; A.hush(); modal(c => { c.append(el('h2', '', '暫停')); const r = el('div', 'row'); r.append(btn('繼續', 'btn main', () => { closeModal(); G.paused = false; }), btn('離開這回合', 'btn', () => { if (G.events.length) saveRound('aborted'); home(); })); c.append(r); }); }

  // ---------- 主迴圈與操作 ----------
  let last = performance.now();
  function frame(n) {
    const dt = Math.min(.05, (n - last) / 1000) * T.speed; last = n;
    if (G && !G.paused) { for (const j of jobs.slice()) { j.s -= dt; if (j.s <= 0) { jobs.splice(jobs.indexOf(j), 1); j.f(); if (!G) break; } } }
    if (G && !G.paused) { if (G.heat > 0) G.heat -= dt; C.hot = G.heat; if (G.lock > 0 && (G.lock -= dt) <= 0) C.foes.forEach(f => f.b.classList.remove('lock')); if (G.state === 'aim' && C.foes.length) { G.age += dt; if (G.age >= G.fall) timeout(); } if (C.foes.length) place(dt); }
    C.draw(Math.min(.05, dt)); requestAnimationFrame(frame);
  }
  $('#bPause').onclick = pause;
  $('#cv').onpointerdown = e => { if (G && !G.paused && G.state === 'aim' && !(G.lock > 0)) { if (G.heat > 0) return; G.heat = .4; C.fire(e.clientX, e.clientY); A.dry(); } };
  addEventListener('pointermove', e => { if (G && e.pointerType === 'mouse') C.aim = { x: e.clientX, y: e.clientY }; });
  addEventListener('keydown', e => { if (e.key === 'Escape') return pause(); if (!G || G.paused || e.repeat) return; if (/^[1-5]$/.test(e.key) && C.foes[e.key - 1]) shoot(C.foes[e.key - 1]); else if (e.key === ' ') { e.preventDefault(); G.q && (G.q.type === 'listen' || G.q.type === 'spell') && A.say(G.q.say); } else if (G.state === 'spell' && /^[a-z]$/i.test(e.key)) { const b = [...$('#tiles').children].find(x => !x.classList.contains('used') && x.textContent === e.key.toLowerCase()); b ? letter(b, b.textContent) : letter(null, '?'); } });
  addEventListener('resize', () => { C.resize(); if (G && C.foes.length) { const s = slots(C.foes.length); C.foes.forEach((f, i) => f.sl = s[i]); } layBoss(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else S.flush(); });
  document.addEventListener('contextmenu', e => { if (G) e.preventDefault(); });

  // 上次中途關掉的回合，補存成 aborted
  const lv = S.get('live', null); if (lv && lv.events && lv.events.length) { const f = lv.events.filter(e => e.att === 1); S.endRound({ rid: lv.rid, start: new Date(lv.t0).toISOString(), end: lv.events[lv.events.length - 1].at, day: L.dayStr(L.day(lv.t0)), level: lv.level, status: 'aborted', diff: 0, asked: f.length, first: f.filter(e => e.ok).length, acc: 0, stars: 0, score: 0, breaks: 0, avgMs: 0, device: '', audio: '' }, lv.events); S.set('live', null); }
  window.WBG = { get G() { return G; }, T, home, start, shoot: o => { const f = C.foes.find(x => x.o === o); f && shoot(f); } };
  home(); requestAnimationFrame(frame);
  if (S.remote) S.load().then(b => { if (b && b.data) { data = b.data; items = L.buildItems(data); } if (!G && $('#modal').hidden) home(); }); // 視窗開著（試音、老師密碼）時不重畫，免得把它關掉
})();
