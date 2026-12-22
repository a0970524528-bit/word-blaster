// 本機存檔與（選用）試算表同步
(function (g) {
  const K = 'wb1:', mem = {}, C = g.WB_CONFIG;
  const get = (k, d) => { try { const v = localStorage.getItem(K + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const S = { prog: get('prog', {}), lv: get('lv', {}), rounds: get('rounds', []), events: get('events', []), settings: get('settings', {}), gun: get('gun', 0), mute: get('mute', false), queue: get('queue', []), boot: get('boot', null), status: C.backendUrl ? '尚未連線' : '本機模式' };
  const uid = () => g.crypto && crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  let key = get('key', '');
  const m = /[#&]k=([\w-]+)/.exec(location.hash);
  if (m) { key = m[1]; set('key', key); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
  S.save = (...ks) => ks.forEach(k => {
    if (k === 'events' && S.events.length > 9000) S.events = S.events.slice(-9000);
    if (!set(k, S[k]) && k === 'events') { S.events = S.events.slice(-2500); set(k, S.events); }
  });
  async function call(body, ms) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(C.backendUrl, { method: 'POST', body: JSON.stringify(Object.assign({ key }, body)), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ac.signal }); return JSON.parse(await r.text()); }
    finally { clearTimeout(t); }
  }
  S.endRound = (round, events) => {
    S.rounds.push(round); S.events.push(...events); S.save('rounds', 'events', 'prog', 'lv');
    const touched = [...new Set(events.map(e => e.item))].map(id => Object.assign({ id }, S.prog[id])).filter(p => p.last != null);
    // 本機模式也先排隊，日後接上試算表會自動補傳
    S.queue.push({ round, events, progress: touched, level: Object.assign({ id: round.level }, S.lv[round.level]) }); S.save('queue'); S.flush();
  };
  let busy = false, tries = 0, timer;
  S.flush = async () => {
    if (!C.backendUrl || busy || !S.queue.length) return; busy = true; clearTimeout(timer);
    try {
      while (S.queue.length) {
        const r = await call(Object.assign({ action: 'saveRound' }, S.queue[0]), 20000);
        if (r.ok) { S.queue.shift(); S.save('queue'); tries = 0; S.status = '已同步'; continue; }
        if (r.error === 'BAD_INPUT' || r.error === 'TOO_LARGE') { const q = get('quarantine', []); q.push(S.queue.shift()); set('quarantine', q.slice(-20)); S.save('queue'); continue; }
        if (r.error === 'BAD_KEY' || r.error === 'WRITES_OFF') { S.status = r.error === 'BAD_KEY' ? '通行碼不正確' : '試算表暫停接收'; busy = false; return; }
        throw new Error(r.error);
      }
    } catch (e) { S.status = `尚有 ${S.queue.length} 回合未上傳`; timer = setTimeout(S.flush, [5, 15, 60, 300][Math.min(3, tries++)] * 1000); }
    busy = false;
  };
  S.load = async () => {
    if (!C.backendUrl) return S.boot;
    try {
      const b = await call({ action: 'boot', version: C.version }, 25000); // 試算表平常 4 到 6 秒，偶爾更久
      if (!b.ok) { S.status = b.error === 'BAD_KEY' ? '通行碼不正確' : '連線失敗'; return S.boot; }
      for (const p of b.progress || []) { const mine = S.prog[p.id]; if (!mine || p.last > mine.last || (p.last === mine.last && p.seen > mine.seen)) { const c = Object.assign({}, p); delete c.id; S.prog[p.id] = c; } }
      for (const l of b.levelStatus || []) { const a = S.lv[l.id] || {}; S.lv[l.id] = { rounds: Math.max(a.rounds || 0, l.rounds || 0), tries: Math.max(a.tries || 0, l.tries || 0), stars: Math.max(a.stars || 0, l.stars || 0), passed: !!(a.passed || l.passed), lastAcc: a.lastAcc != null ? a.lastAcc : l.lastAcc }; }
      S.boot = { config: b.config, data: b.data }; S.status = '已連線'; S.save('boot', 'prog', 'lv');
    } catch (e) { S.status = '目前離線，先用上次的設定'; }
    S.flush(); return S.boot;
  };
  S.settingsNow = () => WB.cleanSettings(C.backendUrl && S.boot && S.boot.config ? S.boot.config : S.settings);
  S.reset = () => { for (const k of ['prog', 'lv', 'rounds', 'events', 'queue', 'quarantine', 'live']) { try { localStorage.removeItem(K + k); } catch (e) { } delete mem[k]; } S.prog = {}; S.lv = {}; S.rounds = []; S.events = []; S.queue = []; };
  S.get = get; S.set = set; S.uid = uid; S.remote = !!C.backendUrl;
  addEventListener('online', () => S.flush());
  // 在已開著的分頁貼上通行碼時，網頁不會自動重載，這裡補上
  addEventListener('hashchange', () => { if (/[#&]k=[\w-]+/.test(location.hash)) location.reload(); });
  g.WBS = S;
})(window);
