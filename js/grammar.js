// 挑戰題：題庫＋自動組題＋弱點加強＋更正說明。純邏輯，不碰畫面，亂數由外部傳入。
// 每個錯誤選項都帶一個代號 e，說明它錯在哪裡（見 WRONG）。
(function (g) {
  const one = (a, r) => a[Math.floor(r() * a.length)], uniq = a => [...new Set(a)];
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // k：t 時態，a 形容詞
  const TOPICS = [
    { id: 'pres', k: 't', zh: '現在簡單式', use: '說習慣、常做的事或事實。', form: '主詞 + 動詞；he / she / it 或一個人，動詞要加 s；否定和問句用 do / does + 原形' },
    { id: 'presing', k: 't', zh: '現在進行式', use: '說現在這一刻正在做的事。', form: 'am / is / are + V-ing' },
    { id: 'presperf', k: 't', zh: '現在完成式', use: '說從以前到現在累積的經驗或次數。', form: 'have / has + V3' },
    { id: 'past', k: 't', zh: '過去簡單式', use: '說過去某個時間發生、已經結束的事。', form: '主詞 + 過去式動詞；否定和問句用 did + 原形' },
    { id: 'pasting', k: 't', zh: '過去進行式', use: '說過去某一刻正在做的事。', form: 'was / were + V-ing' },
    { id: 'pastperf', k: 't', zh: '過去完成式', use: '兩件過去的事，先發生的那一件用它。', form: 'had + V3' },
    { id: 'fut', k: 't', zh: '未來式', use: '說還沒發生、之後會做的事。', form: 'will + 原形，或 am / is / are going to + 原形' },
    { id: 'comp', k: 'a', zh: '比較級', use: '兩個東西比，常看到 than。', form: '短的字加 er；長的字前面加 more' },
    { id: 'sup', k: 'a', zh: '最高級', use: '三個以上一起比，前面有 the。', form: '短的字加 est；長的字前面加 most' },
    { id: 'adjing', k: 'a', zh: '-ing和-ed', use: '東西「令人」有感覺用 -ing；人「感到」用 -ed。', form: 'boring 令人無聊的／bored 感到無聊的' },
    { id: 'adjord', k: 'a', zh: '形容詞順序', use: '好幾個形容詞排在一起時，有固定順序。', form: '感覺 → 大小 → 新舊 → 顏色 → 東西' },
    { id: 'adv', k: 'a', zh: '形容詞與副詞', use: '形容「東西或人」用形容詞；形容「動作」用副詞。', form: '副詞常常是形容詞 + ly' }
  ];
  const T = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  // 原形, 加s, 過去式, V3, V-ing, 後面的字, 中文, 不出的題型
  const NOING = ['presing', 'pasting'];
  const SEEN = ['pres', 'fut', ...NOING], ONCE = ['pres', 'presperf', 'fut', ...NOING]; // 看到、抓到不能預定；弄丟、打破、撿到不會天天發生
  const ACT = [
    ['eat', 'eats', 'ate', 'eaten', 'eating', 'noodles', '吃麵'], ['play', 'plays', 'played', 'played', 'playing', 'basketball', '打籃球'], ['write', 'writes', 'wrote', 'written', 'writing', 'a letter', '寫信'], ['read', 'reads', 'read', 'read', 'reading', 'a comic book', '看漫畫', ['pres', 'pastperf']],
    ['clean', 'cleans', 'cleaned', 'cleaned', 'cleaning', 'the room', '打掃房間'], ['cook', 'cooks', 'cooked', 'cooked', 'cooking', 'dinner', '煮晚餐'], ['ride', 'rides', 'rode', 'ridden', 'riding', 'bikes', '騎腳踏車'], ['swim', 'swims', 'swam', 'swum', 'swimming', 'in the pool', '在泳池游泳'],
    ['draw', 'draws', 'drew', 'drawn', 'drawing', 'a picture', '畫圖'], ['make', 'makes', 'made', 'made', 'making', 'a cake', '做蛋糕'], ['take', 'takes', 'took', 'taken', 'taking', 'photos', '拍照'], ['sing', 'sings', 'sang', 'sung', 'singing', 'this song', '唱這首歌'],
    ['drink', 'drinks', 'drank', 'drunk', 'drinking', 'hot chocolate', '喝熱巧克力'], ['wash', 'washes', 'washed', 'washed', 'washing', 'the car', '洗車'], ['study', 'studies', 'studied', 'studied', 'studying', 'English', '讀英文'], ['wear', 'wears', 'wore', 'worn', 'wearing', 'gloves', '戴手套', ['presperf', 'pastperf']],
    ['run', 'runs', 'ran', 'run', 'running', 'in the park', '在公園跑步'], ['feed', 'feeds', 'fed', 'fed', 'feeding', 'the dog', '餵狗'], ['speak', 'speaks', 'spoke', 'spoken', 'speaking', 'to the doctor', '跟醫生說話'], ['visit', 'visits', 'visited', 'visited', 'visiting', 'the museum', '參觀博物館'],
    ['sleep', 'sleeps', 'slept', 'slept', 'sleeping', 'on the sofa', '在沙發上睡覺'], ['watch', 'watches', 'watched', 'watched', 'watching', 'a movie', '看電影'], ['help', 'helps', 'helped', 'helped', 'helping', 'the old man', '幫那位老人'], ['carry', 'carries', 'carried', 'carried', 'carrying', 'a heavy box', '搬很重的箱子'],
    ['teach', 'teaches', 'taught', 'taught', 'teaching', 'the dog a trick', '教狗一個把戲'], ['build', 'builds', 'built', 'built', 'building', 'a small boat', '造小船', ['pres', 'presperf']], ['throw', 'throws', 'threw', 'thrown', 'throwing', 'the ball', '丟球'], ['fly', 'flies', 'flew', 'flown', 'flying', 'a kite', '放風箏'],
    ['go', 'goes', 'went', 'gone', 'going', 'to the library', '去圖書館', ['presperf', ...NOING]], ['buy', 'buys', 'bought', 'bought', 'buying', 'milk', '買牛奶'], ['see', 'sees', 'saw', 'seen', 'seeing', 'a black cat', '看到一隻黑貓', SEEN], ['lose', 'loses', 'lost', 'lost', 'losing', 'the key', '弄丟鑰匙', ONCE],
    ['break', 'breaks', 'broke', 'broken', 'breaking', 'a cup', '打破杯子', ONCE], ['find', 'finds', 'found', 'found', 'finding', 'an old coin', '找到一枚舊硬幣', ONCE], ['give', 'gives', 'gave', 'given', 'giving', 'her a flower', '送她一朵花', NOING], ['tell', 'tells', 'told', 'told', 'telling', 'a story', '說故事'],
    ['catch', 'catches', 'caught', 'caught', 'catching', 'a fish', '抓到一條魚', SEEN], ['bring', 'brings', 'brought', 'brought', 'bringing', 'lunch', '帶午餐', NOING], ['call', 'calls', 'called', 'called', 'calling', 'the police', '打電話給警察', ['pres']], ['open', 'opens', 'opened', 'opened', 'opening', 'the window', '開窗戶']
  ].map(([v1, vs, v2, v3, ing, c, zh, no]) => ({ v1, vs, v2, v3, ing, c, zh, no: no || [] }));
  // 主詞；p：s 單數、p 複數、i 我
  const SUBJ = [['he', '他', 's'], ['she', '她', 's'], ['they', '他們', 'p'], ['we', '我們', 'p'], ['I', '我', 'i'], ['my brother', '我弟弟', 's'], ['my parents', '我爸媽', 'p'], ['the spy', '間諜', 's'], ['the two girls', '那兩個女孩', 'p'], ['our teacher', '我們老師', 's'], ['the children', '孩子們', 'p'], ['the tall man', '那個高的男人', 's']].map(([en, zh, p]) => ({ en, zh, p }));
  const be = p => p === 'i' ? 'am' : p === 's' ? 'is' : 'are', be2 = p => p === 's' ? 'are' : 'is', was = p => p === 'p' ? 'were' : 'was', was2 = p => p === 'p' ? 'was' : 'were', has = p => p === 's' ? 'has' : 'have', has2 = p => p === 's' ? 'have' : 'has', does = p => p === 's' ? 'does' : 'do', does2 = p => p === 's' ? 'do' : 'does';
  // 時間：英文、中文、放前面、為什麼
  const TIME = {
    pres: [['every day', '每天'], ['every weekend', '每個週末'], ['on Sundays', '每個星期天'], ['every Saturday', '每個星期六']],
    presing: [['right now', '現在'], ['at the moment', '此刻']],
    presperf: [['three times since Monday', '從星期一到現在', '三次'], ['many times since last year', '從去年到現在', '很多次'], ['twice since yesterday', '從昨天到現在', '兩次']],
    past: [['yesterday', '昨天'], ['last night', '昨晚'], ['two days ago', '兩天前'], ['last Sunday', '上星期天'], ['a week ago', '一個星期前']],
    pasting: [['when the phone rang', '電話響的時候'], ['when the lights went out', '燈熄掉的時候'], ['when the bell rang', '鐘響的時候'], ['when the door opened', '門打開的時候']],
    pastperf: [['before the movie started', '電影開始之前'], ['before the bell rang', '鐘響之前'], ['before the rain started', '開始下雨之前'], ['before the shop closed', '商店關門之前']],
    fut: [['tomorrow', '明天'], ['next week', '下星期'], ['next Sunday', '下星期天']]
  };
  const SINCE = [['since Monday', '從星期一到現在'], ['since last year', '從去年到現在']];
  const CLUE = { pres: 't 說的是固定會做的事', presing: 't 表示這一刻正在發生', presperf: 't 是「從以前到現在」', past: 't 是已經過去的時間', pasting: 't 指的是過去的那一刻，動作正在進行', pastperf: 't 是過去的事，這件事比它更早發生', fut: 't 是還沒到的時間' };
  const neg = w => ({ do: "don't", does: "doesn't", did: "didn't", is: "isn't", are: "aren't", was: "wasn't", were: "weren't", has: "hasn't", have: "haven't", had: "hadn't", will: "won't", am: 'am not' })[w];
  // 正解與錯誤選項。o：[文字, 錯誤代號]
  function forms(t, a, p, no) {
    const N = no ? neg : x => x, reg = /[^aeiou]y$/.test(a.v1) ? a.v1.slice(0, -1) + 'ied' : /e$/.test(a.v1) ? a.v1 + 'd' : a.v1 + 'ed', now = p === 's' ? a.vs : a.v1, odd = p === 's' ? a.v1 : a.vs, no3 = a.v2 === a.v3 ? a.v1 : a.v2;
    if (t === 'pres') return no ? [`${N(does(p))} ${a.v1}`, [[`${N(does2(p))} ${a.v1}`, 'agr'], [`${N(does(p))} ${a.vs}`, 'base'], [`${N(be(p))} ${a.v1}`, 'befm'], [`not ${a.v1}`, 'noaux']]] : [now, [[odd, 'agr'], [`${be(p)} ${a.v1}`, 'befm'], [a.ing, 'bare'], [`${be(p)} ${a.ing}`, 'prog']]];
    if (t === 'presing') return [`${N(be(p))} ${a.ing}`, [[`${N(be2(p))} ${a.ing}`, 'agr'], [no ? `${N(does(p))} ${a.v1}` : now, 'simple'], [no ? `didn't ${a.v1}` : a.v2, 'past'], [`${N(be(p))} ${a.v1}`, 'befm'], [`${N(be2(p))} ${a.v1}`, 'befm'], ...(no ? [] : [[a.ing, 'bare']])]];
    if (t === 'presperf') return [`${N(has(p))} ${a.v3}`, [[`${N(has2(p))} ${a.v3}`, 'agr'], [no ? `didn't ${a.v1}` : a.v2, 'past'], [`${N(has(p))} ${no3}`, 'v3'], [`${N(has2(p))} ${no3}`, 'v3'], [no ? `${N(does(p))} ${a.v1}` : now, 'simple'], [`${N(be(p))} ${a.ing}`, 'prog']]];
    if (t === 'past') return no ? [`didn't ${a.v1}`, [[`didn't ${a.v2}`, 'did'], [`${N(does(p))} ${a.v1}`, 'simple'], [`${N(has(p))} ${a.v3}`, 'perf'], [`${N(was(p))} ${a.v1}`, 'befm'], [`${N(be(p))} ${a.ing}`, 'prog']]] : [a.v2, [[now, 'simple'], [`${has(p)} ${a.v3}`, 'perf'], ...(a.v1 === a.v2 ? [] : [[`did ${a.v2}`, 'did']]), [reg, 'reg'], [odd, 'simple'], [a.ing, 'bare'], [`${was(p)} ${a.v1}`, 'befm'], [`${be(p)} ${a.ing}`, 'prog']]];
    if (t === 'pasting') return [`${N(was(p))} ${a.ing}`, [[`${N(was2(p))} ${a.ing}`, 'agr'], [`${N(be(p))} ${a.ing}`, 'now'], [`${N(was(p))} ${a.v1}`, 'befm'], [`${N(be(p))} ${a.v1}`, 'befm'], [`${N(has(p))} ${a.v3}`, 'perf'], [`${N(has(p))} been ${a.ing}`, 'been']]];
    if (t === 'pastperf') return [`${N('had')} ${a.v3}`, [[`${N(has(p))} ${a.v3}`, 'now'], [`${N('had')} ${no3}`, 'v3'], [`${N(has(p))} ${no3}`, 'v3'], [no ? `${N(does(p))} ${a.v1}` : now, 'simple'], [`${N('will')} ${a.v1}`, 'fut'], [`${N(has(p))} been ${a.ing}`, 'been']]];
    if (t === 'fut') return no === 2 ? [`${be(p)} going to ${a.v1}`, [[`${be2(p)} going to ${a.v1}`, 'agr'], [`${be(p)} going ${a.v1}`, 'noto'], [`${be2(p)} going ${a.v1}`, 'noto'], [a.v2, 'past'], [`${has(p)} ${a.v3}`, 'perf']]] : [`${N('will')} ${a.v1}`, [[`${N('will')} ${a.vs}`, 'base'], [`${N('will')} ${a.ing}`, 'base'], [`${N(be(p))} ${a.v1}`, 'befm'], [no ? `didn't ${a.v1}` : a.v2, 'past'], [`${N(has(p))} ${a.v3}`, 'perf']]];
  }
  const NOW = 'V1 → V2 → V3：', verbs = a => `${NOW}${a.v1} → ${a.v2} → ${a.v3}（V-ing：${a.ing}）`;
  const clean = (ans, o) => { const s = new Set([ans]); return o.filter(x => !s.has(x[0]) && s.add(x[0])); };
  const cap = s => s[0].toUpperCase() + s.slice(1), glue = (...a) => cap(a.filter(Boolean).join(' ').replace(/ ([.,?!])/g, '$1'));
  const sentence = (it, x) => glue(it.pre, x == null ? it.ans : x, it.post);

  // ---------- 自動組題 ----------
  function tense(t, r, act) {
    const a = act || one(ACT.filter(x => !x.no.includes(t)), r), s = one(SUBJ, r), no = r() < .3 && t !== 'pastperf' ? 1 : t === 'fut' && r() < .5 ? 2 : 0, m = t === 'presperf' && no ? one(SINCE, r) : one(TIME[t], r), [ans, o] = forms(t, a, s.p, no === 1 ? 1 : no);
    const front = t === 'pasting' && r() < .3 || t === 'fut' && r() < .3, N = no === 1, S = s.zh, M = m[1];
    const zh = { pres: N && /^every/.test(m[0]) ? `${S}不是${M}都${a.zh}。` : `${S}${M}${N ? '都不' : '都會'}${a.zh}。`, presing: `${S}${M}${N ? '沒有' : '正'}在${a.zh}。`, presperf: N ? `${M}，${S}都沒有${a.zh}。` : `${M}，${S}已經${a.zh}${m[2]}了。`, past: N ? `${S}${M}沒有${a.zh}。` : `${S}${M}${a.zh}。`, pasting: `${M}，${S}${N ? '沒有' : '正'}在${a.zh}。`, pastperf: `${M}，${S}已經${a.zh}了。`, fut: `${S}${M}${N ? '不會' : no === 2 ? '打算' : '會'}${a.zh}。` }[t].replace(/在在/g, '在').replace(/正?在戴手套/, '戴著手套');
    const q = s.p === 'i' || N || /^(help|call|see|feed|catch)$/.test(a.v1) && !/^(he|she|they|we)$/.test(s.en) ? null : ask(t, a, s, m);
    return { id: ['g', t, a.v1, s.en, m[0], no].join('|'), t, pre: front ? `${m[0]}, ${s.en}` : s.en, post: front ? `${a.c}.` : `${a.c} ${m[0]}.`, ans, opts: clean(ans, a.v1 === a.v2 ? o.filter(x => x[1] !== 'befm') : o).map(([w, e]) => ({ w, e })), zh, key: m[0], verb: a.v1, extra: verbs(a), who: s.en, q, type: !(t === 'fut' && !N) && !(t === 'past' && a.v1 === a.v2) };
  }
  // 問句：助動詞、主詞、動詞、後面的字；時間固定放句尾
  function ask(t, a, s, m) {
    const p = s.p, [x, bad, v, d] = { pres: [does(p), does2(p), a.v1, a.vs], presing: [be(p), does(p), a.ing, a.v1], presperf: [has(p), has2(p), a.v3, a.v2 === a.v3 ? a.v1 : a.v2], past: ['did', 'does', a.v1, a.v2], pasting: [was(p), was2(p), a.ing, a.v1], pastperf: ['had', 'has', a.v3, a.v2 === a.v3 ? a.v1 : a.v2], fut: ['will', 'did', a.v1, a.ing] }[t];
    return { full: [x, s.en, v, a.c], more: d === v ? [bad] : [bad, d], end: m[0] };
  }
  const ADJ = [['tall', 'taller', 'tallest', '高', 'p'], ['strong', 'stronger', 'strongest', '強壯', 'p'], ['busy', 'busier', 'busiest', '忙', 'p'], ['happy', 'happier', 'happiest', '快樂', 'p'], ['careful', 'more careful', 'most careful', '小心', 'p'], ['brave', 'braver', 'bravest', '勇敢', 'p'], ['friendly', 'friendlier', 'friendliest', '友善', 'p'], ['popular', 'more popular', 'most popular', '受歡迎', 'p'], ['lazy', 'lazier', 'laziest', '懶', 'p'], ['helpful', 'more helpful', 'most helpful', '樂於助人', 'p'],
    ['heavy', 'heavier', 'heaviest', '重', 't'], ['big', 'bigger', 'biggest', '大', 't'], ['expensive', 'more expensive', 'most expensive', '貴', 't'], ['cheap', 'cheaper', 'cheapest', '便宜', 't'], ['beautiful', 'more beautiful', 'most beautiful', '漂亮', 't'], ['good', 'better', 'best', '好', 't'], ['useful', 'more useful', 'most useful', '有用', 't'], ['new', 'newer', 'newest', '新', 't'], ['light', 'lighter', 'lightest', '輕', 't']];
  const PEOPLE = [['the boy', '那個男孩'], ['my sister', '我姊姊'], ['the driver', '司機'], ['our teacher', '我們老師'], ['the doctor', '醫生'], ['the new student', '新同學']], THINGS = [['this bag', '這個包包'], ['my bag', '我的包包'], ['the blue bag', '那個藍色包包'], ['her bag', '她的包包'], ['the bag on the desk', '書桌上的包包'], ['the bag by the door', '門邊的包包']]; // 同一類的東西才好比
  function degree(t, r) {
    const [b, er, est, zh, k] = one(ADJ, r), L = k === 'p' ? PEOPLE : THINGS, [x, y] = shuffle(L, r), more = /^more /.test(er), n = one(['three', 'four', 'five'], r), nz = { three: '三', four: '四', five: '五' }[n], fake = more ? b.replace(/e$/, '') + 'er' : 'more ' + (t === 'comp' ? er : b), fest = more ? b.replace(/e$/, '') + 'est' : 'most ' + est, extra = `${b} → ${er} → ${est}`;
    if (t === 'comp') return { id: ['g', t, b, x[0], y[0]].join('|'), t, pre: `${x[0]} is`, post: `than ${y[0]}.`, ans: er, opts: clean(er, [[b, 'plain'], [est, 'est'], [fake, more ? 'long' : 'double'], ['the ' + er, 'the'], ['the ' + est, 'est']]).map(([w, e]) => ({ w, e })), zh: `${x[1]}比${y[1]}${zh}。`, key: 'than', verb: b, extra, type: true };
    return { id: ['g', t, b, x[0], n].join('|'), t, pre: `${x[0]} is the`, post: `of the ${n}.`, ans: est, opts: clean(est, [[b, 'plain'], [er, 'er'], [fest, more ? 'long' : 'double'], ...(more ? [] : [['more ' + er, 'double']])]).map(([w, e]) => ({ w, e })), zh: `${nz}個裡面，${x[1]}最${zh}。`, key: `of the ${n}`, verb: b, extra, type: true };
  }
  const OP = [['nice', '好看的'], ['lovely', '可愛的']], SZ = [['big', '大'], ['small', '小']], AG = [['old', '舊'], ['new', '新']], CO = [['red', '紅色'], ['blue', '藍色'], ['green', '綠色'], ['black', '黑色'], ['white', '白色'], ['brown', '咖啡色'], ['yellow', '黃色']], NN = [['bag', '包包'], ['hat', '帽子'], ['box', '箱子'], ['car', '車子'], ['coat', '外套'], ['boat', '船'], ['chair', '椅子'], ['cup', '杯子'], ['kite', '風箏']];
  function order(r) {
    const pool = [[one(OP, r), '感覺'], [one(SZ, r), '大小'], [one(AG, r), '新舊'], [one(CO, r), '顏色']]; pool.splice(Math.floor(r() * 4), 1); const nn = one(NN, r), w = pool.map(x => x[0][0]), s = one(SUBJ.filter(x => x.p === 's'), r), art = x => (/^[aeiou]/.test(x) ? 'an ' : 'a ') + x, ans = art(w.join(' ')), perm = shuffle([[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], r).map(p => [art(p.map(i => w[i]).join(' ')), 'ord']);
    return { id: ['g', 'adjord', ...w, nn[0]].join('|'), t: 'adjord', pre: `${s.en} has`, post: `${nn[0]}.`, ans, opts: perm.map(([w, e]) => ({ w, e })), zh: `${s.zh}的${nn[1]}：${pool.map(x => x[0][1].replace(/的$/, "")).join("、")}。`, key: '', extra: pool.map(x => `${x[1]}（${x[0][0]}）`).join(' → ') };
  }
  const AD = [['quiet', 'quietly', '安靜', ['opened the door', '開門'], 'girl', '女孩'], ['careful', 'carefully', '小心', ['carried the glass', '拿著玻璃杯'], 'worker', '工人'], ['happy', 'happily', '開心', ['sang the song', '唱歌'], 'boy', '男孩'], ['angry', 'angrily', '生氣', ['closed the book', '闔上書'], 'man', '男人'], ['polite', 'politely', '有禮貌', ['answered the question', '回答問題'], 'student', '學生'], ['brave', 'bravely', '勇敢', ['saved the child', '救了那個孩子'], 'police officer', '警察'], ['sad', 'sadly', '難過', ['read the letter', '讀信'], 'woman', '女人'], ['patient', 'patiently', '有耐心', ['waited for the bus', '等公車'], 'driver', '司機']];
  function adverb(r) {
    const [a, d, z, v, n, nz] = one(AD, r), s = one(SUBJ.filter(x => x.p === 's' && /^(he|she|my|our)/.test(x.en)), r), k = r() < .5 ? 0 : r() < .5 ? 1 : 2, base = { t: 'adv', extra: `${a}（形容詞）／${d}（副詞）`, verb: a };
    if (k === 0) return { ...base, id: ['g', 'adv', d, s.en].join('|'), pre: `${s.en} ${v[0]}`, post: '.', ans: d, opts: [{ w: a, e: 'toadv' }, { w: 'was ' + a, e: 'two' }, { w: 'was ' + d, e: 'two' }], zh: `${s.zh}${z}地${v[1]}。`, key: v[0], type: true };
    if (k === 1) return { ...base, id: ['g', 'adv', a, n].join('|'), pre: `${s.en} saw the`, post: `${n}.`, ans: a, opts: [{ w: d, e: 'toadj' }, { w: 'was ' + a, e: 'two' }, { w: 'was ' + d, e: 'two' }], zh: `${s.zh}看到那個${z}的${nz}。`, key: n };
    return { ...base, id: ['g', 'adv', 'look', a, s.en].join('|'), pre: `${s.en} looked very`, post: 'yesterday.', ans: a, opts: [{ w: d, e: 'link' }, { w: 'more ' + a, e: 'very' }, { w: 'more ' + d, e: 'link' }], zh: `${s.zh}昨天看起來很${z}。`, key: 'looked' };
  }
  const make = (t, r) => T[t].k === 't' ? tense(t, r) : t === 'comp' || t === 'sup' ? degree(t, r) : t === 'adjord' ? order(r) : t === 'adv' ? adverb(r) : null;
  // 題庫的一列 → 題目；格式不對回傳 null
  function fromBank(x) { const [pre, post, z] = String(x && x.q || '').split('___').map(s => s.trim()); if (!x || !T[x.t] || post == null || z != null || !x.a || !(x.x && x.x.length >= 2) || x.x.includes(x.a)) return null; return { id: 'b|' + x.q, t: x.t, pre, post, ans: x.a, opts: uniq(x.x).map(w => ({ w, e: '' })), zh: x.zh || '', key: '', why: x.why || '' }; }

  // ---------- 路人的證詞：用時態說出真的線索 ----------
  const HIDE = { v1: 'hide', vs: 'hides', v2: 'hid', v3: 'hidden', ing: 'hiding' }, HAVE = { v1: 'have', vs: 'has', v2: 'had', v3: 'had', ing: 'having' }, WEAR = { v1: 'wear', vs: 'wears', v2: 'wore', v3: 'worn', ing: 'wearing' }, CARRY = { v1: 'carry', vs: 'carries', v2: 'carried', v3: 'carried', ing: 'carrying' }, WALK = { v1: 'walk', vs: 'walks', v2: 'walked', v3: 'walked', ing: 'walking' }, BRING = { v1: 'bring', vs: 'brings', v2: 'brought', v3: 'brought', ing: 'bringing' };
  const WAIT = { v1: 'wait', vs: 'waits', v2: 'waited', v3: 'waited', ing: 'waiting' }, STAY = { v1: 'stay', vs: 'stays', v2: 'stayed', v3: 'stayed', ing: 'staying' };
  const DO = { walking: ['walk', 'walks', 'walked', 'walked'], sitting: ['sit', 'sits', 'sat', 'sat'], waving: ['wave', 'waves', 'waved', 'waved'], eating: ['eat', 'eats', 'ate', 'eaten'], jumping: ['jump', 'jumps', 'jumped', 'jumped'], running: ['run', 'runs', 'ran', 'run'], sleeping: ['sleep', 'sleeps', 'slept', 'slept'], looking: ['look', 'looks', 'looked', 'looked'] };
  function witness(f, t, he, core, r = () => 0) { // core：線索本身的字，例如 under the tree
    const He = cap(he), him = he === 'she' ? 'her' : 'him', it = (a, pre, post, key, no) => { const [ans, o] = forms(t, a, 's', no || 0); return { id: ['w', f.k, t, a.v1, core, key].join('|'), t, pre, post, ans, opts: clean(ans, o.filter(x => !/^ha\w+ hid$/.test(x[0]))).map(([w, e]) => ({ w, e })), zh: '', key, verb: a.v1, extra: verbs(a), who: 'the spy', w: true, type: true }; }, S = 'the spy', ago = one(['ten minutes ago', 'an hour ago'], r), saw = one([`when I saw ${him}`, 'when I walked by'], r), since = one(["since nine o'clock", 'since this morning'], r), each = one(['every day', 'every afternoon'], r), bef = one(['before you came', 'before the rain started'], r), on_ = /^on /.test(core), LIE = one(on_ ? [WAIT, STAY] : [HIDE, WAIT, STAY], r), LAY = one(on_ ? [WAIT] : [HIDE, WAIT], r);
    if (f.k === 'where') return { pres: () => it(LIE, S, `${core} ${each}. ${He} is there now.`, each), presing: () => it(LAY, 'look! The spy', `${core} right now.`, 'right now'), past: () => it(LAY, S, `${core} ${ago}. ${He} is still there.`, ago), pasting: () => it(LAY, S, `${core} ${saw}. ${He} is still there.`, saw), pastperf: () => it(on_ ? WAIT : HIDE, S, `${core} ${bef}. ${He} is still there.`, bef), presperf: () => it({ v1: 'be', vs: 'is', v2: 'was', v3: 'been', ing: 'being' }, S, `${core} ${since}.`, since), fut: () => { const x = it({ v1: 'stay', vs: 'stays', v2: 'stayed', v3: 'stayed', ing: 'staying' }, `the spy is hiding now. ${He}`, `${core} until tomorrow.`, 'until tomorrow'); return x; } }[t]?.();
    const pet = /dog|cat$/.test(core), on = pet ? WALK : /hat|cap|glasses/.test(core) ? WEAR : CARRY, thing = (pet ? 'with ' : '') + core;
    if (f.k === 'has') return { pres: () => on === WEAR ? it(WEAR, S, `${core} ${each}, and today too.`, each) : it(BRING, S, `${core} here ${each}, and today too.`, each), presing: () => it(on, 'look! The spy', `${thing} right now.`, 'right now'), presperf: () => it(HAVE, S, `${core} ${since}.`, since), past: () => it(BRING, S, `${core} here ${ago}.`, ago), pasting: () => it(on, S, `${thing} ${saw}.`, saw), pastperf: () => it(BRING, S, `${core} here ${bef}.`, bef) }[t]?.();
    if (f.k === 'doing') { const [v1, vs, v2, v3] = DO[f.act], a = { v1, vs, v2, v3, ing: f.act }, still = `and ${he} is doing it now.`, ar = f.act === 'looking' ? 'around ' : ''; return { pres: () => it(a, S, `${ar}${each}, ${still}`, each), presing: () => it(a, 'look! The spy', `${ar}right now.`, 'right now'), past: () => it(a, S, `${ar}${ago}, and ${he} is ${/^(sitting|sleeping)$/.test(f.act) ? 'still doing it' : 'doing it again'} now.`, ago), pasting: () => it(a, S, `${ar}${saw}, and ${he} is still doing it.`, saw) }[t]?.(); }
    if (f.k === 'who') { const z = ADJ.find(x => x[0] === f.size) || (f.size === 'small' ? ['small', 'smaller', 'smallest', '小'] : null); if (!z) return; const [b, er, est] = z, x = { id: ['w', 'who', t, b].join('|'), t, zh: '', verb: b, extra: `${b} → ${er} → ${est}`, w: true, type: true }; if (t === 'comp') return { ...x, pre: `the spy is a ${b} ${f.type}. ${He} is`, post: 'than most people.', ans: er, key: 'than', opts: clean(er, [[est, 'est'], ['more ' + er, 'double'], [b, 'plain'], ['more ' + b, 'short'], ['most ' + b, 'short'], ['the ' + er, 'the'], ['the ' + est, 'est']]).map(([w, e]) => ({ w, e })) }; if (t === 'sup') return { ...x, pre: `the spy is a ${b} ${f.type}, the`, post: `in ${he === 'she' ? 'her' : 'his'} family.`, ans: est, key: `in ${he === 'she' ? 'her' : 'his'} family`, opts: clean(est, [[er, 'er'], ['most ' + est, 'double'], [b, 'plain'], ['most ' + b, 'short'], ['more ' + b, 'short'], ['more ' + er, 'double']]).map(([w, e]) => ({ w, e })) }; }
    return null;
  }
  const TELL = { where: ['past', 'presperf', 'pasting', 'pastperf', 'presing', 'pres', 'fut'], has: ['presperf', 'past', 'pasting', 'presing', 'pastperf', 'pres'], doing: ['presing', 'pasting', 'past', 'pres'], who: ['comp', 'sup'] };
  const testimony = (f, he, core, r) => witness(f, one(TELL[f.k], r), he, core, r);

  // ---------- 弱點：每個題型的紀錄 ----------
  // st：{ t: { 題型: { n, ok, r: 最近12題 '1'/'0', lv: 難度1–3, run: 連對/連錯, last } }, redo: [要再考的題], used: 最近出過的 }
  const blank = () => ({ n: 0, ok: 0, r: '', lv: 2, run: 0, last: 0 }), fix = st => { st.t = st.t || {}; st.redo = st.redo || []; st.used = st.used || []; return st; };
  const rate = p => p && p.r ? [...p.r].filter(x => x === '1').length / p.r.length : 0;
  const state = p => !p || !p.n ? '還沒考' : p.r.length >= 3 && rate(p) < .6 ? '弱點' : p.n >= 10 && p.r.length >= 10 && rate(p) >= .8 ? '熟練' : '練習中';
  const weight = p => ({ '弱點': 6, '練習中': 3, '還沒考': 3, '熟練': 1 })[state(p)];
  const allowed = skip => { const s = new Set(skip || []), o = TOPICS.filter(t => !s.has(t.id) && !s.has(t.zh)); return o.length ? o : TOPICS; };
  function topic(st, skip, r, k) { let o = allowed(skip); if (k && o.some(t => t.k === k)) o = o.filter(t => t.k === k); const w = o.map(t => weight(st.t[t.id])); let x = w.reduce((a, b) => a + b, 0) * r(); for (let i = 0; i < o.length; i++) if ((x -= w[i]) <= 0) return o[i].id; return o[o.length - 1].id; }
  // 出下一題。opt：{ k 't'／'a', quest 要問句, fact 線索, he, core }
  function next(st, bank, skip, r, opt = {}) {
    if (opt.fact && !opt.quest) { // 路人的題目：用這條線索來考。要重考的題型優先，其餘照弱點挑；完全不能出的題型才改考別的
      fix(st); const can = allowed(skip).map(t => t.id).filter(t => TELL[opt.fact.k].includes(t)); if (can.length) { const j = st.redo.findIndex(x => x.at <= 0 && can.includes(x.it.t)), t = j >= 0 ? st.redo.splice(j, 1)[0].it.t : topic(st, TOPICS.filter(x => !can.includes(x.id)).map(x => x.id), r), it = witness(opt.fact, t, opt.he, opt.core, r); if (it) return j >= 0 ? Object.assign(it, { again: true }) : it; }
    }
    fix(st); const ok = new Set(allowed(skip).map(t => t.id)), due = opt.quest ? -1 : st.redo.findIndex(x => x.at <= 0 && ok.has(x.it.t) && (!opt.k || T[x.it.t].k === opt.k)); if (due >= 0) { const it = st.redo.splice(due, 1)[0].it; return Object.assign({}, it, { again: true }); }
    const t = topic(st, skip, r, opt.quest ? 't' : opt.k), seen = new Set(st.used); let it = null;
    if (opt.quest) { for (let i = 0; i < 40; i++) { it = tense(t, r); if (it.q && !seen.has(it.id)) break; } while (!it.q) it = tense(t, r); }
    else { { const b = bank.filter(x => x.t === t && !seen.has(x.id)); if (b.length && (r() < .4 || t === 'adjing')) it = one(b, r); } if (!it) for (let i = 0; i < 20; i++) { it = make(t, r) || one(bank.filter(x => x.t === t).concat(i > 5 ? bank : []), r) || tense('past', r); if (!seen.has(it.id)) break; } }
    if (!it.w) st.used = st.used.concat(it.id).slice(-80); return it;
  }
  function record(st, it, ok, today, alt) { // 第一次作答的結果
    fix(st); const p = st.t[it.t] = Object.assign(blank(), st.t[it.t]); p.n++; if (ok) p.ok++; p.r = (p.r + (ok ? '1' : '0')).slice(-12); p.last = today; p.run = ok ? Math.max(0, p.run) + 1 : Math.min(0, p.run) - 1; if (p.run >= 4) { p.lv = Math.min(3, p.lv + 1); p.run = 0; } if (p.run <= -2) { p.lv = Math.max(1, p.lv - 1); p.run = 0; }
    st.redo.forEach(x => x.at--); if (!ok) { const c = Object.assign({}, alt || it); delete c.again; st.redo = st.redo.filter(x => x.it.id !== it.id).concat({ it: c, at: 3 }).slice(-20); } return p;
  }
  const merge = (a, b) => !a ? b : !b ? a : (b.n > a.n ? b : a);

  // ---------- 題目 → 作答方式 ----------
  // 打字題不寫時態名稱，只給原形和字數；所以只考看時間詞就只有一種答案的題型
  const TYPED = ['presing', 'presperf', 'past', 'comp', 'sup', 'adv'];
  // 挑錯的選項：讓正解是「最像大家的」或「最短的」機會，和亂猜差不多
  const grams = w => new Set([...w].map((c, i) => w.slice(i, i + 2)).concat(w.split(' '))), alike = (a, b) => { const x = grams(a), y = grams(b); let n = 0; x.forEach(g => y.has(g) && n++); return n / (x.size + y.size); };
  const likest = o => { const v = o.map((w, i) => o.reduce((n, z, j) => i === j ? n : n + alike(w, z), 0)), m = Math.max(...v); return o.filter((w, i) => v[i] > m - 1e-9); };
  function fair(ans, wrong, n, r) {
    const sets = []; (function go(i, a) { if (a.length === n) return sets.push(a); if (i < wrong.length) { go(i + 1, a.concat(wrong[i])); go(i + 1, a); } })(0, []); if (!sets.length) return wrong;
    const luck = r() < 1 / (n + 1), short = r() < 1 / (n + 1), long = !short && r() < 1 / n, score = a => { const o = [ans, ...a]; return (likest(o).includes(ans) === luck ? 0 : 1) + ((Math.min(...o.map(w => w.length)) === ans.length) === short ? 0 : 1) + ((Math.max(...o.map(w => w.length)) === ans.length) === long ? 0 : 1); }, s = sets.map(score), m = Math.min(...s); return one(sets.filter((a, i) => s[i] === m), r);
  }
  // pick 選一個｜build 點字卡填空｜quest 排問句｜type 打字
  function task(it, lv, r, want) {
    const base = { gram: true, item: it, words: [], topic: T[it.t].zh }, full = sentence(it), u = r(), tok = it.ans.split(' '), can = { build: tok.length >= 2 && !/already/.test(it.ans), type: !!it.type && lv >= 3 && TYPED.includes(it.t) && !/n't|not |^(more|most) /.test(it.ans) && !(it.t === 'presing' && !it.w), quest: !!it.q };
    let fmt = want || (lv <= 1 ? 'pick' : lv === 2 ? u < .5 ? 'pick' : u < .85 ? 'build' : 'quest' : u < .25 ? 'pick' : u < .55 ? 'build' : u < .75 ? 'quest' : 'type'); if (fmt !== 'pick' && !can[fmt]) fmt = can.build && lv >= 2 ? 'build' : 'pick';
    if (fmt === 'quest') { const q = it.q, a = q.full; return Object.assign(base, { fmt: 6, kind: 'quest', type: '排問句', answer: a, frame: [...a.map(() => null), q.end], tiles: shuffle(a.concat(q.more), r), end: '?', capFirst: true, full: a.concat(q.end), say: glue(a.join(' '), q.end) + '?' }); }
    const V3 = it.opts.filter(o => o.e === 'perf' || o.e === 'past').map(o => o.w.split(' ').pop()), twin = w => /^(past|pastperf)$/.test(it.t) && /^(was|were)(n't)?$/.test(w) || /^(fut|pres)$/.test(it.t) && tok.length === 2 && /ing$/.test(w) || /^(presing|pasting)$/.test(it.t) && V3.includes(w);
    if (fmt === 'build') { const more = shuffle(uniq(it.opts.flatMap(o => o.w.split(' '))).filter(w => !tok.includes(w) && !twin(w)), r).slice(0, lv >= 3 ? 4 : 3); let tiles = shuffle(tok.concat(more), r); if (tiles.slice(0, tok.length).join() === tok.join()) tiles = tiles.reverse(); return Object.assign(base, { fmt: 7, kind: 'build', type: '填空', answer: tok, frame: [it.pre && cap(it.pre), ...tok.map(() => null), it.post].filter(x => x !== ''), tiles, end: '', capFirst: !it.pre, full: tok, say: full }); }
    if (fmt === 'type') return Object.assign(base, { fmt: 8, kind: 'type', type: '打字', answer: it.ans, say: full, base: it.verb, size: tok.length });
    return Object.assign(base, { fmt: 9, kind: 'pick', type: '選答案', answer: it.ans, say: full, options: shuffle([it.ans, ...fair(it.ans, it.opts.map(o => o.w), lv <= 1 ? 2 : 3, r)], r), hintKey: lv <= 1 ? it.key : '' });
  }
  const norm = s => String(s).trim().toLowerCase().replace(/[’‘`]/g, "'").replace(/[.?!]+$/, '').replace(/\s+/g, ' ').replace(/\b(is|are|was|were|do|does|did|has|have|had) not\b/g, "$1n't").replace(/\bwill not\b|\bwont\b/g, "won't").replace(/\b(is|are|was|were|do|does|did|has|have|had)nt\b/g, "$1n't");
  const typedOk = (t, v) => norm(v) === norm(t.answer);

  // ---------- 更正說明 ----------
  const WRONG = {
    agr: (it, w) => T[it.t].k === 't' ? `「${w}」和主詞「${it.who || ''}」對不起來。${it.who === 'I' ? '主詞是 I 時' : /^(we|they|.*(parents|girls|children))$/.test(it.who || '') ? '主詞不只一個人時' : '主詞是一個人時'}，要用「${it.ans.split(' ')[0]}」。` : '',
    simple: (it, w) => `「${w}」是現在簡單式，說的是習慣，和這句的時間不合。`, past: (it, w) => `「${w}」是過去簡單式，只說過去做過，和這句的時間不合。`, perf: (it, w) => `「${w}」是現在完成式，不能和這種時間放在一起。`, prog: (it, w) => `「${w}」是進行式，說的是現在這一刻正在做。`, now: (it, w) => `「${w}」說的是現在；這句說的是過去，前面那個字也要用過去的。`, fut: (it, w) => `「${w}」是未來式；這句說的是過去的事。`,
    v3: (it, w) => `have / has / had 後面一定要接 V3，「${w}」用錯形式了。`, base: (it, w) => `「${w.split(' ')[0]}」後面的動詞要用原形，不能加 s 或 ing。`, did: (it, w) => `did / didn't 已經表示過去；${/^didn/.test(w) ? '後面的動詞要用原形。' : '肯定句直接用過去式動詞，不加 did。'}`, befm: (it, w) => `be 動詞（${w.split(' ')[0]}）後面不能直接接原形動詞。`, bare: (it, w) => `「${w}」是 V-ing，不能單獨當動詞。`, noaux: () => '否定句的 not 前面要有 do / does。', noto: () => 'going 後面少了 to：be going to + 原形動詞。', reg: (it, w) => `這個動詞的過去式是不規則變化，不能寫成「${w}」，要用「${it.ans}」。`,
    short: (it, w) => `這個字很短，直接加 er / est，不用 more / most，所以不說「${w}」。`, been: (it, w) => `「${w}」說的是從以前一直做到現在，和這句的時間不合。`,
    plain: (it, w) => `「${w}」是原形，這句是在比較，要變化。`, est: (it, w) => `「${w}」是最高級，三個以上一起比才用；這句有 than，要用比較級。`, er: (it, w) => `「${w}」是比較級，兩個比才用；這句是三個以上比。`, double: (it, w) => `「${w}」重複了：er / est 和 more / most 只能選一種。`, long: (it, w) => `這個字比較長，不加 er / est，要用 more / most，所以沒有「${w}」。`, the: () => 'than 前面的比較級不用加 the。', ord: () => '形容詞的先後順序不對。', toadv: (it, w) => `這裡形容的是動作「${it.key}」，要用副詞，「${w}」是形容詞。`, toadj: (it, w) => `這裡形容的是「${it.key}」（名詞），要用形容詞，「${w}」是副詞。`, very: (it, w) => `very 後面接形容詞原形，不能再加 more 或 most。`, two: () => '這句已經有動詞了，不能再加一個 was。', link: (it, w) => `look（看起來）後面接形容詞，「${w}」是副詞。`
  };
  function why(t, got) {
    const it = t.item, quest = t.kind === 'quest', w = Array.isArray(got) ? got.join(' ') : String(got), hit = !quest && it.opts.find(o => norm(o.w) === norm(w)), p = [];
    if (hit && WRONG[hit.e]) p.push(WRONG[hit.e](it, w)); else if (quest) { const i = got.findIndex((x, j) => x !== t.answer[j]); p.push(i === 0 ? `問句第一個字要用「${cap(t.answer[0])}」。${it.t === 'presing' && it.q.more[0] === got[0] ? `後面的動詞是「${t.answer[2]}」（V-ing），前面要用 be 動詞，不用 do / does。` : it.q.more[0] === got[0] && it.t !== 'fut' && it.t !== 'past' && it.t !== 'pastperf' ? `主詞是「${t.answer[1]}」，要用「${cap(t.answer[0])}」來配。` : ''}` : i === 1 ? '問句的順序是：助動詞（或 be 動詞）→ 主詞 → 動詞。' : i === 2 ? `「${cap(t.answer[0])}」後面的動詞要用「${t.answer[2]}」。` : '動詞後面才接其他的字。'); } else if (!Array.isArray(got) && t.kind === 'type') p.push(`你打的「${w}」和正確答案不一樣，注意拼字和形式。`); else if (Array.isArray(got) && got.slice().sort().join() === t.answer.slice().sort().join()) p.push('字選對了，但是順序不對。'); else if (Array.isArray(got)) { const i = got.findIndex((x, j) => x !== t.answer[j]); if (i >= 0) p.push(`第 ${i + 1} 格放了「${got[i]}」，這裡要放「${t.answer[i]}」。`); }
    if (it.why && !quest) p.push(it.why); else { if (it.key && CLUE[it.t]) p.push(`關鍵字：${CLUE[it.t].replace(/^t/, `「${it.key}」`)}，所以用${T[it.t].zh}。`); else if (it.t === 'comp' || it.t === 'sup') p.push(`關鍵字：「${it.key}」，所以用${T[it.t].zh}。`); p.push(`規則：${quest ? '助動詞（或 be 動詞）放最前面 + 主詞 + 動詞。' : T[it.t].form + '。'}`); if (it.extra) p.push(it.extra); }
    return { title: '看看哪裡錯了', topic: T[it.t].zh, you: quest ? cap(w) + ' ' + it.q.end + '?' : it.pre || it.post !== '.' ? sentence(it, w) : w, right: t.say, zh: quest ? '' : it.zh, pts: p.filter(Boolean), key: it.key };
  }
  // 基礎題的說明。zh：查中文；cards：把事實變成英文
  const ZK = { where: '間諜在哪裡', who: '間諜的長相', has: '間諜帶著什麼', doing: '間諜在做什麼' };
  function whyBasic(t, got, zh, enOf) {
    const p = [], z = w => zh(w) || '', two = (a, b) => a.filter(x => !b.includes(x)), L = x => x.filter(w => z(w) && !['the', 'a', 'an', 'spy', 'is', 'has', 'he', 'she', 'find', 'with'].includes(w)).map(w => `${w}（${z(w)}）`).join('、');
    if (t.type === '是非') return { title: '看看哪裡錯了', you: got, right: t.answer, zh: '', pts: [`題目問：${t.q}`, `線索說的是：${t.say}`] };
    const you = Array.isArray(got) ? got : typeof got === 'string' ? [got] : enOf(got), right = t.full; if (t.type === 'boss位置') you.splice(0, 2, right[0]); if (t.type === 'boss外表' && !Array.isArray(got)) { const o = [got.color, got.item].filter(Boolean); you.splice(0, 9, 'find', 'the', got.size, got.type, 'with', ...(got.item === 'glasses' ? [] : [/^[aeiou]/.test(o[0]) ? 'an' : 'a']), ...o); } if (t.type === 'boss方向') you.splice(0, 1, right[0], got); if (!Array.isArray(got)) { const a = L(two(right, you)), b = L(two(you, right)); if (a) p.push(`這句說的是：${a}。`); if (b) p.push(`你點的是：${b}。`); if (!p.length) p.push('再聽一次，注意每個字。'); }
    else if (t.free) { const m = t.answer.filter(w => !got.includes(w)); p.push(`句子裡有：${L(m) || t.answer.join('、')}。`); } else {
      const extra = you.filter(w => !t.answer.includes(w)); if (extra.length) p.push(`這句話沒有用到「${extra.join('、')}」。`); const i = you.findIndex((w, j) => w !== t.answer[j]); if (i >= 0) p.push(`從第 ${i + 1} 格開始不對，這裡要放「${t.answer[i]}」。`);
      p.push(t.kind === 'ask' ? t.answer[0] === 'is' ? '問句的順序：Is → 主詞（the spy）→ 樣子（big、small、tall）。' : '問句的順序：問句字（Where、Who、What）→ is 或 does → 主詞 → 其他的字。' : right.includes('has') ? '規則：主詞 + has + a + 大小或顏色 + 東西。顏色放在東西前面。' : right.some(w => /ing$/.test(w)) ? '規則：主詞 + is + 動作（ing）。' : right.some(w => ['in', 'on', 'under', 'near', 'next to'].includes(w)) ? '規則：主詞 + is + 位置（in、on…）+ the + 地點。' : right.includes('is') ? '規則：主詞 + is + a + 長相 + 人。' : '規則：動作放前面。');
    }
    return { title: '看看哪裡錯了', you: Array.isArray(got) && !t.free ? cap(you.join(' ')) : you.length > 2 || t.type === 'boss方向' ? cap(you.join(' ')) : you.join(' + '), right: t.say, zh: t.zh || '', pts: p };
  }
  const summary = (st, skip) => allowed(skip).map(t => { const p = (st.t || {})[t.id]; return { id: t.id, zh: t.zh, k: t.k, use: t.use, form: t.form, state: state(p), n: p ? p.n : 0, ok: p ? p.ok : 0, lv: p ? p.lv : 2, rate: p && p.r ? Math.round(rate(p) * 100) : null }; });
  const api = { TOPICS, T, ACT, SUBJ, TIME, ADJ, TELL, WRONG, make, tense, forms, witness, testimony, fromBank, next, record, task, typedOk, why, whyBasic, sentence, state, summary, topic, likest, merge, allowed, fix, ZK, glue, cap }; g.EAQ = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
