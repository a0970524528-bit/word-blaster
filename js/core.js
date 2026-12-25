// 規則層：任務、案子、追兵、boss、裝備、紀錄。不碰畫面，只改狀態 C.G 並送出事件；2D、3D 和測試都接這一層。
// 事件：combo 連續答對｜say 唸一句｜sound 音效｜note 短訊｜alert 紅色橫幅｜card 視窗｜screen 答題畫面換了｜hud 介面要更新｜map 換了新地圖
(function (g) {
  const L = g.EA || require('./logic.js'), Q = g.EAQ || require('./grammar.js');
  const W = 1240, H = 800, SPEED = 150, NEAR = 360; // 一格 60，追兵 6 格內才警告
  // ---------- 位置（所有畫面共用） ----------
  const cell = i => ({ x: 150 + 296 * (i % 4), y: 235 + 235 * Math.floor(i / 4) });
  const ground = p => { const c = cell(p.at); return p.prep === 'near' ? { x: c.x + 96, y: c.y + 52 } : p.prep === 'next to' ? { x: c.x + 86, y: c.y + 6 } : c; };
  const stand = p => { const o = ground(p); return p.prep === 'near' ? { x: o.x - 46, y: Math.min(H - 14, o.y + 26) } : p.prep === 'next to' ? { x: o.x - 40, y: o.y + 34 } : { x: o.x - 50, y: o.y + 32 }; };
  const HUB = { x: W / 2, y: 520 }, BOSS_AT = { x: W / 2, y: 250 }, DIRS = { left: [-300, -30], right: [300, -30], up: [0, -165], down: [0, 160] };
  // 直拿手機時（api.tall）選項排窄一點：4 個排成兩排，5 個排 3 + 2
  const optAt = (q, i) => { const n = q.options.length; if (q.kind === 'dir') return { x: HUB.x + DIRS[q.options[i]][0] * (api.tall ? .57 : 1), y: HUB.y + DIRS[q.options[i]][1] }; if (!api.tall) return wide(q, i); const row = n === 4 ? 2 : 3, k = i % row, m = Math.min(row, n - (i - k)); return { x: W / 2 + (k - (m - 1) / 2) * (n === 4 ? 250 : 220), y: n < 4 ? 580 : i < row ? 455 : 690 }; };
  const wide = (q, i) => ({ x: W / 2 + (i - (q.options.length - 1) / 2) * 236, y: 580 });
  const INFO = {
    moko: { n: '霧團怪 Moko', s: 'Moko', how: '聽英文，點出牠躲在哪裡。' }, tito: { n: '分身怪 Tito', s: 'Tito', how: '牠變出好多分身。聽英文，點出真的那一個。' },
    kuro: { n: '問號鎖怪 Kuro', s: 'Kuro', how: '牠身上有 5 把鎖。每排好一句問句，就打開一把。' }, gorbo: { n: '變形王 Gorbo', s: 'Gorbo', how: '牠會前面三隻怪物的招式。撐住，打倒牠！' }
  };
  const GOAL = { spot: '聽一聽，牠躲在哪裡？點出來', dir: '聽指令，點那個方向', look: '點出符合這句話的人', ask: '看懂回答，再排出問句', gram: '答對題目，泡泡就會打中牠' };
  // 挑戰難度的問句與 boss 說明
  const HARD = { where: 'Where is the spy hiding?', who: 'What does the spy look like?', has: 'What does the spy have?', doing: 'What is the spy doing now?' };
  // 總部的訊息：要讀懂整句才知道該問什麼；故意不出現問句裡的字
  const HQ = {
    where: [['Our team is ready to go, but we have no address yet.', '我們的人準備好了，但還沒有地址。', 'team＝隊伍　address＝地址'], ['The map is still empty. Help us mark the right spot.', '地圖還是空的，幫我們標出正確的位置。', 'empty＝空的　mark＝標出　spot＝地點'], ["We don't need a photo. We need a place to search.", '我們不需要照片，需要一個可以去搜的地方。', 'photo＝照片　place＝地方　search＝搜尋'], ['The police are driving in circles. Tell them which way to go.', '警察一直在繞圈子，告訴他們該往哪裡走。', 'in circles＝繞圈子　which way＝哪條路'], ['Send us a location, not a name.', '給我們位置，不是名字。', 'send＝傳送　location＝位置'], ["If we can't find the right corner of the town, the spy will escape.", '找不到城裡對的角落，間諜就會逃走。', 'corner＝角落　escape＝逃走'], ['Our car is ready. Which street should we drive to?', '車子準備好了，我們該開到哪條街？', 'street＝街　drive＝開車'], ['We want to surprise the spy, so tell us the exact spot.', '我們想突襲間諜，告訴我們確切的位置。', 'surprise＝突襲　exact＝確切的　spot＝地點'], ['The dog team needs a place to start.', '警犬隊需要一個開始搜尋的地方。', 'team＝隊伍　place＝地方　start＝開始']],
    who: [['We have no photo. Please describe this person.', '我們沒有照片，請描述這個人。', 'photo＝照片　describe＝描述　person＝人'], ['An artist is drawing the spy. Is this person tall, big, or small?', '畫家正在畫間諜。這個人是高、是大，還是小？', 'artist＝畫家　tall＝高　small＝小'], ["The place doesn't matter right now. Is the spy tall, big, or small?", '地點現在不重要。間諜是高、是大，還是小？', 'doesn\'t matter＝不重要　tall＝高'], ['The street is full of people. Is it a man or a child? Big or small?', '街上都是人。是男人還是小孩？大還是小？', 'full of＝充滿　child＝小孩'], ["There are many people here. Tell us about the spy's body, not the spy's things.", '這裡人很多。告訴我們間諜的身材，不是間諜的東西。', 'body＝身材　things＝東西'], ['We are making a poster. How tall is this person?', '我們在做海報。這個人多高？', 'poster＝海報　how tall＝多高'], ['Is the spy an adult or a kid? Tell us the size, too.', '間諜是大人還是小孩？身材也告訴我們。', 'adult＝大人　kid＝小孩　size＝大小'], ['Two people are at the same place. Describe the right one for us.', '有兩個人在同一個地方，請描述是哪一個人。', 'same＝同一個　describe＝描述']],
    has: [['We already know one item. Find out if there is another one.', '我們已經知道一樣東西，查查有沒有另一樣。', 'already＝已經　item＝物品　another＝另一個'], ["Don't describe the face. Tell us about the spy's things.", '不要描述臉，說說間諜身上的東西。', 'describe＝描述　face＝臉　things＝東西'], ['Some spies use a bag or a pet to look normal. Check for things like that.', '有些間諜會用包包或寵物裝成普通人，查查有沒有這種東西。', 'pet＝寵物　normal＝普通　check for＝找找看'], ["Is there anything in the spy's hands or on the spy's head?", '間諜的手上或頭上有東西嗎？', 'anything＝任何東西　hands＝手　head＝頭'], ['Something was stolen from our office. Maybe the spy still holds it.', '辦公室有東西被偷了，也許還在間諜手上。', 'stolen＝被偷　office＝辦公室　holds＝拿著'], ['The spy went shopping this morning. Did you see any new things?', '間諜今天早上去買東西，你有看到什麼新東西嗎？', 'went shopping＝去買東西　things＝東西'], ['Many people here wear the same clothes. We need one more item to be sure.', '這裡很多人穿得一樣，我們要再知道一樣東西才能確定。', 'same＝一樣的　item＝物品　sure＝確定'], ["Look closely. Is there a pet, a hat, or a bag?", '看仔細。有寵物、帽子或包包嗎？', 'closely＝仔細地　pet＝寵物']],
    doing: [['Is the spy sleeping, eating, or running? Please report.', '間諜在睡覺、吃東西還是跑步？請回報。', 'report＝回報'], ["We can't see the spy from here. Is this person moving or staying still?", '我們這裡看不到，這個人在動還是不動？', 'moving＝在動　staying still＝不動'], ['The spy wants to seem busy. Describe the action.', '間諜想讓自己看起來很忙，描述一下動作。', 'seem＝看起來　describe＝描述　action＝動作'], ["We know enough about the clothes. Now tell us about the spy's behavior.", '衣服我們知道夠多了，現在說說間諜的舉動。', 'enough＝足夠　clothes＝衣服　behavior＝舉動'], ['Watch the arms and legs. Are they moving?', '注意手和腳，有在動嗎？', 'arms＝手臂　legs＝腿　moving＝在動'], ['Is this person busy or resting? Tell us the action.', '這個人在忙還是在休息？告訴我們動作。', 'busy＝忙　resting＝休息　action＝動作'], ['Everyone looks the same from the sky. Only the action can help us.', '從空中看，每個人都一樣，只有動作能幫我們。', 'sky＝天空　action＝動作'], ["The camera is too slow. Tell us about the spy's movement at this moment.", '攝影機太慢了，告訴我們間諜這一刻的動作。', 'camera＝攝影機　movement＝動作　moment＝時刻']]
  }, ASKZH = h => ({ where: '間諜在哪裡？', who: h ? '間諜長什麼樣子？' : '間諜是誰？', has: '間諜有什麼？', doing: '間諜正在做什麼？' });
  const HOW = { moko: '聽英文找出牠躲在哪裡，再答對時態題。', tito: '點出真的那一個，再答對形容詞題。', kuro: '牠身上有 5 把鎖。每排好一句不同時態的問句，就打開一把。', gorbo: '牠會前面三隻怪物的招式，也會考你不熟的題型。' };

  function create(env) { // env：{ S 存檔, words, rnd, info() 畫面與裝置資料 }
    const S = env.S, rnd = env.rnd || Math.random, subs = [], emit = (e, d) => subs.forEach(f => f(e, d)), say = t => emit('say', t), sound = k => emit('sound', k), note = (t, k = '', s = 2.4) => emit('note', { t, k, s }), alert = t => emit('alert', t), hud = () => emit('hud'), cardUp = (k, d) => emit('card', Object.assign({ k }, d));
    let words = env.words, dict = L.byWord(words), bank = [], G = null, jobs = [], clk = 0, card = null; const rint = n => Math.floor(rnd() * n);
    const setBank = a => { bank = (a || []).map(Q.fromBank).filter(Boolean); }; setBank(env.bank); S.gram = Q.fix(S.gram || {}); const zhOf = w => (dict[w] || {}).zh, enOf = o => o.k ? L.cardsOf(o) : [o.size, o.type, o.color, o.item].filter(Boolean);
    const today = () => env.today ? env.today() : L.day(Date.now()), set = () => S.settingsNow(), level = () => set().level || S.st.level, ms = () => clk * 1000;
    const cx = () => ({ words, W: dict, set: set(), prog: S.prog, level: G ? G.lv : level(), fixed: !!set().level || !!(G && G.m.hard), today: today(), rnd, subj: G && G.R.people.length ? (G.R.people[G.R.spyId].type === 'girl' ? 'she' : 'he') : 'he' });
    const see = ws => { ws = ws.filter(w => dict[w]); L.see(S.prog, ws, today()); S.touch(ws); }, wait = s => new Promise(r => jobs.push({ s, r })), scr = o => { G.scr = o; G.state = 'panel'; G.go = G.guide = null; G.idle = 0; emit('screen'); hud(); return o; };

    // ---------- 任務與波 ----------
    const isBig = m => m.i >= m.waves, waveName = m => isBig(m) ? '大 boss' : `第 ${m.i + 1} 波`, bossOf = m => isBig(m) ? 'gorbo' : L.BOSSES[m.i % 3], idleGap = m => [40, 34, 28, 24, 20][m.lv - 1] + 8 * Math.min(3, m.falls || 0);
    const saved = () => { const m = S.get('mission', null); return m && m.id && m.gear && typeof m.gear === 'object' && m.i >= 0 && m.waves > 0 && m.hearts > 0 && Array.isArray(m.said) && Array.isArray(m.sk) ? m : null; }, saveM = m => { if (!m.tut) S.set('mission', m); };
    function start(mode = '單人') { G = null; jobs = []; const go = () => { G = null; card = { id: S.uid(), mode, hard: set().hard, lv: set().hard ? 5 : level(), miss: [], waves: set().waves, i: 0, hearts: 3, max: 3, gear: {}, said: [], sk: [], cno: 0, cases: 0, up: 0 }; cardUp('mission', { m: card, n: L.clueCount(set(), card.lv) }); }; mode !== '搭檔' && (!S.tutDone || set().tut) ? tutorial(go) : go(); }
    const begin = () => card && wave(card);
    function resume() { const m = saved(); if (!m) return start(); if (set().level && !m.hard) m.lv = set().level; try { m.pick ? gearCard(m) : wave(m); } catch (e) { S.set('mission', null); G = null; start(); } } // 存檔壞掉就開新的一場
    function tutorial(then) { wave({ tut: true, hard: set().hard, then, id: 'tut', mode: '教學', lv: 1, waves: 1, i: 0, hearts: 3, max: 3, gear: {}, said: [], sk: [], cno: 0 }); }
    function wave(m) {
      const ck = m.ck; delete m.ck; card = null; saveM(ck ? Object.assign({}, m, { ck }) : m); jobs = []; const T = set().secs; G = { m, lv: m.lv, state: 'brief', t: T, T, t0: Date.now(), rid: S.uid(), me: { x: W / 2, y: 352, face: 1, dir: 0 }, rival: { x: W - 50, y: 104, on: false, cool: idleGap(m), wind: 0 }, R: { people: [], places: [], needs: [], facts: {}, spyId: -1, map: m.i % 3 }, needs: [], ni: 0, asked: [], notes: [], ev: [], first: 0, n: 0, qs: 0, hints: 0, fast: 0, ms: [], fullN: 0, fullOk: 0, caught: false, asks: [], wrongs: 0, hit: 0, solved: 0, shield: m.gear.shield || 0, idle: 0, cover: 0, over: 0, ammo: 0, lock: null, scr: null, clue: '', miss: [], fog: m.mode === '搭檔' };
      cardUp(null); if (!ck) m.cno0 = m.cno; if (isBig(m)) return bossBegin('gorbo', ck); if (ck && ck.boss) { G.t = 0; return bossBegin(bossOf(m), ck); } if (ck && ck.k && ck.k.R) { Object.assign(G, JSON.parse(JSON.stringify(ck.k)), { t: Math.max(20, Math.min(T, ck.t || T)), last: ck.last }); m.k = null; emit('map'); next(); return note('接著剛才的地方繼續', 'good', 3); } if (m.k) { Object.assign(G, m.k); m.k = null; emit('map'); next(); return note('剛才的案子還在，繼續查', 'good', 3); } newCase();
    }
    const CARRY = ['R', 'clue', 'needs', 'ni', 'asked', 'notes', 'wrong', 'ammo'];
    // 邊玩邊存：每拿到線索、每 4 秒、離開畫面時都記下現在的位置，突然關掉也接得回來
    function checkpoint() { if (!G || G.m.tut || G.state === 'end' || G.m.pick) return; const c = G.b ? { boss: true, hp: Math.max(1, G.b.hp), said: G.b.said.slice(-12) } : G.state === 'play' || G.state === 'brief' && G.R.people.length ? { t: G.t, last: !!G.last, k: {} } : null; if (!c) return; if (c.k) CARRY.forEach(x => c.k[x] = G[x]); G.ckAt = clk; S.set('mission', Object.assign({}, G.m, { ck: c })); }
    function newCase() {
      const m = G.m, c = cx(); if (m.tut) { c.level = 1; c.set = Object.assign({}, c.set, { clues: 2 }); } const R = L.genRound(c); R.people.forEach(p => p.look = rint(96)); m.cno++;
      const cards = L.cardsOf(R.clue); Object.assign(G, { R, clue: L.text(cards), needs: R.needs.slice(), ni: 0, asked: [], notes: [], wrong: 0, ammo: 0, lock: null, gone: null, bubble: null, go: null, state: 'brief', idle: 0, scr: null }); Object.assign(G.me, { x: W / 2, y: 352 }); retreat(); emit('map'); hud();
      if (m.tut) { G.mark = { x: W / 2 + 150, y: 352 }; G.state = 'play'; return hud(); }
      G.fresh = m.hard ? [] : L.brief(c, 4, L.keyWords({ k: 'order', words: [L.ASK[R.needs[0]][0], R.clue.type, R.clue.color, R.clue.item].filter(Boolean) })).map(w => w.en); cardUp('case', { title: `${waveName(m)}・案子 ${m.cno}`, fresh: G.fresh, text: G.clue }); say(G.clue); checkpoint();
    }
    function depart() { if (!G || G.state !== 'brief' || G.b) return; G.fresh.forEach(w => see([w])); see(L.wordsIn(L.cardsOf(G.R.clue))); cardUp(null); next(); }
    const rem = () => G.needs.length - G.ni, need = () => G.needs[G.ni], unasked = () => G.R.people.filter(p => !G.asked.includes(p.id));
    const nearest = () => unasked().map(p => { const q = stand(p); return { p, d: Math.hypot(q.x - G.me.x, q.y - G.me.y) }; }).sort((a, b) => (a.p.id === G.R.spyId) - (b.p.id === G.R.spyId) || a.d - b.d).map(x => x.p)[0];
    const addNote = f => { G.notes = G.notes.filter(x => x.k !== f.k).concat(f); }, ready = () => { G.ammo = 1; if (G.t < 25 && !G.m.tut) { G.t = 25; G.last = true; } }, keep = t => { G.m.said = L.uniq(G.m.said.concat(t)).slice(-60); };
    function next(talked) { // 回到地圖；剛講完話有 5 秒掩護
      G.state = 'play'; G.scr = null; G.idle = 0; if (talked) G.cover = 5; emit('screen');
      while (rem() > 0 && !unasked().length) { const f = G.R.facts[need()], t = L.text(L.cardsOf(f, 'spy')); G.ni++; addNote(m0(f, t)); say(t); note('路人都問完了，總部給你最後的線索：' + t, 'good', 5); if (!rem()) ready(); } hud(); checkpoint();
    }
    const m0 = (f, t) => G.m.hard ? Object.assign({}, f, { txt: t }) : f;
    function goal() {
      if (!G) return ''; const tut = G.m.tut; if (G.b) return G.goal || ''; if (G.state === 'panel' || G.state === 'shot') return ''; if (G.ammo) return G.lock != null ? '按「發射泡泡」，或改點別人' : tut && !G.m.book ? '線索收滿了！先打開線索本，看一遍線索' : '線索收滿了！點出符合線索的人'; if (G.mark) return tut && '走到黃色圈圈'; return tut ? '點箭頭指的路人，走過去問他' : `去找路人，還要 ${rem()} 條線索`;
    }

    // ---------- 更正說明：看的時候計時和追兵都停住 ----------
    function missed(w) { if (G.m.tut || !w.right) return; const k = { you: w.you, right: w.right, zh: w.zh || '', topic: w.topic || '', why: w.pts[0] || '' }; G.miss.push(k); G.m.miss = (G.m.miss || []).filter(x => x.right !== k.right).concat(k).slice(-12); }
    async function explain(w) { const f = G.m.hard && G.scr && G.scr.fact; if (f && w.pts) w.pts.push('單字：' + L.keyWords(f).filter(x => dict[x]).map(x => `${x}＝${dict[x].zh}`).join('　')); const g1 = G, was = G.scr, st = G.state; missed(w); scr(Object.assign({ k: 'why' }, w)); await new Promise(r => G.done2 = r); if (G !== g1) return false; G.scr = was; G.state = st; emit('screen'); hud(); return true; }
    const gotIt = () => { const f = G && G.scr && G.scr.k === 'why' && G.done2; if (f) { G.done2 = null; f(); } };
    const reason = (T, got) => T.gram ? Q.why(T, got) : Q.whyBasic(T, got, zhOf, enOf);
    function differs(p) { // 這個人和線索哪裡不一樣
      const z = w => zhOf(w) ? `${w}（${zhOf(w)}）` : w, zs = a => a.filter(w => w && w !== 'the').map(z).join(' '), o = [], bag = f => { const it = p.items[f.item]; return it ? `這個人的 ${z(f.item)} 是 ${zs([it.big, it.color]) || '別的樣子'}` : `這個人沒有 ${z(f.item)}`; };
      [G.R.clue].concat(G.notes).filter(f => !L.fits(p, f)).forEach(f => o.push(`線索：${f.txt || L.text(L.cardsOf(f, 'spy'))} → ` + (f.k === 'where' ? `這個人的位置是 ${zs(L.cardsOf({ k: 'where', prep: p.prep, place: p.place, n: p.n }, 'spy').slice(3))}` : f.k === 'who' ? `這個人是 ${zs([p.size, p.type])}` : f.k === 'doing' ? `這個人的動作是 ${z(p.act)}` : f.k === 'clue' && p.type !== f.type ? `這個人是 ${z(p.type)}` : bag(f)) + '。')); return o;
    }

    // ---------- 紀錄 ----------
    function log(type, ws, ans, ch, ok, att, t, hint, bad, lv, x) { if (G.m.tut) return; if (G.ev.length < 250) G.ev.push({ id: S.uid(), at: new Date().toISOString(), c: G.b ? 0 : G.m.cno, boss: G.b ? G.b.id : '', type, ans: String(ans).slice(0, 120), ch: String(ch).slice(0, 120), ok, att, ms: Math.round(t), hint: !!hint, pos: (bad || []).join(', ').slice(0, 40), lv: lv || G.lv, words: L.uniq(ws.filter(w => dict[w])).slice(0, 12), ...x }); if (!ok && t < 1000 && type !== '抓間諜') G.fast++; if (hint && att === 1) G.hints++; S.set('live', { round: sum('aborted'), events: G.ev }); }
    function first(ws, ok, hint, sk, missed) {
      if (G.m.tut) return; G.n++; const good = ok && !hint; if (good) G.first++; G.m.combo = good ? (G.m.combo || 0) + 1 : 0; G.m.best = Math.max(G.m.best || 0, G.m.combo); if (G.m.combo >= 3) emit('combo', G.m.combo); if (G.b) { G.b.n++; if (good) G.b.ok++; } const list = (ok ? ws : missed || ws).filter(w => dict[w]); L.use(S.prog, list, ok, hint, today()); S.touch(list);
      if (good) { G.m.sk = L.uniq(G.m.sk.concat(sk)); const lit = L.light(S.skills, sk, today()); if (lit.length) { note('能力圖鑑點亮：' + L.CARDS.find(k => k.id === lit[0]).en, 'good', 4); sound('win'); } } S.save('prog', 'skills');
    }
    const sum = (status, extra) => Object.assign({ rid: G.rid, match: G.m.id, day: L.dayStr(today()), start: new Date(G.t0).toISOString(), end: new Date().toISOString(), level: G.lv, status, asked: G.n, first: G.first, acc: G.n ? Math.round(G.first / G.n * 100) : 0, qs: G.qs, caught: G.caught, full: G.fullN ? Math.round(G.fullOk / G.fullN * 100) : null, hints: G.hints, fast: G.fast, mode: G.m.mode, hard: G.m.hard ? '挑戰' : '基礎', wave: isBig(G.m) ? '大 boss' : String(G.m.i + 1), pass: false, cases: G.solved, asks: G.asks.join(', '), wrong: G.wrongs, hit: G.hit, boss: G.b ? G.b.id : '', bossAcc: G.b && G.b.n ? Math.round(G.b.ok / G.b.n * 100) : null, gear: '', key: 0, up: false, avgMs: G.ms.length ? Math.round(L.avg(G.ms)) : 0 }, env.info ? env.info() : {}, extra);

    // ---------- 問路人、答題 ----------
    const askText = k => G && G.m.hard ? HARD[k] : L.text(L.ASK[k], '?');
    function talk(p) { // 挑戰：總部用英文說要什麼。基礎：路人的話只說一半
      const n = need(), s = { k: 'talk', id: p.id, need: n, kinds: L.shuffle(['where', 'who', 'has', 'doing'].filter(k => G.R.facts[k]), rnd), tried: [], att: G.tq && G.tq.k === G.m.cno + ':' + G.ni ? G.tq.n : 0, t0: ms() };
      if (G.m.hard) { const used = G.m.hq || [], o = HQ[n].filter(x => !used.includes(x[0])), [en, zh, keys] = (o.length ? o : HQ[n])[rint((o.length ? o : HQ[n]).length)]; G.m.hq = used.concat(en).slice(-12); Object.assign(s, { hq: en, zh, keys }); scr(s); return say(en); }
      s.half = L.tease(G.R.facts[n]); scr(s); say(s.half.head + '...'); see(L.wordsIn(s.half.cards));
    }
    function ask(k) {
      const s = G && G.scr; if (!s || s.k !== 'talk' || !s.kinds.includes(k) || s.tried.includes(k)) return; const n = s.need, ok = k === n, t = askText(k), ws = L.wordsIn(L.ASK[n]); s.tried.push(k); const att = s.att = (s.att || 0) + 1; G.tq = { k: G.m.cno + ':' + G.ni, n: att }; log('問句', ws, askText(n), t, ok, att, ms() - s.t0, !!s.hint); if (att === 1) { see(ws); first(ws, ok, !!s.hint, ['ask']); }
      if (!ok) { sound('bad'); s.tried = []; s.kinds = L.shuffle(s.kinds, rnd); return explain({ title: s.hq ? '這句問的不是總部要的' : '這樣問，接不上路人的話', you: t, right: askText(n), zh: ASKZH(s.hq)[n], pts: s.hq ? [`總部說：${s.hq}`, `意思是：${s.zh}`, `你問的是「${ASKZH(1)[k]}」，總部要知道的是「${ASKZH(1)[n]}」。`] : [`路人說到「${s.half.head} …」就停了。${s.half.why}`, `你問的是「${ASKZH()[k]}」，要問的是「${ASKZH()[n]}」。`] }); } G.qs++; G.asked.push(s.id); const f = G.R.facts[k], c = L.cardsOf(f, 'spy'); if (G.m.hard) return quiz(s.id, f, t); scr({ k: 'answer', id: s.id, fact: f, q: t, text: L.text(c) }); say(L.text(c)); see(L.wordsIn(c));
    }
    // ---------- 挑戰題 ----------
    const draw = o => Q.next(S.gram, bank, set().skip, rnd, o);
    async function quiz(id, f, q) { // 答對一題，路人才說出線索
      const g1 = G, he = cx().subj, core = L.cardsOf(f, 'spy').slice(3).join(' '), it = G.m.tut ? Q.witness(f, f.k === 'who' ? 'comp' : 'presing', he, core) : draw({ fact: f, he, core }); await solve(it, 'report', id, it.w ? f : null); if (G !== g1) return; const t = Q.sentence(it.w ? it : Q.testimony(f, he, core, rnd)); scr({ k: 'answer', id, fact: f, q, text: t, hard: true }); say(t);
    }
    function solve(it, kind, id, fact) { const T = Q.task(it, G.m.tut ? 1 : (S.gram.t[it.t] || { lv: 2 }).lv, rnd, kind === 'quest' ? 'quest' : null); if (T.kind === 'build' || T.kind === 'quest') return arrange(T, 'gram', id, fact); scr({ k: 'gram', task: T, kind, id, fact, tried: [], att: 0, hint: false, lock: false, ok: false, t0: ms() }); return new Promise(r => G.done1 = r); }
    const tells = f => !f ? [] : f.k === 'where' ? [f.n ? 'num' : 'where'] : f.k === 'who' ? ['who'] : f.k === 'has' ? f.color ? ['has', 'color'] : ['has'] : [];
    function mark(T, got, ok, att, t, hint, bad) { // 記錄一次作答；只有第一次算成績
      log(T.type, [], [].concat(T.answer).join(' '), [].concat(got).join(' '), ok, att, t, hint, bad, G.lv, { g: T.item.t, q: T.kind === 'quest' ? T.say : Q.sentence(T.item, '___') }); if (att > 1 || G.m.tut) return; const good = ok && !hint; G.ms.push(t); first([], ok, hint, (T.kind === 'quest' ? ['ask'] : T.kind === 'build' ? ['sent'] : []).concat(tells(G.scr && G.scr.fact))); Q.record(S.gram, T.item, good, today(), T.item.w || /^g\|/.test(T.item.id) ? Q.make(T.item.t, rnd) : null); S.save('gram');
    }
    async function gram(v) { v = String(v == null ? '' : v);
      const g1 = G, s = G && G.scr; if (!s || s.k !== 'gram' || s.lock || !String(v).trim() || s.tried.includes(v)) return; const T = s.task, ok = T.kind === 'type' ? Q.typedOk(T, v) : v === T.answer; s.lock = true; s.att++; s.tried.push(v); mark(T, v, ok, s.att, ms() - s.t0, s.hint);
      if (ok) { s.ok = true; sound('good'); say(T.say); emit('screen'); await wait(1); if (G === g1) G.done1(); return; }
      sound('bad'); emit('screen'); await wait(.5); if (G !== g1 || !await explain(Q.why(T, v))) return; if (G.b && !await strike()) return; s.tried = []; if (T.options) T.options = L.shuffle(T.options, rnd); s.lock = false; s.t0 = ms(); scr(s);
    }
    const ready2 = () => { const s = G && G.scr; if (s && s.k === 'demo' && s.skip) s.skip(); };
    const leave = () => { if (G && G.scr && G.scr.k === 'talk') { const i = G.scr.id, z = G.m.cno + ':' + i, old = (G.lefts = G.lefts || []).includes(z); G.left = i; G.lefts.push(z); next(!old); } };
    async function report() { // 回報 → 重組 → 得到線索
      const g1 = G, s = G && G.scr; if (!s || s.k !== 'answer' || s.busy) return; s.busy = true; if (s.hard) return gain(s.fact, s.text); const c = cx(), fact = s.fact, task = L.makeTask(fact, c, L.nextFormat(S.st, G.lv)); await (task.fmt === 1 ? choose : arrange)(task, 'report'); if (G !== g1) return;
      const re = G.lv >= 2 ? L.makeRebuild(task, c) : null; if (re) { if (!await demo(re, 'Yes! ')) return; await arrange(re, 'rebuild'); if (G !== g1) return; } else if (task.fmt === 5) say('Yes! ' + task.say);
      gain(fact, task.say);
    }
    function gain(fact, t) {
      keep(t); addNote(m0(fact, t)); G.ni++; retreat(); if (rem() > 0) note(`拿到線索！再問 ${rem()} 個路人`, 'good'); else { ready(); note('線索收滿了！泡泡槍可以用了', 'good', 3); } next(true);
    }
    function choose(task, kind) { const yn = task.type === '是非', q = yn ? task.q : task.say; if (yn) see(task.qWords); scr({ k: 'choose', task, kind, q, yn, tried: [], key: -1, good: -1, t0: ms() }); say(q); return new Promise(r => G.done1 = r); }
    async function pick(i) {
      const g1 = G, s = G && G.scr; if (!s || s.k !== 'choose' || s.good >= 0 || s.tried.includes(i) || s.task.options[i] === undefined) return; const T = s.task, o = T.options[i], ok = L.same(o, T.answer), t = ms() - s.t0; s.tried.push(i); const att = s.tried.length; log(T.type, T.words, s.yn ? T.answer : T.say, s.yn ? o : L.text(L.cardsOf(o)), ok, att, t, false, [], 1); if (att === 1) { G.ms.push(t); first(T.words, ok, false, L.skillsOf(T, s.kind)); }
      if (ok) { s.good = i; sound('good'); emit('screen'); await wait(.7); if (G === g1) G.done1(); } else { sound('bad'); if (att >= 2) s.key = T.options.findIndex(x => L.same(x, T.answer)); emit('screen'); if (await explain(reason(T, o))) say(s.q); }
    }
    async function demo(task, pre = '') { const g1 = G; scr({ k: 'demo', text: pre + task.say, zh: task.zh || '' }); say(pre + task.say); see(L.wordsIn(task.full)); await Promise.race([wait(5), new Promise(r => G.scr.skip = r)]); return G === g1 && G.state !== 'end'; }
    function arrange(task, kind, id, fact) { scr({ k: 'arrange', task, kind, id, fact, re: kind === 'rebuild', hint: false, att: 0, wrong: 0, bad: [], clear: 0, tb: 0, typed: false, typeBad: false, lock: false, ok: false, t0: ms() }); return new Promise(r => G.done1 = r); }
    function typed(v) { const s = G && G.scr; if (!s || s.k !== 'arrange' || !s.task.typed) return []; const w = s.task.typed; v = String(v).trim().toLowerCase(); if (!v || s.typed) return []; const pos = L.check({ answer: [...w] }, [...v]), ok = !pos.length; s.tb++; log('打字', [w], w, v, ok, s.tb, ms() - s.t0, s.hint, pos); sound(ok ? 'good' : 'bad'); if (ok || s.tb >= 3) { if (!ok) { s.hint = true; say(w); } s.typed = true; s.typeBad = s.tb > 1; return []; } return pos; }
    const hint = () => { const s = G && G.scr; if (!s) return; if (s.k === 'arrange' && !s.task.gram && s.kind !== 'ask' && !s.heard) { s.heard = true; return; } if (s.k === 'gram' || s.k === 'talk' || s.k === 'arrange' && !s.task.show) s.hint = true; };
    async function again() { const g1 = G, s = G && G.scr; if (!s || s.k !== 'arrange' || s.lock || s.task.gram) return; s.hint = true; s.lock = true; if (!await demo(s.task) || G !== g1) return; s.lock = false; s.t0 = ms(); scr(s); }
    async function submit(got) {
      const g1 = G, s = G && G.scr; if (!s || s.k !== 'arrange' || s.lock || got.length !== s.task.answer.length || got.includes(null)) return; const T = s.task, t = ms() - s.t0; s.lock = true; s.att++; s.bad = L.check(T, got); const ok = !s.bad.length, j = T.free ? ' + ' : ' '; if (T.gram) mark(T, got, ok, s.att, t, s.hint, s.bad); else log(T.type, T.words, T.answer.join(j), got.join(j), ok, s.att, t, s.hint, s.bad, T.fmt);
      if (T.gram && s.att === 1) { G.fullN++; if (ok && !s.hint) G.fullOk++; } else if (s.att === 1) { G.ms.push(t); const miss = T.free ? T.answer.filter(w => !got.includes(w)) : s.bad.flatMap(i => String(T.answer[i - 1]).split(/ (?!to)/)); if (s.typeBad) miss.push(T.typed); const good = ok && !s.typeBad; first(T.words, good, s.hint, L.skillsOf(T, s.kind), miss); if (s.re || T.fmt === 5) { G.fullN++; if (good && !s.hint) G.fullOk++; } }
      if (ok) { s.ok = true; sound('good'); if (T.gram) say(T.say); emit('screen'); await wait(T.gram ? 1 : .6); if (G === g1) G.done1(); return; }
      s.wrong++; sound('bad'); emit('screen'); await wait(.8); if (G !== g1) return; if ((T.gram || s.wrong === 1) && !await explain(reason(T, got))) return; if (G.b) { if (!await strike()) return; }
      if (s.wrong % 3 === 0 && !T.show && !T.gram) { s.hint = true; if (!await demo(T)) return; s.clear = 'all'; s.t0 = ms(); } else s.clear = s.bad.slice(); s.bad = []; s.lock = false; s.rev = (s.rev || 0) + 1; scr(s);
    }

    // ---------- 地圖上 ----------
    function tapPerson(id) {
      const p = G && !G.paused && G.state === 'play' && G.R.people[id]; if (!p || G.gone === id) return; G.idle = 0; if (G.m.tut && (G.mark || G.guide && G.guide.id != null && G.guide.id !== id)) return note(G.mark ? '先走到黃色圈圈' : '先點箭頭指的那個人');
      if (G.ammo) { G.lock = id; sound('dry'); return hud(); } if (G.asked.includes(id)) return note('問過這個人了，換一個人'); G.go = Object.assign(stand(p), { id });
    }
    function tapGround(x, y) { if (!G || G.paused) return; G.idle = 0; if (G.state === 'play' || G.state === 'boss' && G.b.hits) G.go = { x: Math.max(24, Math.min(W - 24, x)), y: Math.max(G.b ? 380 : 80, Math.min(H - 14, y)) }; }
    async function fire() {
      const g1 = G; if (!G || G.paused || G.state !== 'play') return; G.idle = 0; if (!G.ammo) return note(`還不能開槍，再問 ${rem()} 個路人`); if (G.lock == null) return note('先點出你懷疑的人');
      const p = G.R.people[G.lock], q = ground(p), ok = G.lock === G.R.spyId, ws = L.wordsIn(L.cardsOf(G.R.clue)); G.state = 'shot'; G.ammo = 0; G.guide = null; G.me.face = q.x < G.me.x ? -1 : 1; G.me.dir = Math.atan2(q.y - G.me.y, q.x - G.me.x); G.bubble = { x0: G.me.x, y0: G.me.y, x1: q.x, y1: q.y, id: p.id, p: 0 }; sound('shot'); hud();
      const look = z => `${z.size} ${z.type}` + Object.keys(z.items).map(i => ` ${z.items[i].color || ''} ${i}`).join('') + ` ${z.act} ${z.prep} ${z.place}`; log('抓間諜', ws, look(G.R.people[G.R.spyId]), look(p), ok, G.wrong + 1, 0, !!G.R.zh); if (!G.wrong) first(ws, ok, !!G.R.zh, []);
      await wait(.7); if (G !== g1) return; G.bubble = null; G.lock = null;
      if (ok) { G.gone = p.id; sound('boom'); G.caught = true; G.solved++; G.m.cases = (G.m.cases || 0) + 1; G.asks.push(G.asked.length); note('抓到變形怪了！', 'good'); await wait(1.8); if (G !== g1) return; if (G.m.tut) return tutEnd(); if (G.last || G.t < 15) { G.t = 0; return bossTime(true); } return newCase(); }
      sound('bad'); G.wrong++; G.wrongs++; if (!await explain({ title: '抓錯人了，這是一般路人', pts: differs(p) })) return; const k = L.moveSpy(G.R, cx()); if (k === 'where') G.notes = G.notes.filter(f => f.k !== 'where'); G.needs.push(k); emit('map'); note('抓錯人了！間諜換了位置，再問 1 個路人', 'bad', 4); next(); if (set().chase) { G.cover = 0; charge(1.3); }
    }
    function tutEnd() { const m = G.m; G.state = 'end'; S.tutDone = true; if (S.settings.tut) S.settings.tut = false; S.save('tutDone', 'settings'); sound('win'); cardUp('tut', { ok: () => m.then() }); }

    // ---------- 追兵 ----------
    function retreat() { Object.assign(G.rival, { on: false, told: false, wind: 0, cool: idleGap(G.m), to: null }); alert(null); }
    function charge(k = 1) { Object.assign(G.rival, { on: true, told: false, wind: .7, left: 16, k }); } // 先蹲 0.7 秒再衝
    function stepRival(dt) {
      const r = G.rival, me = G.me, slow = 1 - .15 * (G.m.gear.slow || 0); r.move = false; if (G.m.tut || !set().chase) { r.hide = true; return; } r.hide = false; if (G.cover > 0) { G.cover -= dt; return; }
      const a = me.x - r.x, b = me.y - r.y, q = Math.hypot(a, b) || 1;
      if (r.on) {
        r.dir = Math.atan2(b, a); if (r.wind > 0) { r.wind -= dt; return; } const v = [55, 66, 78, 90, 102][G.lv - 1] * r.k * slow * (1 - .12 * Math.min(3, G.m.falls || 0)) * dt; walk(r, a / q * v, b / q * v); r.move = true; r.left -= dt;
        if (q < NEAR && !r.told) { r.told = true; alert(G.ammo ? '追兵來了！快用泡泡槍抓間諜！' : '追兵來了！快去問下一個路人！'); sound('alarm'); } if (q < 38) return caught(); if (r.left <= 0) retreat(); return;
      }
      if (!r.to || Math.hypot(r.to.x - r.x, r.to.y - r.y) < 12) { const o = [[50, 100], [W - 40, 100], [50, H - 40], [W - 40, H - 40]].map(([x, y]) => ({ x, y })).sort((p, z) => Math.hypot(z.x - me.x, z.y - me.y) - Math.hypot(p.x - me.x, p.y - me.y)); r.to = o[rint(2)]; }
      const c = r.to.x - r.x, d = r.to.y - r.y, e = Math.hypot(c, d) || 1; r.dir = Math.atan2(d, c); r.move = true; walk(r, c / e * 32 * dt, d / e * 32 * dt); if (G.ammo) return; r.cool -= dt; if (r.cool <= 0 || q < 150) charge();
    }
    function caught() { const me = G.me, r = G.rival, o = [], h = G.m.hearts, full = G.ammo, n = rem(); G.hit++; if (!hurt('最後一顆心是被追兵追上才沒的。看到紅色橫幅，就快走去問下一個路人；開始說話後，追兵會停下來。')) return; for (let x = 60; x < W; x += 80) for (const y of [110, 352, 588, H - 30]) if (Math.hypot(x - r.x, y - r.y) > 280) o.push({ x, y }); o.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)); if (o[0]) Object.assign(me, o[0]); G.go = null; retreat(); G.cover = 5; checkpoint();
      if (G.m.hearts < h) explain({ title: '被追兵抓到了，少 1 顆心', pts: [full ? '線索已經收滿了，追兵來之前要趕快點出嫌疑人，按「發射泡泡」。' : `追兵追上你的時候，你還要再問 ${n} 個路人。`, full ? '忘記線索時，打開「線索本」再看一次；看的時候追兵不會動。' : '看到紅色橫幅，就往頭上有箭頭的路人走。開始說話後，追兵會停下來。', '答完題後有 5 秒掩護，趁這時候走去找下一個人。'], review: G.miss[G.miss.length - 1] || null }); }
    function hurt(why) { const m = G.m; sound('bad'); if (G.shield > 0) { G.shield--; hud(); note('護盾擋住了！', 'good'); return true; } m.hearts--; hud(); if (m.hearts > 0) { note(`少 1 顆心，還有 ${m.hearts} 顆`, 'bad', 3); checkpoint(); return true; } fail(why); return false; }
    // 走一步；碰到車子、房子等會沿著邊滑過去
    function walk(o, dx, dy) {
      o.x = Math.max(24, Math.min(W - 24, o.x + dx)); o.y = Math.max(G.b ? 380 : 80, Math.min(H - 14, o.y + dy)); if (G.b) return;
      G.R.places.forEach((p, i) => { if (p.place === 'park') return; const c = cell(i), A = 62, B = 30, u = (o.x - c.x) / A, v = (o.y - c.y) / B, d = Math.hypot(u, v); if (d >= 1) return; const k = d || .01; o.x = c.x + (u || .01) / k * A; o.y = c.y + v / k * B; const t = Math.hypot(dx, dy) * .9, s = -v * dx + u * dy >= 0 ? 1 : -1; o.x += -v / k * t * s; o.y += u / k * t * s * .5; });
    }

    // ---------- 波的結束 ----------
    function bossTime(done) { const m = G.m; m.k = null; if (!done && m.i < m.waves - 1) { const k = {}; CARRY.forEach(x => k[x] = G[x]); m.k = JSON.parse(JSON.stringify(k)); } alert(null); bossBegin(bossOf(m), null, !done && m.i >= m.waves - 1 && G.notes.length > 0); }
    function closeRound(pass) { const m = G.m, r = sum('done', { pass }); G.state = 'end'; G.scr = null; emit('screen'); alert(null); if (!m.hard && G.n >= 2 && (S.st.level === m.lv || set().level)) { S.st = L.afterRound(S.st, r.acc, words, set(), S.prog); if (S.st.up) { r.up = true; m.up = S.st.level; } S.save('st'); } return r; }
    const store = r => { S.endRound(r, G.ev.slice(0, 250)); S.set('live', null); };
    function fail(why) { const m = G.m, b = !!G.b; store(closeRound(false)); m.hearts = m.max; m.k = null; m.falls = (m.falls || 0) + 1; if (b) m.ck = { boss: true }; else if (m.cno0 != null) m.cno = m.cno0; saveM(m); jobs = []; cardUp('fail', { why: why || '', name: b ? INFO[G.b.id].n : waveName(m), miss: G.miss.filter((x, i, a) => a.findIndex(y => y.right === x.right) === i).slice(-3), ok: () => wave(m) }); }
    function bossWin() { const m = G.m, big = isBig(m), r = closeRound(true); sound('win'); m.hearts = Math.min(m.max, m.hearts + 1); m.falls = 0; if (big) return win(r); const name = INFO[G.b.id].n; S.set('live', { round: r, events: G.ev }); m.i++; m.pick = L.gearPick(m.gear, rnd).map(x => x.id); saveM(m); gearCard(m, name, x => { r.gear = x.n; store(r); }); }
    function gearCard(m, name, then) { cardUp('gear', { name, m, picks: m.pick.map(id => Object.assign({ have: m.gear[id] || 0 }, L.GEAR.find(x => x.id === id))), ok: id => { if (!m.pick || !m.pick.includes(id)) return; m.gear[id] = (m.gear[id] || 0) + 1; if (id === 'heart') { m.max++; m.hearts++; } m.pick = null; if (then) then(L.GEAR.find(x => x.id === id)); wave(m); } }); }
    function win(r) { const m = G.m; r.key = 1; S.keys++; store(r); S.set('mission', null); cardUp('win', { m }); }
    function quit() { if (G && !G.m.tut && G.state !== 'end' && G.ev.length) S.endRound(sum('aborted'), G.ev.slice(0, 250)); if (G && G.state !== 'end') S.set('live', null); G = null; jobs = []; card = null; }
    const pause = on => { if (!G || on && (G.paused || ['brief', 'end'].includes(G.state))) return false; G.paused = on; G.idle = 0; return true; };

    // ---------- boss：只有答對英文才會扣血 ----------
    function bossBegin(id, ck, lost) { const max = id === 'gorbo' ? L.bossNeed(G.m.gear.power) : 5, hp = ck && ck.hp > 0 ? Math.min(max, ck.hp) : max; Object.assign(G, { b: { id, hp, max, form: id === 'gorbo' ? 'moko' : id, q: null, hits: null, looks: [], said: ck && Array.isArray(ck.said) ? ck.said : [], n: 0, ok: 0, shake: 0 }, state: 'brief', go: null, guide: null, bubble: null, gone: null, lock: null, scr: null, clue: '', goal: '' }); Object.assign(G.me, { x: HUB.x, y: 720 }); hud(); checkpoint(); sound('alarm'); cardUp('boss', { id, max, hp, big: id === 'gorbo', lost: !!lost, name: INFO[id].n, how: G.m.hard ? HOW[id] : INFO[id].how }); }
    function fightGo() { if (!G || !G.b || G.state !== 'brief') return; cardUp(null); G.state = 'boss'; fight(); }
    function kindAt(done) { const b = G.b, k = done % 2 ? 'dir' : 'spot', p = L.phases(b.max); if (G.m.hard) { const n = b.id === 'gorbo' ? done < p[0] ? 'moko' : done < p[0] + p[1] ? 'tito' : 'kuro' : b.id; return n === 'kuro' ? 'gquest' : done % 2 ? n === 'moko' ? 'gt' : 'ga' : n === 'tito' ? 'look' : done % 4 ? 'dir' : 'spot'; } return b.id === 'moko' ? k : b.id === 'tito' ? 'look' : b.id === 'kuro' ? 'ask' : done < p[0] ? k : done < p[0] + p[1] ? 'look' : 'ask'; }
    async function fight() {
      const g1 = G, b = G.b, live = () => G === g1 && G.state !== 'end';
      for (let done = b.max - b.hp; b.hp > 0; done++) {
        const kd = kindAt(done); if (kd[0] === 'g') { // 挑戰題
          const it = draw({ quest: kd === 'gquest', k: kd === 'ga' ? 'a' : 't' }); if (b.id === 'gorbo') b.form = { gt: 'moko', ga: 'tito', gquest: 'kuro' }[kd]; b.q = null; G.clue = ''; G.goal = GOAL.gram; Object.assign(G.me, { x: HUB.x, y: 640 }); await solve(it, kd === 'gquest' ? 'quest' : 'boss'); if (!live()) return; if (!await pop(kd === 'gquest' ? '' : Q.sentence(it))) return; continue;
        }
        const T = L.bossTask(kd, Object.assign(cx(), { boss: INFO[b.id].s }), b.said.slice(-3)); b.said.push(T.say); if (b.id === 'gorbo') b.form = { spot: 'moko', dir: 'moko', look: 'tito', ask: 'kuro' }[T.kind]; G.goal = GOAL[T.kind];
        if (T.kind === 'ask') { b.q = null; G.clue = T.show ? T.say : ''; Object.assign(G.me, { x: HUB.x, y: 640 }); see(T.words); if (T.show) say(T.say); else if (T.reply) say(T.reply); else if (!await demo(T)) return; await arrange(T, 'ask'); } else await spot(T); if (!live()) return;
        if (!await pop(T.say)) return;
      } bossWin();
      async function pop(t) { // 泡泡打中 boss
        if (t) keep(t); G.go = null; G.scr = null; G.state = 'boss'; emit('screen'); G.bubble = { x0: G.me.x, y0: G.me.y, x1: BOSS_AT.x, y1: BOSS_AT.y, p: 0 }; sound('shot'); await wait(.6); if (!live()) return false; G.bubble = null; b.hp--; b.shake = .5; sound('boom'); hud(); checkpoint(); await wait(.7); if (!live()) return false; b.q = null; return true;
      }
    }
    function spot(T) { const b = G.b; b.q = { kind: T.kind, options: T.options, key: -1, good: -1, T, att: 0, t0: ms() }; b.looks = T.options.map(() => rint(96)); Object.assign(G.me, { x: HUB.x, y: T.kind === 'dir' ? 530 : api.tall ? 780 : 735 }); G.go = null; G.clue = T.say; G.state = 'boss'; see(T.words); hud(); say(T.say); return new Promise(r => G.done1 = r); }
    async function tapOpt(i) {
      const b = G && G.b, q = b && b.q; if (!q || q.lock || q.good >= 0 || b.hits || G.paused || G.state !== 'boss' || !q.options[i]) return; q.lock = true; G.idle = 0; q.att++; const T = q.T, o = q.options[i], ok = L.same(o, T.answer), t = ms() - q.t0, ch = T.kind === 'dir' ? o : T.kind === 'spot' ? `${o.prep} ${o.place}${o.n ? ' ' + o.n : ''}` : `${o.size} ${o.type} ${o.color || ''} ${o.item}`;
      log(T.type, T.words, T.say, ch, ok, q.att, t, false); if (q.att === 1) { G.ms.push(t); first(T.words, ok, false, T.kind === 'dir' ? ['order'] : []); } if (ok) { q.good = i; sound('good'); return G.done1(); }
      sound('bad'); if (!await explain(reason(T, o)) || !await strike()) return; if (q.att >= 2) q.key = T.options.findIndex(x => L.same(x, T.answer)); say(T.say); q.lock = false;
    }
    async function strike() { // 反擊：紅圈滿了還站在裡面就扣一顆心
      const g1 = G, b = G.b, big = b.id === 'gorbo', me = G.me, t = (big ? 2.4 : 2.8) * (1 + .2 * (G.m.gear.slow || 0) + .35 * Math.min(2, G.m.falls || 0)), at = [[me.x, me.y]]; G.scr = null; G.state = 'boss'; emit('screen'); for (const d of big ? [-330, 330] : [me.x > W / 2 ? -330 : 330]) at.push([Math.max(90, Math.min(W - 90, me.x + d)), Math.max(480, Math.min(H - 60, me.y - 30))]);
      b.hits = at.map(([x, y]) => ({ x, y, r: 105, t, T: t })); G.go = null; note('No! 快跑到紅圈外面！', 'bad', t); await wait(t); if (G !== g1 || G.state === 'end') return false; const hit = b.hits.some(h => Math.hypot(h.x - me.x, h.y - me.y) < h.r - 8); b.hits = null; G.go = null; sound('boom'); if (hit) { if (!hurt('最後一顆心是站在紅圈裡才沒的。看到紅圈，馬上用搖桿或點地面跑到圈外。')) return false; } else note('閃開了！再試一次', 'good', 1.6); await wait(.5); return G === g1 && G.state !== 'end';
    }

    // ---------- 每一格 ----------
    const input = { x: 0, y: 0 }; // 搖桿或方向鍵，世界座標方向，長度 0 到 1
    function tick(dt) {
      if (!G || G.paused) return; const m = G.m, g1 = G; clk += dt; for (const j of jobs.slice()) { j.s -= dt; if (j.s <= 0) { const k = jobs.indexOf(j); if (k >= 0) { jobs.splice(k, 1); j.r(); } } } if (G.bubble) G.bubble.p = Math.min(1, G.bubble.p + dt / .6); if (G.b) { G.b.shake = Math.max(0, G.b.shake - dt); (G.b.hits || []).forEach(h => h.t = Math.max(0, h.t - dt)); }
      if (!m.tut && !G.b && ['play', 'panel', 'shot'].includes(G.state) && !(G.scr && G.scr.k === 'why')) { const was = G.t; G.t = Math.max(0, G.t - dt); if (was > 30 && G.t <= 30) { note(`再 30 秒，${INFO[bossOf(m)].n} 就來了！`, 'soon', 4); sound('alarm'); } }
      G.me.moving = false; if (!['play', 'panel', 'boss'].includes(G.state)) return; G.idle += dt; guide(); if (G.state === 'panel') return;
      if (G.state === 'play') { if (clk - (G.ckAt || 0) > 4) checkpoint(); if (G.t <= 0 && !m.tut) { G.over += dt; if (!G.ammo || G.over > 25) return bossTime(); } stepRival(dt); if (G !== g1 || G.state !== 'play') return; } else if (!G.b.hits) return; // boss 戰只在閃紅圈時走路
      const me = G.me; let dx = input.x, dy = input.y, k = Math.min(1, Math.hypot(dx, dy)); if (k > .15) { G.go = null; G.idle = 0; } else if (G.go) { dx = G.go.x - me.x; dy = G.go.y - me.y; k = 1; if (Math.hypot(dx, dy) < 8) { const id = G.go.id; G.go = null; if (id != null) { const q = ground(G.R.people[id]); me.dir = Math.atan2(q.y - me.y, q.x - me.x); return talk(G.R.people[id]); } k = 0; } } else k = 0;
      const d = Math.hypot(dx, dy); if (k && d) { const v = Math.min(SPEED * k * (1 + .15 * (m.gear.shoes || 0)) * dt, G.go ? d : 1e9); walk(me, dx / d * v, dy / d * v); if (Math.abs(dx) > 2) me.face = dx < 0 ? -1 : 1; me.dir = Math.atan2(dy, dx); me.moving = true; }
      if (k && !G.go && !G.mark && !G.ammo && G.state === 'play' && G.lead != null && !G.asked.includes(G.lead)) { const p = G.R.people[G.lead], q = stand(p), z = Math.hypot(q.x - me.x, q.y - me.y); if (G.left === G.lead) { if (z > 90) G.left = null; } else if (z < 30) return talk(p); }
      if (G.mark && Math.hypot(me.x - G.mark.x, me.y - G.mark.y) < 40) { G.mark = null; G.go = null; sound('good'); note('走到了！接著去問路人', 'good'); hud(); }
    }
    // 箭頭：下一個路人頭上一直有（guide）；腳邊的方向箭頭（way）在 8 秒沒動作、或追兵靠近時出現，教學一直有。除了教學，絕不指出誰是間諜
    function guide() {
      const tut = G.m.tut, late = G.idle >= [8, 6, 4, 2][G.m.gear.radar || 0]; let to = null; G.late = late; G.way = tut || late || !!(G.rival.on && G.rival.told); if (G.state === 'play') { if (tut && G.mark) { G.guide = { x: G.mark.x, y: G.mark.y }; return; } if (G.ammo) { if (tut && G.lock == null && (G.wrong || late && G.m.book)) to = G.R.people[G.R.spyId]; } else to = G.lead != null && !G.asked.includes(G.lead) ? G.R.people[G.lead] : nearest(); }
      G.lead = to ? to.id : null; G.guide = to ? Object.assign({ id: to.id }, ground(to)) : null; if (api.tall && G.guide && Math.hypot(G.guide.x - G.me.x, G.guide.y - G.me.y) > 120) G.way = true; // 手機直拿看得比較窄：人在畫面外就馬上指方向
    }
    return { on: f => subs.push(f), get G() { return G; }, get clk() { return clk; }, input, tick, start, begin, resume, tutorial, depart, fightGo, tapPerson, tapGround, tapOpt, fire, ask, leave, report, pick, gram, gotIt, askText, setBank, submit, typed, hint, again, demoDone: ready2, quit, drop() { G = null; jobs = []; card = null; }, checkpoint, pause, saved, goal, rem, waveName, bossOf, cx, level, set, setWords(w) { words = w; dict = L.byWord(w); }, get words() { return words; }, get W() { return dict; } };
  }
  const api = { create, HQ, tall: false, W, H, cell, ground, stand, optAt, HUB, BOSS_AT, INFO, NEAR, SPEED }; g.EAC = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
