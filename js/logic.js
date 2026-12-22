// 純邏輯：不碰畫面，時間與亂數由外部傳入。
(function (g) {
  const DEF = { difficulty: 2, auto: true, listen: true, waves: 3, newPer: 3, pass: 70, rate: 0.85, priority: '', levels: {} };
  const FALL = [12, 10, 8, 7, 6], OPTS = [3, 3, 4, 4, 5], GAP = [0, 1, 2, 4, 7, 14];
  const FNAME = { v2: '過去式 V2', v3: '第三態 V3', ing: '進行式 Ving', ed: '過去式', v1: '原形', vs: '現在式' };
  const FHINT = { v2: '昨天', v3: 'have / has ＿', ing: 'is / are ＿', ed: '昨天' };
  const HOMO = [['new', 'knew'], ['see', 'sea'], ['where', 'wear'], ['night', 'knight'], ['sites', 'sights'], ['buy', 'by']];
  const VONLY = ['be', 'come', 'become', 'run', 'read']; // 這些字的 V2/V3 必須看句子
  const split = s => String(s).split(/[\/（）]/).map(x => x.trim()).filter(Boolean);
  const day = ms => Math.floor((ms + 8 * 3600e3) / 86400e3);
  const dayStr = d => new Date(d * 86400e3).toISOString().slice(0, 10);
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const formsOf = v => { const o = {}; for (const f of ['v1', 'vs', 'v2', 'v3', 'ing']) o[f] = split(v[f]); return o; };

  function buildItems(data) {
    const items = {};
    for (const w of data.words) if (w.on !== false) items['w:' + w.en.toLowerCase()] = { id: 'w:' + w.en.toLowerCase(), kind: 'word', en: w.en, zh: w.zh, levels: w.lv, ex: w.ex || '', main: true, star: !!w.star };
    for (const v of data.verbs) {
      if (v.on === false) continue;
      const F = formsOf(v), sameV3 = F.v2[0] === F.v3[0];
      const reg = !Number(v.fam), forms = reg ? ['ed', 'ing'] : ['v2', 'v3', 'ing'];
      for (const f of forms.concat('v1', 'vs')) {
        const key = f === 'ed' ? 'v2' : f, ss = data.sents.filter(s => s.v === v.v1 && s.f === f);
        const main = forms.includes(f);
        if (!main && !ss.length) continue;
        const id = `v:${v.v1}:${f}`;
        items[id] = { id, kind: 'verb', base: v.v1, form: f, en: F[key][0], answers: F[key], zh: v.zh, levels: [v.lv], F, wrong: v.wrong || [], ss, main, sameV3, star: !!v.star };
      }
    }
    return items;
  }
  const RULE = it => ({
    v2: `昨天發生的事 → 用過去式：${it.base} → ${it.en}`, v3: `看到 have / has / had → 用 V3：${it.en}`,
    ing: it.en.startsWith(it.base) ? (/y$/.test(it.base) ? `y 加 ing 永遠不變：${it.en}` : `be 動詞後面用 Ving：${it.en}`) : `去掉不發音的 e，再加 ing：${it.en}`,
    ed: (/[^aeiou]y$/.test(it.base) ? '子音 ＋ y → 把 y 變 i 再加 ed：' : /^stop/.test(it.base) ? '短母音 ＋ 子音 → 子音寫兩次再加 ed：' : /e$/.test(it.base) ? 'e 結尾 → 只加 d：' : '規則動詞 → 加 ed：') + it.en,
    v1: `did not / will / 很多人的現在式 → 用原形：${it.en}`, vs: `主詞是一個人 → 動詞加 s：${it.en}` }[it.form]);

  function typesFor(it, o) {
    if (it.kind === 'word') { const t = ['zh2en']; if (o.listen && it.en !== 'read') t.push('listen'); if (it.ex.includes('___')) t.push('cloze'); return t; }
    const t = [];
    if (it.main && !(VONLY.includes(it.base) && it.form !== 'ing') && !(it.F.v1[0] === it.en)) t.push('morph');
    if (it.ss.length) t.push('clue');
    return t;
  }
  function lookalike(a, b) { let s = 0; if (a[0] === b[0]) s += 3; if (a.slice(0, 2) === b.slice(0, 2)) s += 2; if (a.slice(-2) === b.slice(-2)) s += 2; return s - Math.abs(a.length - b.length) * 0.4; }
  const isHomo = (a, b) => HOMO.some(h => h.includes(a) && h.includes(b));

  function makeQ(it, type, n, items, box, rnd) {
    const q = { itemId: it.id, type, zh: it.zh, say: it.en };
    if (it.kind === 'word') {
      q.answer = it.en;
      const lvKind = it.levels[0][0];
      const pool = Object.values(items).filter(x => x.kind === 'word' && x.en !== it.en && x.zh !== it.zh && !(type === 'listen' && isHomo(x.en, it.en)));
      const near = pool.filter(x => x.levels[0][0] === lvKind);
      const cand = (near.length >= n - 1 ? near : pool).map(x => ({ e: x.en, s: lookalike(it.en, x.en) + rnd() * 3 })).sort((a, b) => b.s - a.s);
      q.options = [it.en, ...cand.slice(0, n - 1).map(x => x.e)];
      if (type === 'cloze') q.text = it.ex;
      q.rule = `${it.en} ＝ ${it.zh}`;
    } else {
      let ans = it.answers[0];
      if (type === 'clue') { const s = it.ss[Math.floor(rnd() * it.ss.length)]; ans = s.a; q.text = s.t; q.markClue = box < 3; }
      q.answer = q.say = ans; q.base = it.base; q.form = it.form; q.rule = RULE(Object.assign({}, it, { en: ans }));
      const bad = new Set([ans, ...it.answers.filter(() => it.base !== 'be')]);
      if (it.form === 'ing') it.F.v3.forEach(x => ['go', 'come', 'do', 'be'].includes(it.base) && bad.add(x));
      if (it.base === 'show') bad.add('shown');
      if (it.base === 'weave') bad.add('weaved');
      const real = [...new Set([].concat(it.F.v1, it.F.vs, it.F.v2, it.F.v3, it.F.ing))].filter(x => !bad.has(x));
      const isIng = it.form === 'ing', wr = box >= 1 ? it.wrong.filter(x => /ing$/.test(x) === isIng && !bad.has(x)) : [];
      q.options = [ans, ...new Set([...shuffle(wr, rnd).slice(0, 1), ...shuffle(real, rnd)])].slice(0, n);
    }
    q.options = shuffle(q.options, rnd);
    return q;
  }

  function makeSpell(it, rnd) {
    const w = it.en, L = w.split(''), idx = L.map((c, i) => i).filter(i => /[a-z]/i.test(L[i]));
    let hide;
    if (idx.length <= 6) hide = idx;
    else if (it.kind === 'verb') { let p = 0; while (p < it.base.length && w[p] === it.base[p]) p++; hide = idx.filter(i => i >= p).slice(-4); if (hide.length < 2) hide = idx.slice(-3); }
    else { const v = idx.filter(i => i > 0 && /[aeiou]/.test(L[i])); hide = shuffle(v, rnd).slice(0, 3); if (hide.length < 3) hide = hide.concat(shuffle(idx.filter(i => i > 0 && !hide.includes(i)), rnd).slice(0, 3 - hide.length)); hide.sort((a, b) => a - b); }
    const need = hide.map(i => L[i].toLowerCase()), extra = shuffle('aeioutnrsldgy'.split('').filter(c => !need.includes(c)), rnd).slice(0, Math.max(1, Math.min(3, 8 - need.length)));
    return { itemId: it.id, type: 'spell', zh: it.zh, answer: w, say: w, base: it.base, form: it.form, hide, tiles: shuffle(need.concat(extra), rnd).slice(0, 99), rule: it.kind === 'verb' ? RULE(it) : `${w} ＝ ${it.zh}` };
  }

  // 間隔複習：每天只看第一次作答，最多升一盒
  function review(p, ok, type, fallback, today) {
    p = Object.assign({ box: 0, due: 0, seen: 0, right: 0, lapses: 0, last: -1 }, p);
    p.seen++; if (ok) p.right++;
    if (p.last === today) return p;
    p.last = today;
    if (ok) {
      const strong = !fallback && type !== 'zh2en';
      if (p.box < 2 || strong) p.box = Math.min(5, p.box + 1);
    } else { if (p.box > 0) { p.box = 1; } p.lapses++; }
    p.due = today + (ok ? Math.max(1, GAP[p.box]) : 1);
    return p;
  }

  const levelItems = (items, id) => Object.values(items).filter(i => i.main && i.levels.includes(id));
  function pickRound(levelId, items, prog, today, set, rnd) {
    const all = Object.values(items).filter(i => i.main), seen = all.filter(i => prog[i.id]);
    if (levelId === 'INF') {
      const k = i => { const p = prog[i.id]; return (p.due <= today ? 0 : 10) + p.box + rnd() * 2; };
      return { fresh: [], list: seen.map(i => [k(i), i]).sort((a, b) => a[0] - b[0]).slice(0, 10).map(x => x[1]) };
    }
    const lv = levelItems(items, levelId), due = seen.filter(i => prog[i.id].due <= today).sort((a, b) => prog[a.id].due - prog[b.id].due);
    const cap = due.length > 30 ? 1 : (lv.length <= 5 ? 5 : Math.max(set.newPer, lv.filter(i => !prog[i.id]).length <= 4 ? 4 : set.newPer));
    const fresh = lv.filter(i => !prog[i.id]).sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0)).slice(0, cap);
    const list = fresh.slice(), add = a => a.forEach(i => { if (list.length < 10 && !list.includes(i)) list.push(i); });
    add(shuffle(lv.filter(i => prog[i.id]), rnd)); add(due.slice(0, 5));
    return { fresh, list };
  }
  function buildWaves(list, items, prog, set, level, rnd, allowListen) {
    const n = list.length <= 3 ? 5 : 7, o = { listen: allowListen && set.listen }, waves = [[], []];
    let carry = shuffle(list.slice(0, n), rnd), rest = list.slice(n); // 新字排在 list 最前面，保證第一波就考到
    const spread = (prefer) => { const out = []; let bag = carry; carry = shuffle(rest, rnd); while (out.length < n) { if (!bag.length) bag = shuffle(list, rnd); const it = bag.shift(); if (list.length > 1 && out.length && out[out.length - 1].it === it) { bag.push(it); continue; } const t = typesFor(it, o); if (!t.length) continue; const p = prefer.filter(x => t.includes(x)); const c = p.length ? p : t; out.push({ it, type: c[Math.floor(rnd() * c.length)] }); } return out; };
    waves[0] = spread(['zh2en', 'listen', 'morph']); waves[1] = spread(['cloze', 'listen', 'clue']);
    if (level && level[0] === 'V') { const b = Object.values(items).filter(i => !i.main && i.ss.length); if (b.length) waves[1].splice(3, 0, { it: b[Math.floor(rnd() * b.length)], type: 'clue' }); }
    return waves.slice(0, Math.max(1, Math.min(2, set.waves)));
  }
  const canSpell = it => it.main && !(it.kind === 'verb' && VONLY.includes(it.base) && it.form !== 'ing');

  function levelState(levels, items, prog, lv, set) {
    let open = 0; const out = {};
    for (const l of levels) {
      const s = lv[l.id] || {}, its = levelItems(items, l.id), force = set.levels[l.id];
      const cleared = s.passed || (s.tries || 0) >= 3;
      let isOpen = cleared || s.rounds > 0; if (!cleared && open < 2) { isOpen = true; open++; }
      if (set.priority && l.id.startsWith(set.priority)) isOpen = true;
      if (force === 'open') isOpen = true; if (force === 'closed' || !its.length) isOpen = false;
      out[l.id] = { open: isOpen, passed: !!s.passed, stars: s.stars || 0, total: its.length, seen: its.filter(i => prog[i.id]).length, mastered: its.filter(i => prog[i.id] && prog[i.id].box >= 4).length };
    }
    return out;
  }
  function finishLevel(s, acc, stars, allSeen, pass) {
    s = Object.assign({ rounds: 0, tries: 0, stars: 0, passed: false }, s); s.rounds++;
    if (allSeen && acc >= pass) s.passed = true; else if (!s.passed) s.tries = acc >= pass ? s.tries : s.tries + 1;
    s.stars = Math.max(s.stars, stars); s.lastAcc = acc; return s;
  }
  const starsOf = (acc, broke) => { const s = acc >= 90 ? 3 : acc >= 75 ? 2 : acc >= 60 ? 1 : 0; return broke ? Math.min(1, s) : s; };
  const adapt = (hist, k) => { const h = hist.slice(-8); if (h.length < 5) return k; const a = h.filter(Boolean).length / h.length; return Math.max(0.7, Math.min(1.2, a >= 0.85 ? k * 1.1 : a < 0.6 ? k * 0.85 : k)); };
  const csvCell = x => { x = x == null ? '' : String(x); if (/^[=+\-@\t\r]/.test(x) && isNaN(Number(x))) x = "'" + x; return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
  const csv = rows => '\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');
  function cleanSettings(s) { const o = Object.assign({}, DEF, s || {}); const num = (k, a, b) => { const v = Number(o[k]); o[k] = o[k] !== '' && o[k] != null && isFinite(v) ? Math.max(a, Math.min(b, v)) : DEF[k]; }; num('difficulty', 1, 5); o.difficulty = Math.round(o.difficulty); num('waves', 1, 3); o.waves = Math.round(o.waves); num('newPer', 1, 6); num('pass', 30, 100); num('rate', 0.5, 1.2); o.levels = o.levels && typeof o.levels === 'object' ? o.levels : {}; o.auto = o.auto !== false; o.listen = o.listen !== false; o.priority = String(o.priority || ''); return o; }
  const api = { DEF, FALL, OPTS, FNAME, FHINT, day, dayStr, shuffle, buildItems, typesFor, makeQ, makeSpell, review, pickRound, buildWaves, canSpell, levelState, levelItems, finishLevel, starsOf, adapt, csv, cleanSettings, isHomo };
  g.WB = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
