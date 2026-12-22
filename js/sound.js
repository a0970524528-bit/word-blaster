// 音效（即時合成）與英文發音（瀏覽器語音）
(function (g) {
  let ac, voice = null, ok = null; const synth = g.speechSynthesis;
  const A = { get speech() { return ok !== false && !!synth; }, status: () => ok === true ? '正常' : ok === false ? '無法使用' : '尚未測試' };
  A.unlock = () => { try { ac = ac || new (g.AudioContext || g.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } };
  const tone = (f0, f1, d, type, v, at = 0) => { if (!ac || WBS.mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), k = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(k).connect(ac.destination); o.start(t); o.stop(t + d); };
  const noise = (d, v, fq) => { if (!ac || WBS.mute) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), k = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fq; k.gain.value = v; s.buffer = b; s.connect(f).connect(k).connect(ac.destination); s.start(); };
  A.shot = () => { tone(900, 160, .13, 'sawtooth', .1); noise(.07, .16, 5000); };
  A.boom = () => { noise(.32, .4, 1100); tone(180, 45, .28, 'square', .1); };
  A.bad = () => { tone(210, 110, .28, 'square', .09); };
  A.dry = () => tone(120, 90, .06, 'square', .06);
  A.good = () => { tone(660, 660, .09, 'triangle', .13); tone(990, 990, .14, 'triangle', .13, .08); };
  A.win = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'triangle', .15, i * .12));
  const pick = () => { if (!synth) return; const v = synth.getVoices().filter(x => /^en/i.test(x.lang)); const us = v.filter(x => /^en[-_]US/i.test(x.lang)); voice = us.find(x => /Samantha|Google|Aria|Jenny|Ava/i.test(x.name)) || us[0] || v[0] || null; };
  if (synth) { pick(); try { synth.addEventListener('voiceschanged', pick); } catch (e) { } let n = 0; const iv = setInterval(() => { pick(); if (voice || ++n > 12) clearInterval(iv); }, 250); }
  // 播放一個字；兩次都沒有開始，就判定語音無法使用
  A.say = (text, cb) => {
    if (!synth || ok === false) { cb && cb(false); return; }
    let done = false; const fin = r => { if (!done) { done = true; cb && cb(r); } };
    const go = left => { let started = false; const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.lang = voice ? voice.lang.replace('_', '-') : 'en-US'; u.rate = WBS.settingsNow().rate; u.onstart = () => { started = true; fin(true); }; u.onerror = e => { if (e.error === 'interrupted' || e.error === 'canceled') { started = true; } }; A.u = u; try { synth.cancel(); synth.speak(u); } catch (e) { } setTimeout(() => { if (started || done) return; if (left) go(left - 1); else fin(false); }, 1500); };
    go(1);
  };
  A.setOk = v => { ok = v; };
  A.hush = () => { try { synth && synth.cancel(); } catch (e) { } };
  g.WBA = A;
})(window);
