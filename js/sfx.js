// เสียงและเพลง: เสียงอัดจริงและเสียงสกิลที่ผสมไว้แล้วใน art/sfx/bank.bin (ผสมด้วย tools/sfx-mix.js) และเพลงใน art/music
// ทางเดินเสียง: เสียงรวม <- [เพลง, เอฟเฟกต์, เสียงปุ่ม, สัญญาณเตือน] แต่ละช่องปรับระดับได้จากหน้าตั้งค่า
(function () {
  const FV = window.FV, S = FV.Sfx = { on: true }, BUS = ['sfx', 'ui', 'alert'], lin = v => v * v;   // แถบเลื่อนยกกำลังสอง ให้ครึ่งแถบฟังเหมือนดังครึ่งเดียวจริง
  S.DEF = { all: .8, music: .6, sfx: .8, ui: .6, alert: .75 }; S.vol = { ...S.DEF }; S.duck = true; S.bg = false;
  let ac, lim, main, meter, wet, duckG, dry = {}, woke = false, B = null, bank = null; const vol = k => lin(S.vol[k]), now = () => ac.currentTime;

  // ---------- คลังเสียง: ถอด IMA ADPCM เป็นคลื่นเสียงทีละก้อนตอนใช้ครั้งแรก
  const ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IX = [-1, -1, -1, -1, 2, 4, 6, 8];
  const open = a => { const n = new DataView(a).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 8, n))); B = { r: H.r, c: H.c, d: new Uint8Array(a, 8 + n), b: {} } };
  const need = () => bank || (bank = (FV.WEB ? fetch('art/sfx/bank.bin?v=3').then(r => { if (!r.ok) throw new Error('bank ' + r.status); return r.arrayBuffer() }) : FV.loadJs('art/sfx/bank.js').then(() => Uint8Array.from(atob(FV.SFXBANK), c => c.charCodeAt(0)).buffer)).then(open).catch(e => { console.error(e); setTimeout(() => { bank = null }, 8000) })); S.load = need;
  const buf = (k, i) => { const id = k + i; if (B.b[id]) return B.b[id]; const [o, n] = B.c[k][i], b = ac.createBuffer(1, n, B.r), x = b.getChannelData(0); let p = 0, q = 0; for (let j = 0; j < n; j++) { const c = B.d[o + (j >> 1)] >> (j & 1 ? 4 : 0) & 15, s = ST[q]; let v = s >> 3; if (c & 4) v += s; if (c & 2) v += s >> 1; if (c & 1) v += s >> 2; p = Math.max(-32768, Math.min(32767, c & 8 ? p - v : p + v)); q = Math.max(0, Math.min(88, q + IX[c & 7])); x[j] = p / 32768 } return B.b[id] = b };

  // ---------- โต๊ะผสมเสียง สร้างหลังผู้เล่นแตะจอครั้งแรก เพราะเบราว์เซอร์ไม่ให้เสียงดังก่อนหน้านั้น
  const room = () => { const d = 1.5, n = ac.sampleRate * d | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (.75 - .6 * t) * ((Math.random() * 2 - 1) - l); x[i] = l * Math.pow(1 - t, 3.2) * (i < ac.sampleRate * .012 ? 0 : 1) } for (const [t, g] of [[.019, .8], [.031, .55], [.047, .4]]) x[(t + c * .004) * ac.sampleRate | 0] += g } return b };
  const make = () => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = S.ac = new A({ latencyHint: 'interactive' }); const G = v => { const g = ac.createGain(); g.gain.value = v; return g };
    main = G(0); lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .16; meter = ac.createAnalyser(); meter.fftSize = 1024; main.connect(lim); const out = G(.84); lim.connect(out); out.connect(meter); out.connect(ac.destination);
    for (const k of [...BUS, 'music']) { dry[k] = G(vol(k)); dry[k].connect(main) } duckG = G(1); duckG.connect(dry.music); const cv = ac.createConvolver(); cv.buffer = room(); wet = G(1); wet.connect(cv); const back = G(.5); cv.connect(back); back.connect(dry.sfx); S.set(); return true;
  };
  // แปลงเสียงที่เหลือไว้ล่วงหน้าทีละก้อน ตอนสู้จะได้ไม่สะดุด
  let todo = null; const ahead = () => { if (!B) return; todo = todo || Object.keys(B.c).flatMap(k => B.c[k].map((_, i) => [k, i])); const q = todo.pop(); if (q) buf(...q) };
  const silent = () => !S.on || !S.vol.all;
  // ใช้ค่าจากหน้าตั้งค่า ไล่ระดับสั้น ๆ กันเสียงแตก
  S.set = () => { if (!ac) return; const t = now(); main.gain.setTargetAtTime(S.on ? vol('all') : 0, t, .02); for (const k in dry) dry[k].gain.setTargetAtTime(vol(k), t, .02); if (!S.duck && duckT > t) { duckT = 0; duckG.gain.cancelScheduledValues(t); duckG.gain.setTargetAtTime(1, t, .05) } };
  S.level = () => { if (!ac || ac.state !== 'running') return 0; const x = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(x); let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p };
  const wake = () => { woke = true; need(); if (!ac && !make()) return; if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => { }); Mu.wake() }; for (const k of ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click']) addEventListener(k, wake, true);

  // ---------- เล่นเสียง: สลับเทคไม่ให้ซ้ำติดกัน เพี้ยนระดับเสียงเล็กน้อย และจำกัดจำนวนที่ดังพร้อมกัน
  // ตัวเลือก: v ดังแค่ไหน, b ช่อง, p ความเร็ว, x ซ้ายขวา -1..1, w ส่งเข้าเสียงก้อง, max ดังพร้อมกันกี่เสียง, gap ห่างกันอย่างน้อยกี่วินาที, duck เบาเพลงกี่วินาที, big ได้สิทธิ์ก่อน
  const last = {}, live = {}, at = {}, heat = {}; let all = 0, duckT = 0;
  const play = S.play = (k, o = {}) => {
    if (!woke || silent() || !ac || !B || !B.c[k] || ac.state !== 'running') return; const t = now(), b = o.b || 'sfx'; if (!S.vol[b] || t - (at[k] || -9) < (o.gap === undefined ? .03 : o.gap) || (live[k] || 0) >= (o.max || 4) || all >= (o.big ? 40 : 26)) return; at[k] = t;
    const n = B.c[k].length; let i = Math.random() * n | 0; if (n > 1 && i === last[k]) i = (i + 1) % n; last[k] = i; const h = heat[k] = Math.max(0, (heat[k] || 0) - (t - (heat[k + '@'] || 0)) * 5) + 1; heat[k + '@'] = t;   // ยิ่งรัวยิ่งเบา สนามเต็มแล้วไม่กลบกัน
    const s = ac.createBufferSource(), g = ac.createGain(), v = (o.v || 1) * Math.pow(10, (Math.random() * 3 - 1.5) / 20) / Math.sqrt(1 + (o.big ? 0 : (h - 1) * .16)); s.buffer = buf(k, i); s.playbackRate.value = (o.p || 1) * Math.pow(2, (Math.random() * 2 - 1) * (b === 'sfx' ? 1 : .35) / 12); g.gain.value = v; s.connect(g); let e = g; if (o.x && ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.max(-.7, Math.min(.7, o.x)); g.connect(e) } e.connect(dry[b]); let w = null; if (o.w) { w = ac.createGain(); w.gain.value = o.w; e.connect(w); w.connect(wet) }
    live[k] = (live[k] || 0) + 1; all++; s.onended = () => { live[k]--; all--; g.disconnect(); if (e !== g) e.disconnect(); if (w) w.disconnect() }; s.start(t + (o.at || 0)); if (o.duck && S.duck) { const d = duckG.gain; duckT = Math.max(duckT, t + o.duck); d.cancelScheduledValues(t); d.setTargetAtTime(.38, t, .04); d.setTargetAtTime(1, duckT, .45) }
  };
  const MAT = { crate: 'wood', dummy: 'wood', wall: 'stone', house: 'stone', high: 'stone', bag: 'soft', tyre: 'soft' }, mat = k => MAT[k] || 'metal';
  const ui = { b: 'ui', max: 3 }, al = { b: 'alert', max: 2 }, far = .22;
  Object.assign(S, {
    tick: () => play('tick', { ...ui, v: .6, gap: .045 }), ui: k => play(k ? 'ui1' : 'ui0', ui), buy: () => play('buy', ui), bad: () => play('bad', ui), flip: () => play('flip', ui), holo: () => play('holo', ui), go: () => play('go', { ...ui, v: .9 }),
    warn: () => play('warn', { ...al, gap: .25 }), beep: () => play('beep', al),
    place: () => play('place', { w: .1 }), merge: () => play('merge', { w: .2, max: 2 }), lock: () => play('lock', { w: .12 }), fix: () => play('fix', { w: .12 }), drop: () => play('drop', { w: .15, max: 2 }), boost: () => play('boost', { w: .1, max: 2, gap: .08 }),
    hit: big => play(big ? 'hit1' : 'hit0', { w: far, big: 1, duck: big && .5 }), block: () => play('block', { w: .28, big: 1 }), down: () => play('down', { w: .16, gap: .08 }), whoosh: () => play('whoosh', { w: .06, max: 2, gap: .06 }), trig: () => play('trig', { w: .3, big: 1, duck: .9 }), guard: () => play('guard', { w: .3, big: 1, duck: .6 }), ride: () => play('ride', { w: .26, big: 1, max: 2, duck: 1.6 }),
    // ของบนแมปดังตามวัสดุ: knock โดนตี, smash พัง (เบาลงถ้าแค่แตกครึ่งเดียว), build วางลง
    knock: (x, k) => play('k' + mat(k), { x, w: .1, max: 4, gap: .05 }), smash: (x, k, part) => k === 'house' && !part ? play('bhouse', { x, w: .24, max: 2, big: 1, duck: .6 }) : play('b' + mat(k), { x, v: part ? .7 : 1, w: .2, max: 3, gap: .08 }), build: k => play(k === 'pool' ? 'pwater' : 'p' + mat(k), { w: .14 }),
    // พื้นพิเศษ: รางไฟหรือท่อไอน้ำเตือนแล้วปล่อย, น้ำท่วม, กระโดดขึ้นแท่นสูง และเสียงเท้าบนพื้นหรือในน้ำ
    pulse: (on, arc) => play(on ? arc ? 'zap' : 'steam' : arc ? 'hum' : 'hiss', { w: .2, max: 2, big: 1 }), steam: x => play('steam', { x, w: .22, max: 2 }), flood: x => play('flood', { x, w: .2, max: 2 }), climb: x => play('climb', { x, w: .1, max: 2, gap: .12 }), step: (x, wet) => play(wet ? 'wade' : 'step', { x, w: .06, max: 3, gap: wet ? .2 : .17 }),
    boom: x => play('boom', { w: .26, big: 1, max: 3, gap: .07, x, duck: .8 }), zap: x => play('zap', { w: .16, max: 2, x }), train: () => play('train', { w: .25, max: 1 }),
    win: () => play('win', { w: .26, big: 1, max: 1, duck: 2.6 }), lose: () => play('lose', { w: .3, big: 1, max: 1, duck: 2.6 }),
    // เสียงการต่อสู้ตามธาตุ (team = CI ไฟ, TI น้ำ, GR ใบไม้, EC คริสตัล) x คือตำแหน่งซ้ายขวาบนจอ
    tap: (x, team) => { play('tap', { x, w: .08, max: 6, gap: .045 }); if (team) play(team, { x, v: .62, w: .12, max: 2, gap: .16 }) }, cut: (x, heavy) => play('cut', { x, v: heavy ? 1.15 : .85, p: heavy ? .86 : 1, w: .06, gap: .05 }), cast: (x, team, v = 1) => play(team, { x, v, p: v > .7 ? .82 : 1.06, w: .2, max: 3, gap: .06 }), gun: x => play('gun', { x, w: .2, max: 3, gap: .06 }),
    // สกิลของแต่ละอาชีพ (T โล่, F ฟันสามจังหวะ, R ยิง, S รักษา) ในธาตุของทีม, charge ชาร์จก่อนยิง, slam ตอนกระสุนสกิลถึงเป้า
    skill: (x, role, team) => play(role + '_' + team, { x, w: role === 'S' ? .26 : .2, max: 2, gap: .09, big: 1, duck: role !== 'S' && .35 }), charge: x => play('charge', { x, w: .12, max: 2, gap: .09 }), slam: (x, team) => play('H_' + team, { x, w: .24, max: 2, gap: .07, big: 1 }),
  });

  // ---------- เพลง: เลือกตามจอที่เล่นอยู่ ไหลเข้าหากันตอนเปลี่ยนฉาก เพลงที่ถูกพักไว้จะเล่นต่อจากเดิม
  // ใช้เครื่องเล่น 3 ตัวเดิมตลอด ปลุกไว้ตั้งแต่ผู้เล่นแตะจอ เพราะ Safari อนุญาตให้มีเสียงเป็นรายตัว
  // ไฟล์ปรับความดังให้เท่ากันมาแล้ว ท้ายไฟล์มีต้นเพลงซ้ำอีกนิดไว้คร่อมรอยต่อ [ไฟล์, ชื่อ, คนแต่ง, วนกลับที่วินาทีไหน]
  const SONG = { menu: ['funk', 'Funky Disco Beats', 'Fupi', 133.091], story: ['snow', 'November Snow', 'cynicmusic', 165], prep: ['flame', 'Liquid Flame', 'Of Far Different Nature', 168.96], battle: ['trance', 'Trance Battle', 'MintoDog', 164.571], boss: ['boss', 'Trance Boss Battle', 'MintoDog', 102.4], win: ['party', 'Funky House', 'Of Far Different Nature', 52.5] };
  const Mu = FV.Music = { SONG, now: null, won: null }, D = [], cur = {}, pos = {}; let lastT = 0, hush = null;
  const quiet = () => { if (hush) return hush; const b = new Uint8Array(844).fill(128), v = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i) }; w(0, 'RIFF'); v.setUint32(4, 836, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, 800, true); return hush = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...b)) };
  const muted = () => silent() || !S.vol.music || document.hidden && !S.bg, left = d => SONG[d.k][3] - d.a.currentTime;
  const level = d => { const v = d.k ? Math.sin(d.lv * Math.PI / 2) : 0; if (d.g) d.g.gain.setTargetAtTime(v, now(), .03); else d.a.volume = Math.min(1, silent() ? 0 : v * vol('all') * vol('music') * duckG.gain.value) };
  const cancel = d => { clearTimeout(d.t); d.t = 0; const n = d.n; d.n = null; if (n) drop(n) };
  const drop = d => { cancel(d); if (cur[d.k] === d) { pos[d.k] = d.a.currentTime; delete cur[d.k] } d.a.pause(); d.k = null; d.lv = 0; d.tail = 0; level(d) };
  const put = (d, k, at) => { d.k = k; d.err = 0; d.wait = 0; d.lv = 0; d.a.src = `art/music/${SONG[k][0]}.mp3`; if (at > 1) d.a.addEventListener('loadedmetadata', () => { if (d.k === k && at < SONG[k][3] - 3) d.a.currentTime = at }, { once: true }); return d };
  // หาเครื่องที่ว่าง ถ้าไม่ว่างเลยเอาเครื่องที่เบาที่สุดซึ่งไม่ได้เล่นเพลงของฉากนี้อยู่
  const take = (k, keep) => { const d = D.find(q => !q.k) || D.filter(q => q !== keep && cur[Mu.now] !== q).sort((a, b) => a.lv - b.lv)[0]; for (const q of D) if (q.n === d) cancel(q); if (d.k) drop(d); return d };
  const start = d => { if (!d.a.paused || d.wait || d.no) return; const w = d.wait = {}; d.a.play().then(() => { d.ok = true }, e => { if (e && e.name === 'NotAllowedError') d.no = true }).then(() => { if (d.wait === w) d.wait = 0 }) };
  // เรียกตอนผู้เล่นแตะหรือกดปุ่ม: เล่นความเงียบสั้น ๆ ในเครื่องที่ยังไม่เคยได้รับอนุญาต
  Mu.wake = () => {
    if (!D.length) for (let i = 0; i < 3; i++) { const a = new Audio(), d = { a, k: null, lv: 0, g: null, t: 0, n: null, ok: false, no: false, err: 0, wait: 0, tail: 0 }; a.preload = 'auto'; if (FV.WEB) { d.g = ac.createGain(); d.g.gain.value = 0; ac.createMediaElementSource(a).connect(d.g); d.g.connect(duckG) } else a.volume = 0; a.onerror = () => { if (d.k) { d.err = performance.now(); d.wait = 0 } }; D.push(d) }
    for (const d of D) d.no = false; Mu.tick(); for (const d of D) if (!d.ok && !d.k) { d.a.src = quiet(); d.a.play().then(() => { d.ok = true }, () => { }) }
  };
  const scene = () => { const M = FV.M; if (!M || M.dead) return Mu.won && Mu.won.isConnected ? 'win' : FV.Story && FV.Story.live && FV.Story.live() ? 'story' : 'menu'; if (M.mode === 'battle') return FV.st && [...FV.st.actors.values()].some(a => a.tall) ? 'boss' : 'battle'; if (M.mode === 'prep' || !M.mode) return 'prep'; return ['prep', 'battle', 'boss'].includes(Mu.now) ? Mu.now : 'prep' };
  // ต่อปลายเพลงกับต้นเพลงด้วยเครื่องเล่นสองตัว ตัวใหม่เริ่มตรงจังหวะที่เพลงครบวง ตัวเก่าเล่นท้ายไฟล์ที่เผื่อไว้คร่อมให้
  const loop = d => { const r = left(d); if (!(r < 1.5) || d.t || d.a.paused) return; const k = d.k, n = d.n = put(take(k, d), k, 0); d.t = setTimeout(() => { d.t = 0; d.n = null; if (cur[k] !== d || Mu.now !== k || muted() || d.a.paused || left(d) > .5 || n.err) return drop(n); n.lv = d.lv; level(n); start(n); cur[k] = n; d.tail = performance.now() + 500 }, Math.max(0, r - .005) * 1000) };
  Mu.tick = () => {
    if (!woke || !ac || !D.length) return; const t = performance.now(), dt = Math.min(.3, (t - lastT) / 1000); lastT = t; ahead(); const mute = muted(), k = Mu.now = scene();
    if (!mute) { const d = cur[k]; if (!d) cur[k] = put(take(k), k, pos[k] || 0); else if (d.err && t - d.err > 9000) put(d, k, 0) }
    for (const d of D) {
      if (!d.k || D.some(q => q.n === d)) continue; if (d.tail) { if (t > d.tail) { d.tail = 0; drop(d) } continue }
      const on = cur[d.k] === d && d.k === k && !mute, to = on ? FV.M && FV.M.paused ? .55 : 1 : 0; if (on && !d.err) start(d); if (!on) cancel(d);
      if (d.lv !== to || !d.g) { d.lv = d.lv < to ? Math.min(to, d.lv + dt / (k === 'battle' || k === 'boss' ? .7 : 1.6)) : Math.max(to, d.lv - dt / (mute ? .25 : 1.1)); level(d) }
      if (!d.lv && !on && !d.a.paused) { d.a.pause(); if (d.k !== k && ['menu', 'story', 'win'].includes(d.k)) try { d.a.currentTime = 0 } catch (e) { } } if (on) loop(d);
    }
  };
  setInterval(Mu.tick, 100); document.addEventListener('visibilitychange', () => { if (!document.hidden && woke && ac && ac.state !== 'running') ac.resume().catch(() => { }); Mu.tick() });
})();
