// 本機存檔與試算表同步。沒連上時先排隊，連上再補傳。
(function (g) {
  const L = g.EA, K = 'ea1:', OLD = 'wb1:', mem = {}, C = g.WB_CONFIG;
  const like = (v, d) => d == null || typeof v === typeof d && v !== null && Array.isArray(v) === Array.isArray(d); // 存檔壞掉時，型別不對就用預設值
  const rd = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } };
  // 空間滿了：先丟這台裝置上舊的逐題細項（試算表另外有一份），再存一次
  const wr = (k, v) => {
    mem[k] = v; const s = JSON.stringify(v), put = () => { try { localStorage.setItem(k, s); return true; } catch (e) { return false; } }; if (put()) return true;
    for (const n of [1500, 300, 0]) { if (k === K + 'events' || !S.events || S.events.length <= n) continue; S.events = n ? S.events.slice(-n) : []; try { localStorage.setItem(K + 'events', JSON.stringify(S.events)); if (!n) localStorage.removeItem(K + 'quarantine'); } catch (e) { } if (put()) return true; }
    S.noSave = true; return false;
  };
  const TAB = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), nm = k => K + (k === 'live' ? 'live:' + TAB : k); // 進行中的那一波，每個分頁各存各的
  const get = (k, d) => rd(nm(k), d), set = (k, v) => { if (k === 'live' && v == null) { delete mem[nm(k)]; try { localStorage.removeItem(nm(k)); } catch (e) { } return true; } return wr(nm(k), v); };
  const KEYS = { prog: {}, st: { level: 1, hist: [], mix: 0, boost: false }, rounds: [], events: [], skills: {}, keys: 0, owned: [0], skin: 0, mute: false, music: true, calm: false, settings: {}, tutDone: false, gram: {}, remoteBank: null, remoteSet: null, queue: [] };
  const S = { status: C.backendUrl ? '尚未連線' : '本機模式', ready: false, remote: !!C.backendUrl, get, set }; for (const k in KEYS) { const d = JSON.parse(JSON.stringify(KEYS[k])), v = get(k, d); S[k] = like(v, d) ? v : d; } if (!(S.st.level >= 1) || !Array.isArray(S.st.hist)) S.st = { level: 1, hist: [], mix: 0, boost: false }; S.rounds = S.rounds.filter(r => r && r.rid); S.events = S.events.filter(Boolean); S.owned.includes(0) || S.owned.push(0); if (!S.owned.includes(S.skin)) S.skin = 0; for (const w in S.prog) { const p = S.prog[w]; if (!p || !Array.isArray(p.days)) delete S.prog[w]; }
  // 還沒上傳的每一波各存一格：兩個分頁同時開也不會互相蓋掉
  const QK = K + 'q:', qk = new Map(), scan = p => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(p)) o.push(k); } } catch (e) { } return o.sort(); }; let seq = 0;
  const saveQ = () => { S.queue.forEach(x => { if (!qk.has(x)) { const k = QK + Date.now().toString(36) + String(++seq).padStart(4, '0') + TAB; qk.set(x, k); wr(k, x); } }); for (const [x, k] of [...qk]) if (!S.queue.includes(x)) { qk.delete(x); delete mem[k]; try { localStorage.removeItem(k); } catch (e) { } } };
  { const old = S.queue; S.queue = []; scan(QK).forEach(k => { const x = rd(k, null); if (x && x.round) { S.queue.push(x); qk.set(x, k); } }); if (old.length) { S.queue.push(...old.filter(x => x && x.round)); saveQ(); try { localStorage.removeItem(K + 'queue'); } catch (e) { } } }
  // 別的分頁關掉時沒收尾的那一波
  try { navigator.locks && navigator.locks.request('ea-' + TAB, () => new Promise(() => { })).catch(() => { }); } catch (e) { }
  S.orphans = async () => { let on = []; try { on = (await navigator.locks.query()).held.map(x => x.name); } catch (e) { } return scan(K + 'live').filter(k => k !== nm('live') && !on.includes('ea-' + k.slice((K + 'live:').length))).map(k => { const v = rd(k, null); delete mem[k]; try { localStorage.removeItem(k); } catch (e) { } return v; }).filter(v => v && v.round && Array.isArray(v.events) && v.events.length); };
  S.uid = () => g.crypto && crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  S.save = (...ks) => ks.forEach(k => { if (k === 'queue') return saveQ(); if (k === 'events' && S.events.length > 4000) S.events = S.events.slice(-4000); if (k === 'rounds' && S.rounds.length > 600) S.rounds = S.rounds.slice(-600); if (!set(k, S[k]) && k === 'events') { S.events = S.events.slice(-1000); set(k, S.events); } });
  // 通行碼與老師密碼沿用舊版存的，不用重新輸入
  let key = rd(OLD + 'key', ''); const m = /[#&]k=([\w-]+)/.exec(location.hash);
  if (m) { key = m[1]; wr(OLD + 'key', key); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
  S.pin = v => v === undefined ? rd(OLD + 'pin', null) : wr(OLD + 'pin', v);
  S.call = async (body, ms = 20000) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); try { const r = await fetch(C.backendUrl, { method: 'POST', body: JSON.stringify(Object.assign({ key }, body)), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ac.signal }); return JSON.parse(await r.text()); } finally { clearTimeout(t); } };
  S.settingsNow = () => L.cleanSet(S.remote && S.remoteSet ? S.remoteSet : S.settings);
  S.keysLeft = () => S.keys - S.owned.reduce((a, i) => a + (g.EAA ? g.EAA.SKINS[i].cost : 0), 0);
  S.endRound = (round, events) => {
    S.rounds.push(round); S.events.push(...events.map(e => Object.assign({ rid: round.rid }, e))); const ws = L.uniq(S.touched || []); S.touched = []; set('touched', []);
    S.queue.push({ round, events, progress: ws.filter(w => S.prog[w]).slice(0, 120).map(w => { const p = S.prog[w]; return { id: w, seen: p.seen, right: p.right, miss: p.miss, last: p.last, days: p.days }; }), skills: Object.entries(S.skills).map(([id, days]) => ({ id, days })), gram: Object.entries(S.gram.t || {}).map(([id, p]) => ({ id, n: p.n, ok: p.ok, r: p.r, lv: p.lv, last: p.last })) });
    S.save('rounds', 'events', 'prog', 'st', 'skills', 'keys', 'gram', 'queue'); S.flush();
  };
  S.touched = get('touched', []);
  S.touch = ws => { S.touched = L.uniq(S.touched.concat(ws)); set('touched', S.touched); };
  let busy = false, tries = 0, timer;
  S.flush = async () => {
    if (!S.remote || !S.ready || busy || !S.queue.length) return; busy = true; clearTimeout(timer);
    try { while (S.queue.length) {
      const r = await S.call(Object.assign({ action: 'saveAgent' }, S.queue[0]), 30000);
      if (r.ok) { S.queue.shift(); S.save('queue'); tries = 0; S.status = '已同步'; continue; }
      if (r.error === 'BAD_INPUT' || r.error === 'TOO_LARGE') { set('quarantine', get('quarantine', []).concat(S.queue.shift()).slice(-20)); S.save('queue'); continue; }
      if (['BAD_KEY', 'WRITES_OFF', 'NOT_UPGRADED'].includes(r.error)) { S.status = msg(r.error); busy = false; return; } throw Error(r.error); } }
    catch (e) { S.status = `尚有 ${S.queue.length} 波未上傳`; timer = setTimeout(S.flush, [5, 15, 60, 300][Math.min(3, tries++)] * 1000); } busy = false;
  };
  const msg = e => ({ BAD_KEY: '通行碼不正確', WRITES_OFF: '試算表暫停接收', NOT_UPGRADED: '試算表還沒升級，成績先留在這台裝置' }[e] || '連線失敗');
  async function flushOld() { const q = rd(OLD + 'queue', []); while (q.length) { const r = await S.call(Object.assign({ action: 'saveRound' }, q[0])); if (!r.ok) return; q.shift(); wr(OLD + 'queue', q); } } // 舊遊戲還沒上傳的成績
  // 加到 iPad 主畫面後，存檔和 Safari 是分開的，要在老師模式貼一次連結
  S.setKey = v => { const t = String(v).trim(), x = /[#&]k=([\w-]+)/.exec(t) || /^([\w-]{16,})$/.exec(t); if (!x) return false; key = x[1]; wr(OLD + 'key', key); return true; };
  S.load = async () => {
    if (!S.remote) return;
    try {
      const b = await S.call({ action: 'agentBoot' }, 25000); S.ready = !!b.ok; if (!b.ok) { S.status = msg(b.error === 'BAD_INPUT' ? 'NOT_UPGRADED' : b.error); if (b.error !== 'BAD_KEY') flushOld().catch(() => { }); return; }
      for (const w in b.progress) S.prog[w] = L.mergeWord(S.prog[w], b.progress[w]); for (const k in b.skills) S.skills[k] = L.uniq((S.skills[k] || []).concat(b.skills[k])).sort((x, y) => x - y).slice(0, 10);
      g.EAQ.fix(S.gram); for (const k in b.gram || {}) S.gram.t[k] = g.EAQ.merge(S.gram.t[k], Object.assign({ run: 0 }, b.gram[k])); S.remoteBank = b.bank && b.bank.length ? b.bank : null; const have = new Set(S.rounds.map(r => r.rid)); S.rounds = b.rounds.filter(r => !have.has(r.rid)).concat(S.rounds).sort((x, y) => x.day < y.day ? -1 : x.day > y.day ? 1 : 0);
      const lv = Math.min(5, Math.max(1, ...b.levels.filter(l => l.passed).map(l => l.n + 1))); if (lv > S.st.level) S.st = { level: lv, hist: [], mix: 0, boost: false }; if (!S.st.hist.length) S.st.hist = b.rounds.filter(r => r.level === S.st.level && r.hard !== '挑戰' && r.status === 'done').slice(-3).map(r => r.acc);
      S.keys = Math.max(S.keys, b.keys + S.queue.filter(q => q.round.key).length); S.remoteSet = b.settings; S.status = '已連線'; S.save('prog', 'skills', 'rounds', 'st', 'keys', 'gram', 'remoteBank', 'remoteSet'); await flushOld().catch(() => { });
    } catch (e) { S.status = '目前離線，先用上次的設定'; timer = setTimeout(() => S.load(), 60000); }
    S.flush();
  };
  S.reset = () => { for (const k in KEYS) if (!['mute', 'music', 'calm', 'settings', 'remoteSet', 'remoteBank'].includes(k)) { S[k] = JSON.parse(JSON.stringify(KEYS[k])); S.save(k); } S.touched = []; set('touched', []); set('live', null); set('mission', null); };
  addEventListener('online', () => S.ready ? S.flush() : S.load());
  addEventListener('hashchange', () => { if (/[#&]k=[\w-]+/.test(location.hash)) location.reload(); });
  addEventListener('storage', e => { const k = (e.key || '').slice(K.length); if (e.key && e.key.startsWith(K) && k in KEYS && k !== 'queue' && !(g.EAG && g.EAG.G)) { const v = get(k, null); if (v != null && like(v, KEYS[k])) S[k] = v; } }); // 別的分頁有新進度就跟上
  g.EAS = S;
})(window);
