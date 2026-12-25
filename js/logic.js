// 英文特務：純邏輯。不碰畫面，日期與亂數都由外部傳入。
(function (g) {
  const CAP = { 1: 5, 2: 5, 3: 6, 4: 7, 5: 99 }, SEE = 5, LEARN = 3, PLACES = ['tree', 'car', 'bus', 'box', 'door', 'house', 'shop', 'park', 'desk', 'bed', 'wall', 'bike'];
  // 每個地點合理的位置
  const FIT = { tree: ['under', 'near', 'next to'], car: ['in', 'on', 'near', 'next to'], bus: ['in', 'near', 'next to'], box: ['in', 'on', 'near', 'next to'], door: ['near', 'next to'], house: ['in', 'on', 'near', 'next to'], shop: ['in', 'near', 'next to'], park: ['in', 'near'], desk: ['on', 'under', 'near', 'next to'], bed: ['on', 'under', 'near', 'next to'], wall: ['on', 'near', 'next to'], bike: ['on', 'near', 'next to'] };
  const ORDERS = [['go', 'left'], ['go', 'right'], ['go', 'up'], ['go', 'down'], ['run', 'left'], ['run', 'right'], ['look', 'up'], ['look', 'down'], ['look', 'left'], ['look', 'right'], ['stop', 'the', 'spy']];
  const ASK = { where: ['where', 'is', 'the', 'spy'], who: ['who', 'is', 'the', 'spy'], has: ['what', 'does', 'the', 'spy', 'have'], doing: ['what', 'is', 'the', 'spy', 'doing'] };
  const ACTS = ['walking', 'sitting', 'waving', 'eating', 'jumping', 'running', 'sleeping', 'looking']; // 路人看得到的動作
  const NEED = { where: '問出間諜在哪裡', who: '問出間諜的長相', has: '問出間諜帶著什麼', doing: '問出間諜正在做什麼' };
  const CARDS = [
    { id: 'color', en: 'I can say colors.', zh: '我會說顏色' }, { id: 'num', en: 'I can use numbers.', zh: '我會用數字' },
    { id: 'where', en: 'I can say where it is.', zh: '我會說東西在哪裡' }, { id: 'who', en: 'I can say who it is.', zh: '我會描述一個人' },
    { id: 'has', en: 'I can say what they have.', zh: '我會說別人帶著什麼' }, { id: 'ask', en: 'I can ask a question.', zh: '我會問問題' },
    { id: 'order', en: 'I can use action words.', zh: '我會用動作指令' }, { id: 'sent', en: 'I can say a full sentence.', zh: '我會說完整的句子' }];
  const day = ms => Math.floor((ms + 8 * 3600e3) / 86400e3), dayStr = d => new Date(d * 86400e3).toISOString().slice(0, 10);
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const one = (a, r) => a[Math.floor(r() * a.length)], uniq = a => [...new Set(a)];

  // ---------- 字 ----------
  const byWord = words => Object.fromEntries(words.map(w => [w.en, w]));
  const openWords = (words, set, lv) => words.filter(w => w.lv <= lv && !(set.off || []).includes(w.en) && (!w.pack || set.packs[w.pack]));
  const status = p => !p || !p.seen ? '新字' : (p.days || []).length >= LEARN ? '會了' : p.seen < SEE ? '只看過' : '練習中';
  const learned = p => !!p && (p.days || []).length >= LEARN;
  const blank = p => Object.assign({ seen: 0, right: 0, miss: 0, days: [], last: 0 }, p, { days: ((p || {}).days || []).slice() });
  function see(prog, ws, today) { uniq(ws).forEach(w => { const p = prog[w] = blank(prog[w]); p.seen++; p.last = today; }); }
  // 第一次就對、沒用提示，才算「用對」；同一天只算一天
  function use(prog, ws, ok, hint, today) { uniq(ws).forEach(w => { const p = prog[w] = blank(prog[w]); p.last = today; if (!ok) p.miss++; else if (!hint) { p.right++; if (!p.days.includes(today)) p.days = p.days.concat(today).sort((a, b) => a - b).slice(0, 10); } }); }
  const mergeWord = (a, b) => { a = blank(a); b = blank(b); return { seen: Math.max(a.seen, b.seen), right: Math.max(a.right, b.right), miss: Math.max(a.miss, b.miss), last: Math.max(a.last, b.last), days: uniq(a.days.concat(b.days)).sort((x, y) => x - y).slice(0, 10) }; };
  const cardable = (w, prog, cx) => ((prog[w] || {}).seen || 0) >= SEE || !!(cx.fixed && cx.W[w] && cx.W[w].lv < cx.level);

  // ---------- 句子 ----------
  const art = next => /^[aeiou]/.test(next) ? 'an' : 'a';
  const noun = (...w) => { w = w.filter(Boolean); return w[w.length - 1] === 'glasses' ? w : [art(w[0]), ...w]; };
  const locCards = l => l.n ? [l.prep, l.place, l.n] : [l.prep, 'the', l.place];
  function cardsOf(f, subj) {
    const S = subj && subj !== 'spy' ? [subj] : ['the', 'spy'];
    if (f.k === 'order') return f.words.slice();
    if (f.k === 'where') return [...S, 'is', ...locCards(f)];
    if (f.k === 'who') return S.length === 1 ? [...S, 'is', f.size] : [...S, 'is', ...noun(f.size, f.type)];
    if (f.k === 'has') return [...S, 'has', ...noun(f.big, f.color, f.item)];
    if (f.k === 'doing') return [...S, 'is', f.act];
    if (f.k === 'clue') return ['find', 'the', f.type, 'with', ...noun(f.color, f.item)];
  }
  const text = (cards, end = '.') => { const s = cards.join(' '); return s[0].toUpperCase() + s.slice(1) + end; };
  const wordsIn = cards => uniq(cards.filter(c => !['find', 'number'].includes(c)));
  const keyWords = f => f.k === 'where' ? (f.n ? [f.prep, f.place, f.n] : [f.prep, f.place]) : f.k === 'who' ? [f.size, f.type] : f.k === 'has' ? [f.big, f.color, f.item].filter(Boolean) : f.k === 'doing' ? [f.act] : f.words.filter(w => w !== 'the');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- 一局的地圖 ----------
  function weigh(list, prog, today, r) { // 還沒學會、今天還沒用對的字優先
    const w = list.map(x => { const p = prog[x] || {}; return learned(p) ? 1 : (p.days || []).includes(today) ? 2 : 6; }); let t = w.reduce((a, b) => a + b, 0) * r();
    for (let i = 0; i < list.length; i++) if ((t -= w[i]) <= 0) return list[i]; return list[list.length - 1];
  }
  function pool(cx, lv) { const o = {}; openWords(cx.words, cx.set, lv).forEach(w => (o[w.cat] = o[w.cat] || []).push(w.en)); return Object.assign({ 顏色: [], 數字: [], 地點: [], 人物: [], 物品: [], 大小: [], 位置: [], 動作: [], 進行式: [] }, o); }
  const COLORED = i => !['dog', 'cat', 'glasses'].includes(i), or = (a, d) => a.length ? a : d;
  // 這個人符不符合一條線索
  function fits(p, f) {
    const it = p.items[f.item];
    if (f.k === 'clue') return p.type === f.type && !!it && (it.color || null) === (f.color || null);
    if (f.k === 'where') return p.place === f.place && p.prep === f.prep && (p.n || null) === (f.n || null);
    if (f.k === 'who') return p.size === f.size && p.type === f.type;
    if (f.k === 'has') return !!it && (it.color || null) === (f.color || null) && (!f.big || it.big === f.big);
    if (f.k === 'doing') return p.act === f.act; return true;
  }
  const looksLike = (p, q, ...its) => p.type === q.type && p.size === q.size && its.every(i => !i || p.items[i] && p.items[i].color === q.items[i].color);
  const clueCount = (set, level) => set.clues || (level <= 2 ? 2 : 3);
  // 一個案子：收滿 needs 剛好剩間諜；最後一條之前至少 2 人；至少 2 人只差 1 條
  function genRound(cx) {
    const { prog, today, rnd: r, level } = cx, P = pool(cx, level), pick = a => { const c = level > 1 ? a.filter(w => cardable(w, prog, cx)) : []; return weigh(c.length && r() < .85 ? c : a, prog, today, r); }; // 出字卡前要先看熟
    const types = or(P.人物, ['boy']), sizes = or(P.大小, ['big']), colors = or(P.顏色, ['red']), items = or(P.物品, ['hat']), acts = P.進行式;
    const bigs = ['big', 'small'].filter(s => sizes.includes(s));
    const thing = (i, c) => ({ item: i, color: COLORED(i) ? c || one(colors, r) : null, big: cx.set.packs.adj && bigs.length && ['bag', 'hat', 'cap'].includes(i) ? one(bigs, r) : null });
    const mk = o => Object.assign({ type: one(types, r), size: one(sizes, r), items: {}, act: one(ACTS, r) }, o);
    const head = i => ['hat', 'cap'].includes(i), pet = i => ['dog', 'cat'].includes(i), sack = i => ['bag', 'backpack'].includes(i), clash = (a, b) => a === b || head(a) && head(b) || pet(a) && pet(b) || sack(a) && sack(b);
    const i1 = pick(or(items.filter(COLORED), ['hat'])), rest = items.filter(i => !clash(i, i1)), i2 = rest.length ? pick(rest) : null;
    const spy = mk({ type: pick(types), size: pick(sizes), spy: true }), saysAct = level >= 3 && acts.length > 0; if (saysAct) spy.act = pick(acts);
    spy.items[i1] = thing(i1, pick(colors)); if (i2) spy.items[i2] = thing(i2, pick(colors));
    const clue = { k: 'clue', type: spy.type, color: spy.items[i1].color, item: i1 }, facts = {};
    const oSize = sizes.filter(s => s !== spy.size), oAct = ACTS.filter(a => a !== spy.act);
    if (oSize.length) facts.who = { k: 'who', size: spy.size, type: spy.type };
    if (i2) facts.has = Object.assign({ k: 'has', item: i2, color: spy.items[i2].color }, spy.items[i2].big ? { big: spy.items[i2].big } : {});
    if (saysAct) facts.doing = { k: 'doing', act: spy.act };
    // 要問哪幾條
    const N = clueCount(cx.set, level), known = P.地點.filter(p => FIT[p].some(x => P.位置.includes(x))), W0 = known.length > 0, target = W0 ? pick(known) : one(PLACES, r), door = target === 'door' && P.數字.length > 0;
    const desc = shuffle(Object.keys(facts), r), needs = desc.slice(0, W0 ? N - 1 : N); if (W0) needs.splice(door ? needs.length : Math.floor(r() * (needs.length + 1)), 0, 'where'); const last = needs[needs.length - 1];
    // 和間諜一樣，只有一點不同
    const copy = k => { const p = { type: spy.type, size: spy.size, act: spy.act, items: JSON.parse(JSON.stringify(spy.items)) }; if (k === 'who') p.size = one(oSize, r); if (k === 'doing') p.act = one(oAct, r); if (k === 'has') { const c = colors.filter(x => x !== spy.items[i2].color); if (COLORED(i2) && c.length && r() < .6) p.items[i2].color = one(c, r); else delete p.items[i2]; } return p; };
    const twin = W0 && last !== 'where', people = [spy]; if (twin) people.push(copy(last)); // 和間諜在一樣的地點
    const spoof = !door, near2 = 1 + twin + (W0 && spoof) + (W0 && spoof && twin); if (spoof) { const p = copy(), c = colors.filter(x => x !== spy.items[i1].color); if (c.length) p.items[i1].color = one(c, r); else delete p.items[i1]; if (level >= 3 && !needs.includes('doing')) p.act = one(oAct, r); p.pal = true; people.push(p); if (twin) { const z = JSON.parse(JSON.stringify(p)), t = people[1]; delete z.pal; z.size = t.size; if (last === 'doing') z.act = t.act; if (last === 'has') { if (t.items[i2]) z.items[i2] = JSON.parse(JSON.stringify(t.items[i2])); else delete z.items[i2]; } people.push(z); } } else if (twin) people[1].pal = true;
    if (W0) people.push(copy(), ...(twin && spoof && needs.includes('doing') ? [] : [copy()])); else people.push(copy(last), copy(last)); needs.filter(k => k !== 'where' && k !== last).slice(0, 1).forEach(k => (k === 'doing' || !needs.includes('doing')) && people.push(copy(k)));
    const total = Math.max(people.length, needs.includes('doing') ? 10 : 8 + Math.floor(r() * 3)); while (people.length < total) { const p = mk({ act: one(level >= 3 ? oAct : ACTS, r) }); if (r() < .9) { const i = one(items, r); p.items[i] = thing(i); } if (fits(p, clue)) p.items = {}; people.push(p); }
    // 第 3 級起：間諜的動作和大家不一樣，只有長相不符的人也做同一個動作；要問動作時，差別只在位置的人才也跟著做
    if (level >= 3) { if (!needs.includes('doing')) people.forEach((p, i) => { if (i && fits(p, clue)) p.act = one(oAct, r); }); if (!people.some(p => p !== spy && p.act === spy.act && !looksLike(p, spy, i1, i2))) people[people.length - 1].act = spy.act; }
    // 地點：12 格。留兩格空的、學過的地點，讓間諜被驚動時可以搬家
    const preps = P.位置, nums = P.數字, okPrep = pl => { const f = FIT[pl].filter(x => preps.includes(x)); return f.length ? f : ['near']; }, used = [], num = () => { const n = one(or(nums.filter(x => !used.includes(x)), nums), r); used.push(n); return n; };
    const kn = shuffle(known.filter(x => x !== target && x !== 'door'), r), free = kn.length ? [kn[0], kn[0]] : [], more = shuffle(PLACES.filter(x => x !== target && !free.includes(x)), r), spots = Array(near2).fill(target).concat( door ? ['door', 'door'].slice(0, Math.min(2, nums.length - 1)) : [], more).slice(0, 12 - free.length).map(p => ({ place: p }));
    spots.forEach((s, i) => { if (s.place === 'door' && nums.length) s.n = i || !door ? num() : (used.push(s.n = pick(nums)), s.n); });
    const at = spots.concat(free.map(p => ({ place: p }))), places = shuffle(at, r), prep = pick(okPrep(target)), rest2 = shuffle(spots.slice(near2), r);
    people.forEach((p, i) => { const s = i < near2 ? spots[i] : rest2.shift(); p.at = places.indexOf(s); p.place = s.place; p.n = s.n || null; p.prep = i < near2 ? prep : one(FIT[s.place], r); });
    if (W0) facts.where = whereOf(spy); const list = shuffle(people, r); list.forEach((p, i) => p.id = i);
    return { level, clue, people: list, spyId: list.indexOf(spy), places, facts, needs, map: Math.floor(r() * 3) };
  }
  const whereOf = p => Object.assign({ k: 'where', prep: p.prep, place: p.place }, p.n ? { n: p.n } : {});
  // 打錯人：間諜搬到空的地點，回傳接下來要問的那一種線索
  function moveSpy(R, cx) {
    const spy = R.people[R.spyId]; if (!R.facts.where) return R.needs[R.needs.length - 1]; const P = pool(cx, cx.level), busy = new Set(R.people.map(p => p.at));
    const o = R.places.map((s, i) => ({ s, i })).filter(x => !busy.has(x.i) && P.地點.includes(x.s.place) && x.s.place !== spy.place && (x.s.place !== 'door' || x.s.n) && FIT[x.s.place].some(q => P.位置.includes(q)));
    const pal = R.people.find(p => p.pal), two = pal ? o.filter(x => x.s.place !== 'door' && o.filter(y => y.s.place === x.s.place).length > 1) : [];
    if (o.length) { const { s, i } = one(two.length ? two : o, cx.rnd); spy.at = i; spy.place = s.place; spy.n = s.n || null; spy.prep = one(FIT[s.place].filter(q => P.位置.includes(q)), cx.rnd); R.facts.where = whereOf(spy); if (two.length) { const z = two.find(x => x.i !== i && x.s.place === s.place); pal.at = z.i; pal.place = s.place; pal.n = null; pal.prep = spy.prep; } } return 'where';
  }
  const matches = (R, kinds) => R.people.filter(p => fits(p, R.clue) && kinds.every(k => fits(p, R.facts[k])));
  // 只差一條線索的人（總部情報也算一條）
  const nearMiss = (R, kinds) => { const f = [R.clue].concat(uniq(kinds).map(k => R.facts[k])); return R.people.filter(p => f.filter(x => !fits(p, x)).length === 1); };

  // ---------- boss 題目 ----------
  // spot：四個藏身點；dir：上下左右；look：分身；ask：排問句
  function bossTask(kind, cx, avoid = []) {
    const r = cx.rnd, P = pool(cx, cx.level), pick = a => weigh(a, cx.prog, cx.today, r); let t;
    for (let i = 0; i < 8; i++) { t = { spot, dir, look, ask }[kind](); if (!avoid.includes(t.say)) break; } return t;
    function spot() {
      const pl = pick(or(P.地點.filter(p => p !== 'door' || P.數字.length > 1), ['tree'])), f = { k: 'where', prep: pick(or(FIT[pl].filter(x => P.位置.includes(x)), ['near'])), place: pl }; if (pl === 'door') f.n = pick(P.數字);
      const v = rivals(f, cx, cx.level), more = shuffle(P.地點.filter(p => p !== 'door' && p !== f.place).flatMap(p => FIT[p].filter(x => P.位置.includes(x)).map(x => ({ k: 'where', prep: x, place: p }))), r); while (v.length < 3 && more.length) { const x = more.pop(); if (!v.some(y => same(x, y))) v.push(x); } const full = [cx.boss || 'Moko', 'is', ...locCards(f)]; return { kind: 'spot', type: 'boss位置', full, say: text(full), words: wordsIn(full), options: shuffle([f, ...v], r), answer: f };
    }
    function dir() { const ds = ['left', 'right', 'up', 'down'].filter(d => P.動作.includes(d)), vs = ['go', 'run', 'look'].filter(v => P.動作.includes(v)); if (ds.length < 2 || !vs.length) return spot(); const d = pick(ds), v = pick(vs.filter(x => ORDERS.some(o => same(o, [x, d])))) || 'go', full = [v, d]; return { kind: 'dir', type: 'boss方向', full, say: text(full), words: full, options: ds, answer: d }; }
    function look() {
      const its = or(P.物品.filter(i => i !== 'umbrella'), ['hat']), types = or(P.人物, ['boy']), sizes = or(P.大小, ['big']), cols = or(P.顏色, ['red']), item = pick(its), a = { type: pick(types), size: pick(sizes), item, color: COLORED(item) ? pick(cols) : null }, not = (l, v) => l.filter(x => x !== v), alike = { man: 'boy', boy: 'man' }[a.type], far = not(types, a.type).filter(x => x !== alike), v = cross(a, { type: far.length ? far : not(types, a.type), size: not(sizes, a.size), color: a.color ? not(cols, a.color) : [], item: its.filter(x => x !== item && COLORED(x) === COLORED(item)) }, r);
      const full = ['find', 'the', a.size, a.type, 'with', ...noun(a.color, a.item)]; return { kind, type: 'boss外表', full, say: text(full), words: wordsIn(full), options: shuffle([a, ...v], r), answer: a };
    }
    function ask() {
      const zh = w => (cx.W[w] || {}).zh || w, he = r() < .5 ? 'he' : 'she', H = zh(he), S = ['the', 'spy'], at = no => { const o = P.地點.filter(p => p !== no && p !== 'door').flatMap(p => FIT[p].filter(x => P.位置.includes(x) && (!no || ['near', 'next to'].includes(x))).map(x => [x, 'the', p])); return o.length ? one(o, r) : null; }, is = (s, x) => x && [...s, 'is', ...x], man = () => P.大小.length && P.人物.some(p => (p === 'girl') === (he === 'she')) ? noun(one(P.大小, r), one(P.人物.filter(p => (p === 'girl') === (he === 'she')).concat(he === 'she' ? [] : P.人物.filter(p => p !== 'girl')), r)) : null, bag = () => { const i = one(or(P.物品.filter(COLORED), ['hat']), r); return noun(one(or(P.顏色, ['red']), r), i); },
        q = [[ASK.where, '間諜在哪裡？', is(S, at())], [ASK.who, '間諜是誰？', is(S, man())], [['who', 'is', he], `${H}是誰？`, is([he], man())], [['where', 'is', he], `${H}在哪裡？`, is([he], at())]];
      P.地點.forEach(p => q.push([['where', 'is', 'the', p], `${zh(p)}在哪裡？`, is(['the', p], at(p))])); P.大小.forEach(s => q.push([['is', 'the', 'spy', s], `間諜是${zh(s)}嗎？`, ['yes,', 'the', 'spy', 'is', s]])); if (P.物品.includes('dog')) q.push([['where', 'is', 'the', 'dog'], '狗在哪裡？', is(['the', 'dog'], at())]);
      const op = new Set(openWords(cx.words, cx.set, cx.level).map(w => w.en)); if (op.has('does') && op.has('have')) for (let i = 0; i < 4; i++) q.push([['what', 'does', he, 'have'], `${H}有什麼？`, [he, 'has', ...bag()]]); if (P.進行式.length) for (let i = 0; i < 3; i++) q.push([['what', 'is', he, 'doing'], `${H}正在做什麼？`, [he, 'is', one(P.進行式, r)]]);
      const [full, m, back] = one(q, r), words = wordsIn(full), say1 = back || [], pro = he === 'he' ? 'she' : 'he', near = say1.filter(w => P.地點.includes(w) && !full.includes(w)), alt = (full[0] === 'is' ? P.大小.filter(w => !full.includes(w)) : full[2] === 'the' && full[3] !== 'spy' ? near : full.includes(he) ? [pro] : full[0] === 'where' ? ['who'] : full[0] === 'who' ? ['where'] : []).filter(w => op.has(w)), riv = alt.length ? one(alt, r) : null, ex = cx.level >= 3 || !riv ? one(['where', 'who', 'what', 'does', 'has'].filter(w => !full.includes(w) && w !== riv && op.has(w)), r) : null; let tiles = shuffle(full.concat(riv || [], ex || []), r); if (same(tiles, full)) tiles = full.slice().reverse();
      return { kind, type: 'boss問句', fmt: 3, end: '?', full, answer: full, say: text(full, '?'), zh: m, reply: back && back.every(Boolean) ? text(back) : '', words, tiles, show: !words.filter(w => cx.W[w]).every(w => cardable(w, cx.prog, cx)) };
    }
  }
  const BOSSES = ['moko', 'tito', 'kuro'], bossNeed = power => Math.max(7, 10 - (power || 0));
  // 大 boss 三階段：前兩段用聽的，最後一段排問句
  const phases = n => { const a = Math.ceil(n / 3), b = Math.ceil((n - a) / 2); return [a, b, n - a - b]; };
  const GEAR = [{ id: 'power', n: '泡泡威力', d: '打大 boss 少答 1 次' }, { id: 'shoes', n: '跑鞋', d: '走得更快' }, { id: 'shield', n: '護盾', d: '每一波擋掉 1 次傷害' }, { id: 'radar', n: '雷達', d: '腳邊的方向箭頭更早出現' }, { id: 'slow', n: '慢速', d: '追兵和攻擊都變慢' }, { id: 'heart', n: '多一顆心', d: '心的上限加 1' }];
  const gearPick = (have, r) => shuffle(GEAR.filter(x => (have[x.id] || 0) < 3), r).slice(0, 3);
  const orderFact = cx => { const ok = ORDERS.filter(o => o.every(w => cx.W[w] && openWords([cx.W[w]], cx.set, cx.level).length)); return ok.length ? { k: 'order', words: ok[Math.floor(cx.rnd() * ok.length)] } : null; };

  // ---------- 出題 ----------
  // 兩成前級題：用累計配額，不靠運氣
  function nextFormat(st, level) { if (level < 2) return 1; st.mix = (st.mix || 0) + mixRate(st); if (st.mix >= 1 - 1e-9) { st.mix -= 1; return level - 1; } return level; }
  const mixRate = st => st.boost ? .4 : .2;
  function variants(f, cx, lv) { // 同類但不同的說法，當錯誤選項
    const P = pool(cx, lv), out = [];
    if (f.k === 'order') ORDERS.forEach(o => o.every(w => cx.W[w]) && out.push({ k: 'order', words: o }));
    if (f.k === 'where') { if (f.n) P.數字.forEach(n => out.push(Object.assign({}, f, { n }))); else P.地點.filter(p => p !== 'door' || !P.數字.length).forEach(p => P.位置.forEach(x => FIT[p].includes(x) && (p === f.place || x === f.prep) && !(p === f.place && ['near', 'next to'].includes(x) && ['near', 'next to'].includes(f.prep)) && out.push({ k: 'where', prep: x, place: p }))); }
    if (f.k === 'who') P.人物.forEach(t => P.大小.forEach(s => (t === f.type || s === f.size) && out.push({ k: 'who', size: s, type: t })));
    if (f.k === 'has') { P.顏色.forEach(c => f.color && out.push(Object.assign({}, f, { color: c }))); P.物品.forEach(i => { const o = Object.assign({}, f, { item: i, color: COLORED(i) ? f.color || P.顏色[0] : null }); if (o.big && !['bag', 'hat', 'cap'].includes(i)) delete o.big; out.push(o); }); }
    if (f.k === 'doing') P.進行式.forEach(a => out.push({ k: 'doing', act: a }));
    return out.filter(x => !same(x, f)).filter((x, i, a) => a.findIndex(y => same(x, y)) === i);
  }
  function cross(a, dims, r) { // dims：{ 欄位: [可以換的值] }；回傳 3 個錯的選項
    const k = shuffle(Object.keys(dims).filter(x => dims[x].length), r); if (!k.length) return [];
    if (k.length > 1) { const [x, y] = k, b = { [x]: one(dims[x], r) }, c = { [y]: one(dims[y], r) }; return [{ ...a, ...b }, { ...a, ...c }, { ...a, ...b, ...c }]; }
    return shuffle(dims[k[0]], r).slice(0, 3).map(v => ({ ...a, [k[0]]: v }));
  }
  function rivals(f, cx, lv) {
    const r = cx.rnd, P = pool(cx, lv), not = (l, v) => l.filter(x => x !== v), close = (a, b) => ['near', 'next to'].includes(a) && ['near', 'next to'].includes(b);
    if (f.k === 'who') return cross(f, { size: not(P.大小, f.size), type: not(P.人物, f.type) }, r);
    if (f.k === 'has' && f.color) { const bg = ['bag', 'hat', 'cap'], d = { color: not(P.顏色, f.color), item: not(P.物品, f.item).filter(i => COLORED(i) && (!f.big || bg.includes(i))) }; if (f.big) d.big = not(P.大小.filter(s => ['big', 'small'].includes(s)), f.big); return cross(f, d, r); }
    if (f.k === 'where' && !f.n) { const g = []; P.地點.filter(p => p !== f.place && p !== 'door' && FIT[p].includes(f.prep)).forEach(p => P.位置.forEach(x => x !== f.prep && !close(x, f.prep) && FIT[p].includes(x) && FIT[f.place].includes(x) && g.push([p, x]))); if (g.length) { const [p, x] = one(g, r); return [{ ...f, place: p }, { ...f, prep: x }, { ...f, place: p, prep: x }]; }
      const same1 = P.地點.filter(p => p !== f.place && p !== 'door' && FIT[p].includes(f.prep)); if (same1.length > 1) return shuffle(same1, r).slice(0, 3).map(p => ({ ...f, place: p })); }
    if (f.k === 'has') { const plain = shuffle(P.物品.filter(i => !COLORED(i) && i !== f.item), r).slice(0, 1), col = shuffle(P.物品.filter(COLORED), r).slice(0, 3 - plain.length), cs = shuffle(P.顏色, r); if (plain.length + col.length === 3 && cs.length) return shuffle(plain.map(i => ({ k: 'has', item: i, color: null })).concat(col.map(i => ({ k: 'has', item: i, color: cs[0] }))), r); }
    return shuffle(variants(f, cx, lv), r).slice(0, 3);
  }
  const siblings = (w, cx, lv) => { const me = cx.W[w]; if (!me) return []; return openWords(cx.words, cx.set, lv).filter(x => x.cat === me.cat && x.en !== w && !(['near', 'next to'].includes(w) && ['near', 'next to'].includes(x.en)) && cardable(x.en, cx.prog, cx)).map(x => x.en); };
  function decoys(ws, n, cx, lv) { const o = []; const bags = ws.map(w => shuffle(siblings(w, cx, lv), cx.rnd)); for (let i = 0; o.length < n && i < 12; i++) { const c = (bags[i % bags.length] || []).shift(); if (c && !ws.includes(c) && !o.includes(c)) o.push(c); } return o; }
  // slots：要填幾格；tiles：可選的卡；frame：句框（null 代表空格）；free：順序不拘
  function makeTask(f, cx, fmt) {
    if (fmt === 4 && f.item === 'glasses') fmt = 3; // 句框裡沒有 a，一看就知道是 glasses
    const r = cx.rnd, lv = Math.max(1, fmt), subj = f.k === 'order' ? null : lv === 5 || (lv === 1 && f.k !== 'who' && r() < .4) ? cx.subj || 'he' : 'spy';
    if (lv === 5 && f.big && f.color) { f = Object.assign({}, f); delete f.color; }
    const full = cardsOf(f, subj), keys = f.k === 'who' && lv === 5 ? [f.size] : keyWords(f);
    const ready = wordsIn(full).every(w => cardable(w, cx.prog, cx));
    const base = { fact: f, full, say: text(full), words: keys, want: fmt };
    if (lv === 1 || !ready) {
      if (f.k === 'who' && r() < .5) { const yes = r() < .5, bad = pool(cx, cx.level).大小.filter(s => (s === 'small') !== (f.size === 'small')), s = yes || !bad.length ? f.size : one(bad, r); return Object.assign(base, { fmt: 1, type: '是非', q: text(['is', 'the', 'spy', s], '?'), qWords: ['is', 'the', 'spy', s], options: ['yes', 'no'], answer: s === f.size ? 'yes' : 'no', words: uniq(['is', f.size, s === f.size ? 'yes' : 'no']) }); }
      const v = rivals(f, cx, cx.level); return Object.assign(base, { fmt: 1, type: '看圖', words: wordsIn(full), options: shuffle([f, ...v], r), answer: f });
    }
    if (lv === 2) return Object.assign(base, { fmt: 2, type: '選字卡', free: true, answer: keys.slice(-2), words: keys.slice(-2), tiles: shuffle([...keys.slice(-2), ...decoys(keys.slice(-2), 4, cx, cx.level)], r) });
    if (lv === 3) { const ph = phrases(f), last = ph[ph.length - 1], alt = shuffle(variants(f, cx, cx.level).filter(x => wordsIn(cardsOf(x)).every(w => cardable(w, cx.prog, cx))).map(x => phrases(x)).map(p => p[p.length - 1]).filter(x => !ph.includes(x)), r)[0]; return Object.assign(base, { fmt: 3, type: '排片語', answer: ph, tiles: shuffle(ph.concat(alt && alt !== last ? [alt] : []), r) }); }
    if (lv === 4) { const frame = full.map(w => keys.includes(w) ? null : w); return Object.assign(base, { fmt: 4, type: '填句框', frame, answer: keys, tiles: shuffle(keys.concat(decoys(keys, 4, cx, cx.level).filter(x => x !== 'glasses').slice(0, 3)), r) }); }
    const typed = shuffle(keys.filter(w => w.length <= 6 && !w.includes(' ') && w.length > 1), r)[0] || null;
    return Object.assign(base, { fmt: 5, type: '排短句', answer: full, typed, tiles: shuffle(full.concat(noise(full, cx, 1 + Math.floor(r() * 2))), r) });
  }
  function phrases(f) { const c = cardsOf(f, 'spy'); if (f.k === 'order') return f.words[0] === 'stop' ? ['stop', 'the spy'] : f.words.slice(); if (f.k === 'where') return ['the spy', 'is', f.prep, c.slice(4).join(' ')]; return ['the spy', c[2], c.slice(3).join(' ')]; }
  function noise(full, cx, n) { // 干擾卡
    const keys = full.filter(w => cx.W[w] && !['功能字', '問句'].includes(cx.W[w].cat)), o = [];
    if (cx.set.packs.adj && full.some(w => w === 'a' || w === 'an')) { const x = full.includes('a') ? 'an' : 'a'; if (cx.W[x] && cx.W[x].lv <= cx.level) o.push(x); }
    if (cx.set.packs.ing && full.some(w => /ing$/.test(w)) && o.length < n) { const v = { running: 'run', looking: 'look' }[full.find(w => /ing$/.test(w))]; if (v) o.push(v); }
    if (o.length < n) o.push(...decoys(keys.length ? keys : full, n - o.length, cx, cx.level).filter(x => !full.includes(x))); return o.slice(0, n);
  }
  // 整句重組：照著示範句排出來；第 4 級起加 1–2 張干擾卡
  function makeRebuild(task, cx) { if (![2, 3, 4].includes(task.fmt)) return null; const full = task.full, extra = cx.level >= 4 ? noise(full, cx, 1 + Math.floor(cx.rnd() * 2)) : []; let tiles = shuffle(full.concat(extra), cx.rnd); for (let i = 0; i < 9 && !extra.length && same(tiles, full); i++) tiles = shuffle(full, cx.rnd); if (!extra.length && same(tiles, full)) tiles = full.slice().reverse(); return { fmt: task.fmt, type: '整句重組', full, answer: full, say: task.say, words: wordsIn(full), tiles }; }
  // 回傳錯的位置（從 1 開始）；空陣列＝全對
  function check(task, got) {
    if (task.free) { const need = task.answer.slice(), bad = []; got.forEach((w, i) => { const j = need.indexOf(w); if (j < 0) bad.push(i + 1); else need.splice(j, 1); }); need.forEach((_, i) => got.length + i < task.answer.length && bad.push(got.length + i + 1)); return bad; }
    const bad = []; for (let i = 0; i < Math.max(got.length, task.answer.length); i++) if (got[i] !== task.answer[i]) bad.push(i + 1); return bad;
  }
  // 路人的話只說一半：看懂缺什麼，才知道要問哪一句
  function tease(f) { const c = cardsOf(f, 'spy'), n = f.k === 'where' ? 4 : f.k === 'doing' ? 3 : c[3] === 'glasses' ? 3 : 4, head = c.slice(0, n); return { cards: head, head: text(head, ''), tail: f.k === 'doing' ? 'ing.' : '.', why: { where: `「is ${f.prep}」後面要接地點，所以缺的是「在哪裡」。`, who: '「is a」後面要接人的樣子，所以缺的是「是誰」。', has: '「has」後面要接東西，所以缺的是「有什麼」。', doing: '「is …ing」中間缺的是動作，所以缺的是「正在做什麼」。' }[f.k] }; }
  const brief = (cx, n = 4, must = []) => openWords(cx.words, cx.set, cx.level).filter(w => !['功能字'].includes(w.cat) && ((cx.prog[w.en] || {}).seen || 0) < SEE).sort((a, b) => must.includes(b.en) - must.includes(a.en) || a.lv - b.lv || ((cx.prog[b.en] || {}).seen || 0) - ((cx.prog[a.en] || {}).seen || 0)).slice(0, n);

  // ---------- 等級 ----------
  const learnedRate = (words, set, prog, lv) => { const o = openWords(words, set, lv); return o.length ? o.filter(w => learned(prog[w.en])).length / o.length : 0; };
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  function afterRound(st, acc, words, set, prog) {
    st = Object.assign({ level: 1, hist: [], mix: 0, boost: false }, st); const h = st.hist = st.hist.concat(Math.round(acc)).slice(-10);
    if (h.length >= 2 && h.slice(-2).every(x => x < 60)) st.boost = true; else if (h[h.length - 1] >= 60) st.boost = false;
    st.up = false; if (!set.level && st.level < 5 && h.length >= 3 && avg(h.slice(-3)) >= 80 && learnedRate(words, set, prog, st.level) >= .8) { st.level++; st.hist = []; st.boost = false; st.up = true; } return st;
  }

  // ---------- 能力圖鑑 ----------
  function skillsOf(task, kind) { const o = []; if (kind === 'ask') return ['ask']; const c = task.words || []; if (task.fmt >= 2 && kind === 'report') { if (task.fact.k === 'where') o.push(task.fact.n ? 'num' : 'where'); if (task.fact.k === 'who') o.push('who'); if (task.fact.k === 'has') { o.push('has'); if (task.fact.color && c.includes(task.fact.color)) o.push('color'); } if (task.fact.k === 'order') o.push('order'); if (task.fmt === 5) o.push('sent'); } if (kind === 'rebuild') o.push('sent'); return o; }
  function light(cards, ids, today) { const lit = []; ids.forEach(id => { const d = cards[id] = (cards[id] || []).slice(); if (d.includes(today)) return; const was = d.length >= LEARN; d.push(today); d.sort((a, b) => a - b); if (!was && d.length >= LEARN) lit.push(id); }); return lit; }

  // ---------- 老師端 ----------
  const weakest = (prog, W, n = 10) => Object.entries(prog).filter(([w, p]) => W[w] && p.right + p.miss >= 2 && p.miss).map(([w, p]) => ({ w, zh: W[w].zh, ok: p.right, n: p.right + p.miss, rate: p.right / (p.right + p.miss) })).sort((a, b) => a.rate - b.rate || b.n - a.n).slice(0, n);
  function alerts(rounds, today) { // 洗關警示
    const o = [], R = rounds.slice(-6), t = rounds.filter(r => r.day === dayStr(today)), S = (a, k) => a.reduce((x, r) => x + (r[k] || 0), 0);
    if (t.length > 20) o.push(`今天已經玩了 ${t.length} 波，可能在反覆刷關。`);
    if (R.length >= 3 && S(R, 'fast') >= 5) o.push(`最近 ${R.length} 波有 ${S(R, 'fast')} 次不到 1 秒就答錯，可能在亂按。`);
    if (R.length >= 3 && S(R, 'hints') > S(R, 'asked') * .5) o.push(`最近 ${R.length} 波超過一半的題目用了提示。`);
    const q = R.filter(r => r.status === 'aborted').length; if (q >= 3) o.push(`最近 ${R.length} 波有 ${q} 波中途離開。`);
    const lv = rounds.slice(-15).filter(r => r.status === 'done'); if (lv.length >= 15 && lv.every(r => r.level === lv[0].level) && avg(lv.map(r => r.acc)) >= 90) o.push('連續 15 波正確率很高但還沒升級：要在 3 個不同日子用對字才會升級，建議隔天再玩。'); return o;
  }
  function cleanSet(s) { s = s || {}; const n = (v, a, b, d) => v !== '' && v != null && isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : d; const p = s.packs || {}; return { level: Math.round(n(s.level, 0, 5, 0)), secs: Math.round(n(s.secs, 60, 600, 180)), rate: n(s.rate, .5, 1.2, .85), off: Array.isArray(s.off) ? s.off.map(String) : [], packs: { ing: p.ing !== false, adj: p.adj === true }, waves: Math.round(n(s.waves, 2, 4, 3)), clues: [2, 3].includes(Number(s.clues)) ? Number(s.clues) : 0, chase: s.chase !== false, tut: s.tut === true, view: s.view === '2D' ? '2D' : '3D', icon: s.icon !== false, hard: s.hard !== false, skip: Array.isArray(s.skip) ? s.skip.map(String) : [] }; }
  const api = { CAP, SEE, LEARN, PLACES, FIT, ORDERS, ASK, NEED, ACTS, looksLike, CARDS, COLORED, day, dayStr, shuffle, uniq, byWord, openWords, status, learned, see, use, mergeWord, cardable, art, cardsOf, text, wordsIn, keyWords, fits, matches, nearMiss, clueCount, genRound, moveSpy, bossTask, BOSSES, bossNeed, phases, GEAR, gearPick, orderFact, nextFormat, mixRate, variants, rivals, makeTask, makeRebuild, check, tease, brief, learnedRate, avg, afterRound, skillsOf, light, weakest, alerts, cleanSet, same };
  g.EA = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
