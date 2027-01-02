// ผสมเสียงทั้งเกมจากเสียงอัดจริง (CC0) กับเสียงที่สร้างใน ElevenLabs (ชุด el คือสกิล ชุด sx คือปุ่ม การต่อสู้ และของบนแมป) เป็น art/sfx/bank.bin รายชื่อใน CREDITS.txt
// ไฟล์ดิบชุด el และ sx ห้ามใส่ใน repo หรือแจกแยก สัญญาให้ใช้ได้เฉพาะแบบที่ผสมอยู่ในเกม
// เปิดหน้าเปล่าในโฟลเดอร์ที่มี raw/<ชุด>/... แล้วเรียก await SFXMIX(ไฟล์ทั้งหมด) จะได้ไฟล์เป็น base64
// รูปแบบไฟล์: 'FVSB' + ความยาวหัว (uint32) + หัว JSON + เสียง IMA ADPCM 4 บิต โมโน 32 kHz
window.SFXMIX = async LIST => {
  const SR = 32000, find = k => { const [a, b] = k.split('/'), re = new RegExp('(^|[_/])' + b.replace(/\./g, '\\.') + '\\.(ogg|wav|mp3)$'), f = LIST.find(f => f.startsWith(a + '/') && re.test(f)); if (!f) throw new Error('missing ' + k); return f };
  const D = {}, dec = new OfflineAudioContext(1, 64, 44100), load = async k => D[k] || (D[k] = await dec.decodeAudioData(await (await fetch('raw/' + find(k).split('/').map(encodeURIComponent).join('/'))).arrayBuffer()));
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // ชั้นเสียง [ไฟล์, เริ่ม, ความดัง, ความเร็ว, {lp hp ตัดย่าน, cut ความยาว, from ตัดหัว, fi เฟดเข้า, tr ตัดหัวจนถึงส่วนดังกี่เท่าของยอด}]
  const L = (f, at = 0, g = 1, r = 1, o = {}) => ({ f, at, g, r, ...o }), sub = (f0, f1, d, g, at = 0) => ({ sub: [f0, f1, d], at, g }), arc = (d, g, at = 0) => ({ arc: d, at, g }), T = (...a) => a;
  // เสียงสกิล: ชั้นหลักจาก ElevenLabs สองเทค บวกเสียงธาตุอัดจริงให้ฟังออกว่าเป็นไฟ น้ำ ใบไม้ หรือคริสตัล
  const EL = { CI: [(t, g) => L('rpg/spell_fire_07', t, g, 1.05, { from: .08, hp: 250 }), (t, g) => L('rpg/spell_fire_06', t, g * 1.2, 1, { hp: 250 })], TI: [(t, g) => L('water/splash_03', t, g), (t, g) => L('water/splash_14', t, g)], GR: [(t, g) => L('a/paper_04', t, g, 1.2, { from: .08, cut: .34 }), (t, g) => L('a/paper_02', t, g, 1.25, { from: .18, cut: .3 })], EC: [(t, g) => L('rpg/item_gem_04', t, g * .7, .8, { from: .15 }), (t, g) => L('brk/glass_hit_01', t, g * .6, .8)] };
  const skill = (r, lvl, len, f) => Object.fromEntries(Object.entries({ T: { CI: [1, 2], TI: [0, 2], GR: [0, 1], EC: [0, 2] }, F: { CI: [0, 1], TI: [0, 1], GR: [1, 2], EC: [1, 2] }, R: { CI: [0, 1], TI: [0, 1], GR: [1, 2], EC: [1, 2] }, S: { CI: [2, 0], TI: [0, 2], GR: [1, 2], EC: [1, 2] }, H: { CI: [1, 2], TI: [0, 2], GR: [0, 1], EC: [1, 2] } }[r]).map(([e, p]) => [r + '_' + e, [lvl, len, ...p.map((n, i) => f(`el/${r}_${e}_${n}`, EL[e][i], `el/${r}_${e}_${p[1 - i]}`, i, e))]]));
  // เสียงชุด sx: X ใช้ทุกเทคที่เลือก บวกชั้นเสริม UI ตัดหัวถึงจังหวะดัง ให้ปุ่มตอบทันทีที่กด
  const X = (k, ns, ...add) => ns.map((n, i) => T(L(`sx/${k}_${n}`, 0, 1), ...add.map(f => f(i)))), UI = (k, ns, ...add) => ns.map((n, i) => T(L(`sx/${k}_${n}`, 0, 1, 1, { tr: .3 }), ...add.map(f => f(i))));
  // ชื่อ: [ความดังเทียบกัน, ความยาวสูงสุด, [ชั้นของเทคที่ 1], [เทคที่ 2] ...]
  const MIX = {
    tick: [.4, .12, ...UI('tick', [0, 2, 3])],
    ui0: [.62, .24, ...UI('ui0', [0, 3, 1])],
    ui1: [.72, .28, ...UI('ui1', [0, 1, 3], i => L('b/wood_04', .004, .25, [1, 1.06, .95][i]))],
    buy: [.72, .6, ...UI('buy', [2, 0, 1], i => L('rpg/item_coins_0' + (i + 1), .01, .45))],
    bad: [.68, .36, ...UI('bad', [0, 2], () => L('mw/wood_hit_09', .09, .5, .82, { lp: 1200 }))],
    flip: [.62, .3, ...UI('flip', [3, 1, 0])],
    holo: [.55, .4, ...UI('holo', [0, 2, 1])],
    beep: [.6, .3, ...UI('beep', [1, 0])],
    warn: [.85, 1.1, ...X('warn', [0, 2], () => sub(90, 60, .3, .3))],
    go: [.85, .8, ...X('go', [1, 0], i => L('swish/swish-7', 0, .4, .5))],
    lock: [.72, .5, ...X('lock', [1, 0])],
    place: [.8, .36, ...X('place', [0, 1, 2, 3])],
    merge: [.85, 1.3, T(L('sx/merge_0', 0, 1), L('rpg/item_gem_04', .24, .3), L('a/gong_01', .26, .2, 3)), T(L('sx/merge_1', 0, 1), L('rpg/item_gem_04', .36, .3, .9), L('a/gong_01', .38, .2, 3))],
    hit0: [.85, .45, ...X('hit0', [0, 1, 2])],
    hit1: [1.25, 1.3, ...X('hit1', [1, 2], i => L('brk/rock_falling_03', .14, .25, .9), () => sub(95, 32, .5, .8))],
    block: [.95, .7, ...X('block', [0, 1, 2], i => L('brk/metal_hit_05', 0, .25, .9))],
    down: [.8, .8, ...X('down', [0, 1, 2])],
    whoosh: [.7, .5, ...X('whoosh', [1, 2, 3], i => L('b/air_03', .03, .2, .7, { hp: 700 }))],
    trig: [1, 1.7, T(L('el/trig_0', 0, 1), L('a/gong_01', .1, .2, 1.5), L('bang/bang_03', .08, .3, .7), sub(80, 45, .5, .4, .08)), T(L('el/trig_2', 0, 1), L('brk/glass_falling_02', .14, .12, .9), L('bang/bang_03', .08, .3, .75), sub(80, 45, .5, .4, .08))],
    guard: [1.05, 1.2, T(L('el/guard_0', 0, 1), L('a/metal_08', 0, .3, .85), sub(75, 42, .45, .5)), T(L('el/guard_1', 0, 1), L('clash/sword_clash.10', .01, .22, .6), sub(75, 42, .45, .5))],
    ride: [1.15, 2.4, T(L('b/air_02', 0, .3, .55, { fi: .3 }), L('el/charge_1', .12, .5, .7), L('el/ride_0', .4, 1.1), L('bang/cannon_02', .55, .6, .75), L('a/gong_01', .57, .25, 1.12), L('brk/rock_falling_03', .7, .25, .8), sub(85, 30, .9, .8, .55)), T(L('b/air_02', 0, .3, .5, { fi: .3 }), L('el/charge_2', .18, .5, .7), L('el/ride_2', .5, 1.1), L('bang/cannon_01', .55, .6, .75), L('a/gong_01', .57, .25, 1.12), sub(85, 30, .9, .8, .55))],
    // สกิล 4 อาชีพ x 4 ธาตุ: T โล่กระแทก, F ฟันสามจังหวะ, R ปืนใหญ่, S รักษา ส่วน H คือจุดที่กระสุนสกิลของ R โดน
    charge: [.5, .6, T(L('el/charge_1', 0, 1)), T(L('el/charge_2', 0, 1))],
    ...skill('T', .9, 1.25, (a, el, b, i) => T(L(a, 0, 1), L(i ? 'brk/metal_hit_04' : 'brk/metal_hit_05', 0, .28, .85), el(.03, .2), sub(85, 40, .4, .35))),
    ...skill('F', .85, 1, (a, el, b) => T(L(a, 0, .8, 1.04), L(b, .08, .8, 1.12), L(a, .16, 1, .9), el(.06, .22), el(.2, .28))),
    ...skill('R', .92, 1.15, (a, el) => T(L(a, 0, 1), el(.03, .22), sub(95, 36, .4, .35))),
    ...skill('S', .62, 1.35, (a, el, b, i, e) => T(L(a, 0, e === 'CI' ? .7 : 1, 1, e === 'CI' ? { hp: 220 } : {}), L('rpg/spell_02', .04, .22, .8), L('a/gong_01', .08, .16, 2.52), L('a/gong_01', .17, .16, 3))),
    ...skill('H', .85, .85, (a, el, b, i) => T(L(a, 0, 1), el(0, .38), L(i ? 'brk/hit_07' : 'brk/hit_02', 0, .3, .85), sub(90, 34, .4, .4))),
    boost: [.55, .6, ...X('boost', [1, 2])],
    tap: [.6, .26, ...X('tap', [0, 1, 3]), T(L('sx/tap_2', 0, 1), L('brk/hit_08', 0, .5)), T(L('a/hit_04', 0, 1, 1.15)), T(L('b/hit_01', 0, 1, 1.15))],
    drop: [.8, .95, ...['0', '2'].map(n => T(L('swish/swish-3', .05, .45, .24), L('sx/drop_' + n, .42, 1), L('rpg/item_coins_03', .5, .28, 1.1)))],
    boom: [1.35, 2.5, ...X('boom', [0, 1, 2], i => L(i ? 'bang/cannon_01' : 'bang/cannon_02', 0, .5, .8), () => L('brk/falling_04', .3, .25, .85), () => sub(105, 27, 1.1, 1))],
    zap: [.9, .6, ...X('zap', [0, 1, 2], i => arc([.42, .34, .48][i], .7))],
    lose: [1, 2.6, ...X('lose', [2, 1], () => L('a/gong_02', 0, .45, .55), () => sub(70, 32, 1.3, .5))],
    win: [1, 3, ...X('win', [0, 1], () => L('a/gong_01', .13, .25, 1.89), () => L('a/gong_01', .26, .25, 2.25), () => L('a/gong_01', .42, .4, 3), () => L('bang/fw_03', .5, .5, .9), () => L('bang/fw_04', .9, .45, .9))],
    train: [.9, 2.9, T(L('sx/train_1', 0, 1, 1, { fi: .5 }), L('loop/rolling', .1, .35, .41, { fi: .9, cut: 2.5, lp: 700 }))],
    // ของบนแมปตามวัสดุ: k โดนตี, b พัง, p วางลง แล้วตามด้วย wood ไม้ stone ปูน metal เหล็ก soft กระสอบและยาง
    kwood: [.62, .3, ...X('kwood', [0, 1, 2, 3])], kstone: [.62, .3, ...X('kstone', [0, 1, 2, 3])], kmetal: [.62, .3, ...X('kmetal', [0, 1, 2, 3], i => L(i & 1 ? 'brk/metal_hit_04' : 'brk/metal_hit_05', 0, .22, 1))], ksoft: [.58, .26, ...X('ksoft', [0, 1, 2, 3])],
    bwood: [.95, .8, ...X('bwood', [1, 2, 0])], bstone: [1, .8, ...X('bstone', [1, 2, 0])], bmetal: [1, .8, ...X('bmetal', [0, 1, 2])], bsoft: [.85, .6, ...X('bsoft', [0, 1])],
    bhouse: [1.25, 1.9, ...X('bhouse', [0, 1, 2], () => L('bang/cannon_02', 0, .4, .65), () => sub(62, 26, 1, .8))],
    pwood: [.85, .4, ...X('pwood', [0, 1, 2])], pstone: [.9, .5, ...X('pstone', [0, 1, 2])], pmetal: [.85, .45, ...X('pmetal', [0, 1, 2])], psoft: [.8, .35, ...X('psoft', [0, 1, 2])], pwater: [.75, .6, ...X('pwater', [0, 1, 2])],
    // พื้นพิเศษและการเดิน
    step: [.3, .2, ...[0, 1, 2, 3].map(n => T(L('sx/step_' + n, 0, 1, 1, { cut: .2 })))], wade: [.4, .3, ...X('wade', [0, 1, 2, 3])], climb: [.6, .4, ...X('climb', [0, 1, 2])],
    flood: [.9, 1.4, ...X('flood', [0, 1], i => L(i ? 'water/splash_14' : 'water/splash_03', 0, .7, .8))],
    hum: [.65, .8, ...X('hum', [1, 2], () => arc(.5, .35, .12))], hiss: [.6, .7, ...X('hiss', [2, 1])], steam: [.85, 1.1, ...X('steam', [2, 1])],
    fix: [.75, .5, T(L('mw/wood_hammer_01', 0, .8), L('mw/hammer_01', 0, .3), L('sx/fix_2', .15, 1)), T(L('mw/hammer_03', 0, .35), L('sx/fix_2', 0, .8, 1.1), L('sx/fix_2', .14, 1, .95))],
    // เสียงตามธาตุ: ฟัน ยิง และจุดที่โดน
    cut: [.55, .32, ...X('cut', [1, 2, 3, 0])],
    CI: [.68, .6, ...X('CI', [0, 1, 2], i => EL.CI[i & 1](0, .6))],
    TI: [.66, .45, ...X('TI', [0, 1, 2])],
    GR: [.6, .42, ...X('GR', [0, 1, 2])],
    EC: [.6, .5, ...X('EC', [0, 2], i => EL.EC[i](0, .5)), T(L('sx/EC_1', 0, 1, 1, { hp: 300 }), EL.EC[0](0, .5))],
    gun: [.62, .35, T(L('bang/shot_02', 0, 1, 1), L('mw/metal_hit_01', .03, .2, 1.2)), T(L('bang/shot_03', 0, 1, 1.1), L('mw/metal_hit_01', .03, .2, 1.1)), T(L('bang/shot_01', 0, 1, 1.25), L('mw/metal_hit_02', .03, .12))],
  };
  // ประกายไฟฟ้าตามฟิสิกส์จริง: อากาศแตกตัวเป็นชุดคลิกสั้นมาก 100 ครั้งต่อวินาที ความแรงไม่เท่ากัน
  const arcBuf = (ac, d) => { const n = d * SR | 0, b = ac.createBuffer(1, n, SR), x = b.getChannelData(0); for (let t = 0; t < d; t += .0045 + rnd() * .0065) { const a = Math.pow(rnd(), 1.6) * Math.pow(1 - t / d, .7), m = 20 + rnd() * 70 | 0, i = t * SR | 0; for (let j = 0; j < m * 4 && i + j < n; j++) x[i + j] += (rnd() * 2 - 1) * a * Math.exp(-j / m) } return b };
  const render = async (lay, len) => {
    for (const q of lay) if (q.f) await load(q.f); const ac = new OfflineAudioContext(1, len * SR | 0, SR), out = ac.createGain(); out.connect(ac.destination);
    for (const q of lay) {
      const g = ac.createGain(); let end = g; if (q.sub) { const [a, b, d] = q.sub, o = ac.createOscillator(); o.frequency.setValueAtTime(a, q.at); o.frequency.exponentialRampToValueAtTime(b, q.at + d * .7); g.gain.setValueAtTime(0, q.at); g.gain.linearRampToValueAtTime(q.g * .8, q.at + .006); g.gain.setTargetAtTime(0, q.at + .03, d / 4); o.connect(g); g.connect(out); o.start(q.at); o.stop(q.at + d * 1.4); continue }
      const s = ac.createBufferSource(); let from = q.from || 0, k = 1; if (q.arc) { s.buffer = arcBuf(ac, q.arc); const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 1400; h.connect(g); end = h } else { const b = D[q.f], x = b.getChannelData(0); let pk = 1e-4; for (const v of x) pk = Math.max(pk, Math.abs(v)); k = .9 / pk; if (!q.from) { let i = 0; while (i < x.length && Math.abs(x[i]) < pk * (q.tr || (q.f.startsWith('sx/') ? .08 : .02))) i++; from = Math.max(0, i / b.sampleRate - .002) } s.buffer = b; s.playbackRate.value = q.r }
      for (const t of ['hp', 'lp']) if (q[t]) { const h = ac.createBiquadFilter(); h.type = t === 'hp' ? 'highpass' : 'lowpass'; h.frequency.value = q[t]; h.connect(end); end = h } s.connect(end); g.connect(out); const v = q.g * k, at = q.at; if (q.fi) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + q.fi) } else g.gain.setValueAtTime(v, at); if (q.from) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.max(.004, q.fi || 0)) } if (q.cut) { g.gain.setValueAtTime(v, at + Math.max(q.fi || .004, q.cut - .25 * Math.min(1, q.cut))); g.gain.linearRampToValueAtTime(0, at + q.cut) } s.start(at, from);
    } return (await ac.startRendering()).getChannelData(0);
  };
  // ความดังตามที่หูได้ยิน: ตัดเสียงต่ำออกก่อนแล้ววัดช่วง 60 มิลลิวินาทีที่ดังที่สุด จากนั้นกดยอดให้ไม่เกิน -1 dB
  const finish = (x, lvl) => {
    let l = 0, e = 0, mx = 0; const w = .06 * SR | 0, a = 1 - Math.exp(-2 * Math.PI * 180 / SR), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { l += a * (x[i] - l); y[i] = (x[i] - l * .75) ** 2; e += y[i] - (i >= w ? y[i - w] : 0); mx = Math.max(mx, e / w) } const k = .2 * lvl / Math.sqrt(mx + 1e-9); let p = 0; for (let i = 0; i < x.length; i++) { const v = x[i] * k, b = Math.abs(v); x[i] = b < .6 ? v : Math.sign(v) * (.6 + .29 * Math.tanh((b - .6) / .29)); p = Math.max(p, Math.abs(x[i])) }
    let n = x.length - 1; while (n > 400 && Math.abs(x[n]) < .0025) n--; n = Math.min(x.length, n + 400); const f = Math.min(n, 1200); for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f; for (let i = 0; i < 24; i++) x[i] *= i / 24; return [x.subarray(0, n), p];
  };
  const ST = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IX = [-1, -1, -1, -1, 2, 4, 6, 8];
  const enc = x => { const o = new Uint8Array(x.length + 1 >> 1); let p = 0, i = 0; for (let n = 0; n < x.length; n++) { const s = Math.round(x[n] * 32767), st = ST[i]; let d = s - p, c = 0; if (d < 0) { c = 8; d = -d } let v = st >> 3; if (d >= st) { c |= 4; d -= st; v += st } if (d >= st >> 1) { c |= 2; d -= st >> 1; v += st >> 1 } if (d >= st >> 2) { c |= 1; v += st >> 2 } p = Math.max(-32768, Math.min(32767, c & 8 ? p - v : p + v)); i = Math.max(0, Math.min(88, i + IX[c & 7])); o[n >> 1] |= n & 1 ? c << 4 : c } return o };
  const H = { r: SR, c: {} }, P = [], rep = []; let off = 0; for (const k in MIX) { const [lvl, len, ...tk] = MIX[k]; H.c[k] = []; for (const t of tk) { const [x, p] = finish(await render(t, len), lvl), b = enc(x); H.c[k].push([off, x.length]); P.push(b); off += b.length; rep.push(k + ' ' + (x.length / SR).toFixed(2) + 's p' + p.toFixed(2)) } }
  const h = new TextEncoder().encode(JSON.stringify(H)), all = new Uint8Array(8 + h.length + off); all.set([70, 86, 83, 66]); new DataView(all.buffer).setUint32(4, h.length, true); all.set(h, 8); let q = 8 + h.length; for (const b of P) { all.set(b, q); q += b.length } window.REP = rep; let s = ''; for (let i = 0; i < all.length; i += 32768) s += String.fromCharCode(...all.subarray(i, i + 32768)); return btoa(s);
};
