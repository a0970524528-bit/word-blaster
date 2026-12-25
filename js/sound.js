// 音效（即時合成）與英文發音（瀏覽器語音）
(function (g) {
  let ac, voice = null, ok = null, miss = false; const dead = new Set(); const synth = g.speechSynthesis;
  const A = { get speech() { return ok !== false && !miss && !!synth; }, status: () => ok === false || miss ? '無法使用' : ok === true ? '正常' : '尚未測試' };
  A.unlock = () => { try { ac = ac || new (g.AudioContext || g.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { } };
  const tone = (f0, f1, d, type, v, at = 0) => { if (!ac || EAS.mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(k).connect(ac.destination); o.start(t); o.stop(t + d); };
  const noise = (d, v, fq) => { if (!ac || EAS.mute) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), k = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fq; k.gain.value = v; s.buffer = b; s.connect(f).connect(k).connect(ac.destination); s.start(); };
  A.shot = () => { tone(300, 900, .16, 'sine', .16); };
  A.boom = () => { tone(700, 180, .2, 'triangle', .14); noise(.12, .12, 3000); };
  A.bad = () => { tone(210, 110, .28, 'square', .09); };
  A.alarm = () => { for (const i of [0, .22, .44]) tone(880, 620, .18, 'square', .1, i); };
  A.dry = () => tone(120, 90, .06, 'square', .06);
  A.good = () => { tone(660, 660, .09, 'triangle', .13); tone(990, 990, .14, 'triangle', .13, .08); };
  A.win = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .15, i * .12));
  A.tap = () => tone(520, 760, .05, 'triangle', .05); A.pop = () => { tone(420, 1150, .09, 'sine', .12); }; A.whoosh = () => noise(.32, .1, 1400); A.star = i => { tone(784 * (1 + i * .25), 784 * (1 + i * .25), .25, 'triangle', .14); tone(1568 * (1 + i * .25), 1568 * (1 + i * .25), .3, 'sine', .06, .04); };
  A.combo = n => { const f = 523 * Math.pow(2, Math.min(12, (n - 3) * 2) / 12); tone(f, f, .1, 'triangle', .13); tone(f * 1.5, f * 1.5, .16, 'triangle', .13, .09); };

  // ---------- 背景音樂：即時合成的原創短曲。講英文和答題時自動變小聲 ----------
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), SONG = {
    lobby: { bpm: 92, vol: .055, ch: [[45, 60, 64, 69], [41, 60, 65, 69], [48, 60, 64, 67], [43, 59, 62, 67]], bass: 'x...x.x.', arp: [1, 2, 3, 2, 1, 3, 2, 3], hat: '..x...x.', wave: 'triangle' },
    play: { bpm: 108, vol: .045, ch: [[38, 62, 65, 69], [38, 62, 67, 70], [43, 62, 65, 70], [45, 61, 64, 69]], bass: 'x..x..x.', arp: [1, 0, 2, 0, 3, 0, 2, 1], hat: 'x.xxx.x.', wave: 'triangle' },
    boss: { bpm: 134, vol: .05, ch: [[36, 60, 63, 67], [36, 60, 63, 68], [41, 60, 65, 68], [43, 59, 62, 65]], bass: 'xxxxxxxx', arp: [3, 1, 2, 1, 3, 2, 1, 2], hat: 'x.x.x.xx', wave: 'square' }
  };
  let song = null, step = 0, at = 0, bus = null, duck = 0, soft = 1;
  const beat = (f, d, v, type, t) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.value = f; k.gain.setValueAtTime(.0001, t); k.gain.linearRampToValueAtTime(v, t + .015); k.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(k).connect(bus); o.start(t); o.stop(t + d + .02); };
  A.music = n => { if (song !== n) { song = n; step = 0; at = 0; } }; A.soft = on => { soft = on ? .45 : 1; };
  setInterval(() => {
    const s = SONG[song], on = s && ac && ac.state === 'running' && !EAS.mute && EAS.music && !document.hidden; if (!on) { at = 0; return; } if (!bus) { bus = ac.createGain(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; bus.connect(f).connect(ac.destination); }
    const now = ac.currentTime; bus.gain.setTargetAtTime(Date.now() < duck ? .15 : soft, now, .12); if (at < now) at = now + .05; const len = 30 / s.bpm;
    while (at < now + .45) { const i = step % 8, c = s.ch[Math.floor(step / 16) % 4]; if (s.bass[i] === 'x') beat(hz(c[0]), len * 1.5, s.vol * 1.5, 'triangle', at); const a = s.arp[(i + (step >> 5) * 3) % 8]; if (a) beat(hz(c[a] + (step % 32 > 23 ? 12 : 0)), len * 1.8, s.vol * (s.wave === 'square' ? .35 : .8), s.wave, at); if (s.hat[i] === 'x') beat(6200, .03, s.vol * .22, 'square', at); at += len; step++; }
  }, 150);
  document.addEventListener('visibilitychange', () => { try { ac && (document.hidden ? ac.suspend() : ac.resume()); } catch (e) { } });
  const pick = () => { if (!synth) return; const v = synth.getVoices().filter(x => /^en/i.test(x.lang) && !dead.has(x.voiceURI) && (x.localService !== false || navigator.onLine !== false)); const us = v.filter(x => /^en[-_]US/i.test(x.lang)); voice = us.find(x => /Samantha|Google|Aria|Jenny|Ava/i.test(x.name)) || us[0] || v[0] || null; };
  if (synth) { pick(); try { synth.addEventListener('voiceschanged', pick); } catch (e) { } let n = 0; const iv = setInterval(() => { pick(); if (voice || ++n > 12) clearInterval(iv); }, 250); }
  // 播放一句；失敗就換一個聲音再試，還是不行就回報 false，讓畫面改用文字
  A.say = (text, cb) => {
    if (!synth || ok === false) { cb && cb(false); return; }
    duck = Date.now() + 700 + text.length * 85; let done = false; const fin = r => { if (!done) { done = true; cb && cb(r); } };
    pick(); const go = left => { let started = false, bad = false; const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice ? voice.lang.replace('_', '-') : 'en-US'; u.rate = EAS.settingsNow().rate; const again = () => { if (left) go(left - 1); else { miss = true; fin(false); } }; u.onstart = () => { started = true; miss = false; fin(true); }; u.onerror = e => { if (e.error === 'interrupted' || e.error === 'canceled') started = true; else if (A.u === u && !bad) { bad = true; if (voice) dead.add(voice.voiceURI); pick(); again(); } }; A.u = u; try { synth.cancel(); synth.speak(u); } catch (e) { } setTimeout(() => { if (started || done || bad || A.u !== u) return; again(); }, 1500); };
    go(1);
  };
  addEventListener('online', () => { dead.clear(); pick(); }); addEventListener('offline', pick); addEventListener('pointerdown', () => A.unlock(), true); // 平板切回來時，聲音要重新打開
  A.setOk = v => { ok = v; };
  A.hush = () => { try { synth && synth.cancel(); } catch (e) { } };
  g.WBA = A;
})(window);
