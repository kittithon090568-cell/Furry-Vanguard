// กติกาศึกชานชาลา แยกจากภาพและ UI เพื่อให้จำลองผลได้
// สนามฝั่งละ 5 × 6 ช่อง ใช้ตอนวาง หลังจากนั้นยูนิตเดินอิสระ ตำแหน่ง x นับจากฐานซ้าย 0 ถึงฐานขวา 12
(function () {
  const FV = window.FV;
  const CFG = FV.CFG = {
    prep: 35, prep1: 60, battle: 45, handMax: 10, starPow: 3000, benchSize: 7, income: 5, startGold: 8, life: 10, lv0: 3, lvMax: 8,
    dash: 2.6, trig: FV.TRIGGER_SEC, delay: .3, rush: 15, late: 5, lateUp: 4000, help: 1000, open: 8, mateUp: 1000, combo: 4, boost: .38, boostT: 2.6,
  };
  const LANES = 5, COLS = 6, LEN = 12, RZ = 1.72 / 1.52, NEAR = 2.7, SWEEP = 2.6, ZMIN = -.25, ZMAX = 4.25;
  FV.GEO = { LANES, COLS, LEN, CW: 1.52, LZ: 1.72 };
  // see = ระยะที่มองเห็นศัตรู, hp = เลือดเทียบพลัง, atk = แรงตีต่อครั้งเทียบพลัง, int = วินาทีต่อการตี, sp = ช่องต่อวินาที, rg = ระยะยิง
  const ROLE = FV.ROLE = {
    T: { name: 'แทงก์', en: 'TANK', hp: 1.6, atk: .13, int: 1.2, sp: .8, see: 1.9, rg: 0, mp: 60, mp0: 20, col: '#4FA8FF', skill: 'ยั่วศัตรูรอบตัวให้หันมาตี 3 วินาที และได้เกราะ', team: ['ทั้งทีมโดนตีเบาลง 8%', 'ทั้งทีมโดนตีเบาลง 16%'], tip: 'ยืนหน้า รับการโจมตีแทนเพื่อน' },
    F: { name: 'นักสู้', en: 'FIGHTER', hp: 1, atk: .2, int: 1, sp: 1, see: 2, rg: 0, mp: 60, mp0: 0, col: '#FF7A3C', skill: 'ฟันศัตรูทุกตัวรอบตัว', team: ['นักสู้ดูดเลือด 12%', 'นักสู้ดูดเลือด 25%'], tip: 'ตีแรงระยะประชิด ลุยข้างแทงก์' },
    R: { name: 'แครี่', en: 'CARRY', hp: .7, atk: .18, int: 1.15, sp: .84, see: 3.2, rg: 3, mp: 60, mp0: 0, col: '#D58BFF', skill: 'ยิงนัดหนักใส่ศัตรูที่เลือดน้อยสุดในระยะ', team: ['แครี่ยิงเร็วขึ้น 15%', 'แครี่ยิงเร็วขึ้น 30%'], tip: 'ยืนหลัง ยิงไกล 3 ช่อง ทำดาเมจหลัก' },
    S: { name: 'ซัพพอร์ต', en: 'SUPPORT', hp: .8, atk: .1, int: 1.3, sp: .92, see: 3, rg: 2.6, mp: 50, mp0: 15, col: '#4BE38C', skill: 'ฟื้นเลือดเพื่อนที่เจ็บสุด และเติมมานาให้แครี่', team: ['ทั้งทีมเริ่มสู้พร้อมมานา 15', 'ทั้งทีมเริ่มสู้พร้อมมานา 30'], tip: 'ยืนหลังแถวหน้า ยิงเบา ๆ บูสต์และฟื้นเลือดเพื่อน' },
    P: { name: 'พืช', en: 'PLANT', hp: 1.05, atk: .13, int: 1.2, sp: 0, see: 1.75, rg: 0, mp: 0, mp0: 0, col: '#A6DB4E', tip: 'ไม่เดิน ยืนกันทาง' },
  };
  // มานา: ได้จากการตี การโดนตี ส่วนซัพพอร์ตฟื้นเองตามเวลา เต็มแล้วปล่อยสกิลของบทบาท
  const MANA = FV.MANA = { hit: 10, hurt: 50, regen: 6.5, taunt: 3, tauntR: 3.1, shield: .24, shieldT: 4, spin: 1.75, spinR: 2.4, snipe: 3, heal: .85, gift: 12, armor: [0, .08, .16], leech: [0, .12, .25], haste: [0, .15, .3], start: [0, 15, 30] };
  const SLOT = [0, .9, -.9, 1.75, -1.75, 2.6, -2.6];
  const LOOT = FV.LOOT = { at: [4, 13, 24], spread: 3, coin: .6, gold: 2, life: 14, speed: 1.9, pick: 1, ai: .7 };
  // เวลาคิด Guard: 18 วินาที บวก 1 วินาทีต่อการ์ดในมือใบที่ 6 ขึ้นไป บวก 5 เมื่อป้อมเหลือไม่เกิน 3 ไม่เกิน 30
  FV.guardTime = S => Math.min(30, 18 + Math.max(0, S.hand.length - 5) + (S.life <= 3 ? 5 : 0));
  const XP = FV.XP = lv => ({ 3: 4, 4: 6, 5: 10, 6: 14, 7: 18 })[lv] || 0;   // XP ที่ต้องใช้ขึ้นเลเวลถัดไป
  let uid = 1;
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = (a, R = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  // ตัวสุ่มที่กำหนดเมล็ดได้ สองเครื่องที่ใช้เมล็ดเดียวกันจะได้ผลการสู้เหมือนกัน
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  // แบบแผนโบนัสทีมของการ์ดในร้าน
  const PAT = {
    CI: { 8: 'first', 9: 'first', 26: 'first', 12: 'friendHit', 17: 'friendHit', 15: 'fullLane', 16: 'lanes3', 23: 'paySelf', 29: 'vgUp', 30: 'kill2' },
    TI: { 8: 'fourth', 30: 'fourth', 9: 'rowSwap', 26: 'rowSwap', 12: 'comboHeal', 17: 'comboHeal', 15: 'pair', 16: 'moveVg', 23: 'moveSelf', 29: 'moveOne' },
    GR: { 8: 'lanePlant', 30: 'lanePlant', 9: 'withPlant', 26: 'withPlant', 12: 'grewSelf', 17: 'grewSelf', 15: 'sowPay', 16: 'five', 23: 'grewVg', 29: 'lostSow' },
    EC: { 8: 'thin', 30: 'thin', 9: 'unlockSelf', 26: 'unlockSelf', 12: 'laneLock', 17: 'laneLock', 15: 'lockPay', 16: 'lockVg', 23: 'hitLock', 29: 'twoLocks' },
  };

  class Side {
    constructor(E, team, name, ai) {
      Object.assign(this, { E, team, name, ai, field: Array(LANES * COLS).fill(null), live: [], bench: Array(CFG.benchSize).fill(null), hand: [], drop: [], soul: [], dmg: [], gold: CFG.startGold, xp: 0, lv: CFG.lv0, shop: [], lock: false, count: 0, mate: null, sown: 0, fallen: [], loot: { coin: 0, box: 0 }, stats: { hit: 0, guard: 0, retire: 0 } });
      this.deck = shuffle(Array.from({ length: 50 }, (_, i) => FV.id(team, i + 1)));
      this.line = FV.RIDE[team].map(n => FV.id(team, n));
      this.vg = E.unit(this, this.line[0], 1); this.vg.vg = true;
    }
    get idx() { return this.E.sides.indexOf(this) }
    get dir() { return this === this.E.sides[0] ? 1 : -1 }
    get foe() { return this.E.sides[this === this.E.sides[0] ? 1 : 0] }
    get rears() { return this.field.filter(Boolean) }
    get units() { return [this.vg, ...this.rears] }
    // alive = ยูนิตบนสนามที่ใช้งานได้ตอนนี้ ไม่นับแวนการ์ด ตัวที่ถูกล็อก หรือกำลังไปเก็บของ
    get alive() { return this.live.filter(u => !u.lock && !u.trip) }
    get locked() { return this.live.filter(u => u.lock) }
    get plants() { return this.live.filter(u => u.token) }
    get cb() { return this.dmg.filter(d => d.up).length }
    get names() { return new Set(this.units.map(u => u.id)).size }
    get active() { return this.E.phase === 'battle' ? this.teamOn : this.names >= FV.TEAM[this.team].need }
    get life() { return this.E.life - this.dmg.length }
    all() { return [this.vg, ...this.field, ...this.bench].filter(Boolean) }
  }

  class Engine {
    constructor(hooks, teams, o = {}) {
      const [ta, tb] = teams || ['CI', 'TI'];
      this.H = hooks; this.life = o.life || CFG.life; this.R = Math.random; this.n = 0; this.acc = 0; this.limit = 1e9; this.cue = {}; this.round = 0; this.phase = 'idle'; this.t = 0; this.clock = 0; this.busy = false; this.over = null;
      this.items = []; this.dropAt = []; this.shots = []; this.sides = []; this.sides.push(new Side(this, ta, o.me || 'HERO', false)); this.sides.push(new Side(this, tb, o.foe || 'MIRA', true));
      this.paint();
      this.o = o; const F = this.sides[1]; F.lv += o.foeLv || 0; F.gold += o.foeGold || 0;
      if (o.mate) { const S = this.sides[0]; S.mate = Object.assign(this.unit(S, o.mate, 1), { mate: true, lead: !!o.mateLead, placed: true }) }
      for (const S of this.sides) for (let i = 0; i < 4; i++) this.draw(S, true);
    }
    paint() { const [A, B] = this.sides; for (const S of this.sides) { const t = FV.TEAM[S.team], same = S === B && A.team === B.team; S.css = same ? 'royal' : t.css; S.hex = same ? '#9CC4FF' : t.hex } }
    unit(S, id, star) { return { uid: uid++, S, id, c: FV.CARDS[id], role: FV.CARDS[id].role, star, gone: false, lock: 0, trip: null, buffs: [], r: {}, placed: false, x: 0, z: 2, hurt: 0, mp: 0, sh: 0, shT: 0, bait: null, baitT: 0, cd: 0, tgt: null, on: null, next: 0, cool: 0 } }
    ev(t, d) { this.H.ev && this.H.ev(t, d || {}) }
    say(u, text) { this.ev('skill', { u, text }) }

    // ---------- กองการ์ด
    top(S) { if (!S.deck.length) { S.deck = shuffle(S.drop.splice(0), this.R) } return S.deck.pop() }
    draw(S, quiet) { const c = this.top(S); if (c) { S.hand.push(c); if (!quiet) this.ev('draw', { S, c }) } return c }
    payCB(S, n) { let k = n; if (S.cb < n) return false; for (const d of S.dmg) if (d.up && k) { d.up = false; k-- } this.ev('cost', { S }); return true }
    paySB(S, n) { if (S.soul.length < n) return false; S.drop.push(...S.soul.splice(0, n)); this.ev('cost', { S }); return true }
    discard(S, n) { const a = S.hand.map((id, i) => [FV.CARDS[id].shield + (FV.CARDS[id].trig ? 1 : 0), i]).sort((x, y) => x[0] - y[0]).slice(0, n).map(x => x[1]).sort((x, y) => y - x); for (const i of a) S.drop.push(S.hand.splice(i, 1)[0]); this.ev('hand', { S }) }

    // ---------- พลังและเลือด
    buff(u, v, o = {}) { if (!u) return; u.buffs.push({ v, crit: o.crit || 0, until: o.sec ? this.clock + o.sec : 0 }); this.ev('buff', { u, v, crit: o.crit || 0 }) }
    power(u) { let p = u.c.pow + (u.star - 1) * CFG.starPow; for (const b of u.buffs) if (!b.until || b.until > this.clock) p += b.v; return this.phase === 'battle' ? p + this.aura(u) : p }
    max(u) { return this.power(u) * ROLE[u.role].hp }
    hp(u) { return Math.max(0, this.max(u) - u.hurt) }
    heal(u, v) { u.hurt = Math.max(0, u.hurt - v) }
    // พลังที่ขึ้นลงตามสภาพสนามตอนนั้น
    aura(u) {
      const S = u.S, t = S.team, on = S.live.includes(u); if ((!on && !u.vg) || u.lock) return 0; let p = 0; const M = S.mate; if (M && M.lead && M !== u && on && S.live.includes(M) && this.near(u, M, 3)) p += CFG.mateUp;
      if (t === 'GR') {
        const P = S.plants, near = on && P.some(w => this.near(u, w));
        if (u.token) { for (const w of S.live) if (w !== u && this.pat(w) === 'lanePlant' && this.near(u, w)) p += this.bonus(w); return p }
        if (u.id === 'GR-03' && on) { p += 1000 * P.length; if (S.teamOn && near) p += this.bonus(u) }
        if (near && this.pat(u) === 'withPlant') p += this.bonus(u);
        if (on && this.pat(u) === 'five' && S.live.length >= 5) p += this.bonus(u);
      } else if (t === 'EC') {
        const E = S.foe, K = E.locked, k = this.pat(u), here = on && K.some(w => this.near(u, w, 3));
        if (u.id === 'EC-03' && on) { p += 3000 * K.length; if (S.teamOn && here) p += this.bonus(u) }
        if (k === 'laneLock' && here) p += this.bonus(u); if (k === 'twoLocks' && K.length > 1) p += this.bonus(u);
        if (k === 'thin' && on && E.alive.length <= 2) p += this.bonus(u);
      }
      return p;
    }
    // ---------- โบนัสบทบาท: นับชื่อไม่ซ้ำบนสนาม ครบ 2 และ 4
    roles(S) { const s = { T: new Set(), F: new Set(), R: new Set(), S: new Set() }; for (const u of S.rears) if (s[u.role]) s[u.role].add(u.id); return { T: s.T.size, F: s.F.size, R: s.R.size, S: s.S.size } }
    tier(n) { return n >= 4 ? 2 : n >= 2 ? 1 : 0 }
    addMp(u, v) { const m = ROLE[u.role].mp; if (m) u.mp = Math.min(m, u.mp + v) }
    shield(u, v) { u.sh = Math.max(u.sh, v); u.shT = this.clock + MANA.shieldT }

    // ---------- ระยะ: หน่วยเป็นช่องตามแนวยาวของสนาม
    dist(a, b) { const x = a.x - b.x, z = (a.z - b.z) * RZ; return Math.sqrt(x * x + z * z) }
    near(a, b, r = NEAR) { return this.dist(a, b) <= r }
    ward(S) { let p = 0; if (S.teamOn) for (const w of S.rears) if (w.c.num === 4) p += 1000 * w.star; return p + FV.PLANT_GUARD * Math.min(5, S.sown) }
    need(x) { return Math.max(1000, x.atk() - this.ward(x.E)) }
    out(u) { return !u || !u.S.live.includes(u) || !!u.lock || !!u.trip }
    bonus(u) { return [1000, 1000, 2000, 3000][u.c.g] * u.star }
    pat(u) { return u.S.teamOn || this.phase === 'prep' ? PAT[u.S.team][u.c.num] : null }

    // ---------- ช่วงเตรียมทีม
    startPrep(only) {
      this.round++; this.phase = 'prep'; this.t = CFG.prep; this.shots = []; this.R = Math.random;
      for (const S of only || this.sides) this.prepSide(S, this.round);
      this.ev('prep');
    }
    // เปิดรอบใหม่ให้ฝั่งเดียว ใช้กับผู้เล่นแต่ละคนในห้อง 6 คนด้วย
    prepSide(S, round) {
      S.live = []; S.fallen = []; S.sown = 0;
      for (const u of S.all().concat(S.mate || [])) { Object.assign(u, { gone: false, lock: 0, trip: null, r: {}, hurt: 0, tgt: null, on: null, next: 0, cd: 0 }); u.buffs = u.buffs.filter(b => b.keep) }
      S.rideUsed = false; S.freeRivet = false; S.fernUp = false; S.count = 0;
      if (round > 1) {
        let extra = Math.min(3, Math.floor(S.gold / (this.o.wait || 10))); if (S.active) for (const u of S.rears) if (u.id === 'TI-03' || (u.id === 'EC-01' && S.didLock)) extra += u.star;
        for (const u of S.rears) if (u.c.num === 8) extra++;
        S.gold += CFG.income + extra; if (S.ai && S === this.sides[1]) S.gold += this.o.foeGold || 0; this.addXp(S, 2); this.draw(S, true); const f = S.dmg.find(d => !d.up); if (f) f.up = true; S.income = CFG.income + extra;
      }
      if (S.mate && !S.mate.lead) this.draw(S, true);
      if (!S.lock) this.roll(S); S.lock = false; if (S.ai) this.aiPrep(S);
    }
    roll(S) {
      const g = Math.min(3, S.vg.c.g + 1), W = { 1: [35, 65, 0, 0], 2: [15, 45, 40, 0], 3: [10, 32, 38, 20] }[g];
      S.shop = Array.from({ length: 5 }, () => {
        let r = rnd(100), gr = 0; while (r >= W[gr]) { r -= W[gr]; gr++ }
        const a = []; for (const n of FV.POOL) { const c = FV.CARDS[FV.id(S.team, n)]; if (c.g === gr) { a.push(c.id); if (n <= 6) a.push(c.id) } }
        return a[rnd(a.length)];
      });
      this.ev('shop', { S });
    }
    reroll(S) { if (S.gold < 2) return false; S.gold -= 2; this.roll(S); return true }
    addXp(S, n) { if (S.lv >= CFG.lvMax) return; S.xp += n; while (S.lv < CFG.lvMax && S.xp >= XP(S.lv)) { S.xp -= XP(S.lv); S.lv++; this.ev('level', { S }) } if (S.lv >= CFG.lvMax) S.xp = 0 }
    buyXp(S) { if (S.gold < 4 || S.lv >= CFG.lvMax) return false; S.gold -= 4; this.addXp(S, 4); return true }
    copies(S, id, star) { return S.all().filter(u => u !== S.vg && u.id === id && u.star === star) }
    buy(S, i) {
      const id = S.shop[i]; if (!id) return 'ขายแล้ว'; const c = FV.CARDS[id]; if (S.gold < c.cost) return 'ทองไม่พอ';
      const f = S.bench.indexOf(null); if (f < 0 && this.copies(S, id, 1).length < 2) return 'ที่นั่งสำรองเต็ม';
      S.gold -= c.cost; S.shop[i] = null; const u = this.unit(S, id, 1);
      if (f >= 0) S.bench[f] = u; else S.bench.push(u);
      this.ev('buy', { S, u }); this.merge(S, u); while (S.bench.length > CFG.benchSize) { const k = S.bench.lastIndexOf(null); if (k < 0) break; S.bench.splice(k, 1) }
      return null;
    }
    merge(S, u) {
      const a = this.copies(S, u.id, u.star); if (a.length < 3 || u.star >= 3) return;
      const keep = a.find(x => S.field.includes(x)) || a[0];
      for (const x of a.slice(0)) if (x !== keep && a.filter(y => y !== keep).indexOf(x) < 2) this.remove(S, x);
      keep.star++; if (keep.id === 'CI-02') S.freeRivet = true; if (keep.id === 'GR-02') S.fernUp = true;
      this.ev('merge', { S, u: keep }); this.merge(S, keep);
    }
    remove(S, u) { let i = S.field.indexOf(u); if (i >= 0) S.field[i] = null; i = S.bench.indexOf(u); if (i >= 0) S.bench[i] = null }
    price(u) { return u.c.cost * [0, 1, 3, 9][u.star] }
    sell(S, u) { if (u === S.vg || u.mate) return false; const p = this.price(u); this.remove(S, u); S.gold += p; this.ev('sell', { S, u, p }); return true }
    // ช่อง = แถว × 6 + คอลัมน์ คอลัมน์ 0 ติดฐานเรา
    cell(S, i) { const c = i % COLS + .5; return { x: S.dir > 0 ? c : LEN - c, z: Math.floor(i / COLS) } }
    place(S, u, w) {
      if (u === S.vg) return 'แวนการ์ดเฝ้าฐาน ย้ายไม่ได้'; if (u.mate) return 'คู่หูเลือกที่ยืนเอง';
      const fi = S.field.indexOf(u), bi = S.bench.indexOf(u);
      if (w.vg) return this.rideWith(S, u);
      if (w.slot !== undefined) {
        if (u.c.g > S.vg.c.g) return 'เกรดสูงกว่าแวนการ์ด ต้องไรด์ก่อน';
        const o = S.field[w.slot]; if (o === u) return null;
        if (fi < 0 && !o && S.rears.length >= S.lv) return S.lv < CFG.lvMax ? `วางได้ ${S.lv} ตัว ซื้อ XP เพื่อเพิ่ม` : 'วางครบจำนวนสูงสุดแล้ว';
        S.field[w.slot] = u; if (fi >= 0) S.field[fi] = o; else S.bench[bi] = o;
        const first = !u.placed; u.placed = true; this.ev('place', { S, u, first });
      } else {
        const o = S.bench[w.bench]; if (o === u) return null;
        if (fi >= 0 && o && o.c.g > S.vg.c.g) return 'เกรดสูงกว่าแวนการ์ด ต้องไรด์ก่อน';
        S.bench[w.bench] = u; if (fi >= 0) S.field[fi] = o; else S.bench[bi] = o; this.ev('place', { S, u });
      }
      return null;
    }
    // ถามก่อนว่าวางได้ไหม ใช้ตอนลากค้างเหนือช่อง ไม่เปลี่ยนสภาพทีม
    canPlace(S, u, w) {
      if (!w || u === S.vg || u.mate) return false; if (w.sell) return true; if (w.vg) { const g = S.vg.c.g, k = u.c.g; return !S.rideUsed && (k === g + 1 || k === 3 && g === 3) } const on = S.field.includes(u);
      if (w.slot !== undefined) return u.c.g <= S.vg.c.g && (on || !!S.field[w.slot] || S.rears.length < S.lv); const o = S.bench[w.bench]; return !(on && o && o.c.g > S.vg.c.g);
    }
    // สกิลตอนลงสนามครั้งแรก คืนค่าให้ UI ถามผู้เล่น
    placeSkill(S, u) {
      if (u.asked) return null;
      if (u.id === 'CI-02') { const free = S.freeRivet && S.active; if (!free && !S.soul.length) return null; return { u, cost: free ? 'ฟรี' : 'SB1', text: 'แวนการ์ด +5000 ตลอดช่วงต่อสู้ถัดไป', run: () => { u.asked = true; if (free) S.freeRivet = false; else this.paySB(S, 1); this.buff(S.vg, 5000); S.vg.buffs[S.vg.buffs.length - 1].keepOnce = true } } }
      if (u.c.num === 17) { if (!S.cb) return null; return { u, cost: 'CB1', text: 'จั่ว 1 ใบ', run: () => { u.asked = true; this.payCB(S, 1); this.draw(S) } } }
      return null;
    }
    nextRide(S) { const g = S.vg.c.g; return g < 3 ? S.line[g + 1] : null }
    ride(S) { const id = this.nextRide(S); if (!id || S.rideUsed || this.phase !== 'prep') return false; this.doRide(S, this.unit(S, id, 1)); return true }
    rideWith(S, u) {
      const g = S.vg.c.g, k = u.c.g; if (S.rideUsed) return 'ไรด์ได้รอบละครั้ง'; if (!(k === g + 1 || (k === 3 && g === 3))) return 'ไรด์ได้ทีละ 1 เกรด';
      this.remove(S, u); this.doRide(S, u); return null;
    }
    doRide(S, u) { const old = S.vg; S.soul.push(old.id); old.vg = false; u.buffs = old.buffs.filter(b => b.keepOnce); S.vg = u; u.vg = true; S.rideUsed = true; u.placed = true; this.ev('ride', { S, u, old }) }

    // ---------- ช่วงต่อสู้
    // seed = เมล็ดสุ่มของรอบนี้ ใส่ค่าเดียวกันทั้งสองเครื่องแล้วผลจะตรงกัน
    startBattle(seed) {
      this.phase = 'battle'; this.R = seeded(seed === undefined ? rnd(1e9) : seed); this.t = CFG.battle; this.clock = 0; this.n = 0; this.acc = 0; this.seq = 1; this.limit = 1e9; this.busy = false; this.won = null; this.hitFort = false; this.aiT = 0; this.opened = false; this.items = []; this.shots = []; this.dropAt = LOOT.at.map(a => a + this.R() * LOOT.spread);
      for (const S of this.sides) {
        Object.assign(S, { loot: { coin: 0, box: 0 }, teamOn: S.names >= FV.TEAM[S.team].need, count: 0, tr: null, ignited: false, restood: false, moved: false, firstHit: false, grew: false, lost: false, rose: false, didLock: false, unlocked: false, sown: 0, fallen: [], moveAt: 4, drives: S.vg.c.g >= 3 ? 2 : 1, live: [], start: S.rears.length });
        { const n = this.roles(S); S.tr = {}; for (const k in n) S.tr[k] = this.tier(n[k]) } S.vg.r = {}; S.field.forEach((u, i) => { if (u) { const c = this.cell(S, i); this.enter(S, u, c.x, c.z) } }); if (S.mate && S.mate.lead) this.mateIn(S);
      }
      for (const S of this.sides) for (const u of S.live.slice()) this.arrive(S, u, true);
      this.ev('battle');
      // บทพูดกลางแมตช์ของเนื้อเรื่อง ครั้งเดียว
      if (this.o.mid && !this.told && (this.round >= 5 || this.sides.some(s => s.dmg.length >= 3))) { this.told = true; this.busy = true; this.current = this.H.stage('mid', {}).then(() => { this.busy = false }) }
      // คู่หูที่ยังหลบอยู่ ออกมาเมื่อเราเริ่มเสียป้อม หรืออย่างช้าในรอบ 3
      const S = this.sides[0]; if (S.mate && !S.mate.lead) { const why = S.dmg.length >= 2 ? 'save' : this.round >= 3 || S.foe.dmg.length >= 2 ? 'late' : null; if (why) { this.busy = true; this.current = this.stepUp(S, why).then(() => { this.busy = false }) } }
    }
    // ---------- คู่หู: ไม่กินช่องในทีม ขายและรวมดาวไม่ได้
    mateIn(S) { this.enter(S, S.mate, S.dir > 0 ? 5.6 : LEN - 5.6, 1.5) }
    async stepUp(S, why) {
      const u = S.mate; if (!u || u.lead || this.over) return; u.lead = true; u.star = this.o.mateStar || 1; await this.H.stage('mate', { S, u, why }); if (this.phase !== 'battle') return;
      this.mateIn(S); this.ev('deploy', { S, u }); this.buff(u, 5000);
    }
    enter(S, u, x, z) { Object.assign(u, { x, z, hurt: 0, tgt: null, on: null, think: 0, look: 1, next: 0, full: 0, ld: null, mp: Math.min((ROLE[u.role].mp || 0) - 1, ROLE[u.role].mp0 + (S.tr ? MANA.start[S.tr.S] : 0)), sh: 0, shT: 0, bait: null, baitT: 0, n: this.seq++, r: {}, cd: .3 + this.R() * .4, trip: null, lock: 0, boostT: 1.2, gone: false, last: this.clock, stick: 0, rush: u.c.num === 23, hits: 0, kills: 0, met: false }); S.live.push(u) }
    // สกิลตอนลงสนามในช่วงสู้
    arrive(S, u, start) {
      const n = u.c.num;
      if (n === 15) { const o = this.pal(u); if (o) { this.buff(o, 3000); this.say(u, o.c.name + ' +3000') } }
      if (!start || !S.teamOn) { if (u.id === 'GR-02' && !u.r.fern) this.fern(S, u); return }
      if (this.pat(u) === 'lanes3' && new Set(S.live.map(w => Math.round(w.z))).size >= 3) { this.buff(u, this.bonus(u)); this.say(u, 'ครบ 3 แถว') }
      if (this.pat(u) === 'pair' && this.pal(u, NEAR)) { this.buff(u, this.bonus(u)); this.say(u, 'มีเพื่อนข้างตัว') }
      if (u.id === 'GR-02') this.fern(S, u);
    }
    fern(S, u) { if (!S.soul.length) return; u.r.fern = true; this.paySB(S, 1); this.sowBy(S, u, 0); if (S.fernUp && S.teamOn) this.sowBy(S, u, 0) }
    prog(u) { return u.S.dir > 0 ? u.x : LEN - u.x }
    gap(u, w) { return (w.x - u.x) * u.S.dir }
    // เพื่อนที่ใกล้ที่สุดในระยะ
    pal(u, r = 99, ok) { return u.S.alive.filter(w => w !== u && this.near(u, w, r) && (!ok || ok(w))).sort((a, b) => this.dist(u, a) - this.dist(u, b))[0] || null }
    // เพื่อนที่ซัพพอร์ตเกาะอยู่ข้างหลัง: ใกล้ เจ็บ หรือกำลังโดนรุม
    lead(u) {
      let best = null, bs = 1e9; for (const w of u.S.live) { if (w === u || w.role === 'S' || w.token || w.trip) continue; const v = this.dist(u, w) * .3 + this.hp(w) / this.max(w) * 2.4 - (this.held(w) ? .8 : 0) - (w.role === 'R' ? .3 : 0) - (w === u.ld ? .6 : 0); if (v < bs) { bs = v; best = w } } return u.ld = best;
    }
    // ศัตรูระยะประชิดที่กำลังไล่ตีตัวนี้
    threat(u, r) { let b = null, bd = r; for (const e of u.S.foe.live) { if (e.lock || e.trip || e.tgt !== u || ROLE[e.role].rg || ROLE[e.role].sp <= 0) continue; const d = this.dist(u, e); if (d < bd) { bd = d; b = e } } return b }
    // ถอยออกจากศัตรูไปทางฐานเรา ชนขอบแล้วเลี่ยงไปด้านข้าง
    flee(u, e, m) { const S = u.S, home = this.prog(u); let dx = u.x - e.x, dz = (u.z - e.z) * RZ; const D = Math.max(.1, Math.sqrt(dx * dx + dz * dz)); dx = dx / D - S.dir * .6; dz = dz / D + (2 - u.z) * .12; if (home < .7) dx = S.dir * .1; if (home < .7) dz += u.z >= e.z ? 1 : -1; this.walk(u, u.x + dx * 2, Math.max(0, Math.min(4, u.z + dz * 2)), m) }
    // มีฝ่ายตรงข้ามสู้กับตัวนี้อยู่หรือไม่
    held(e) { return e.S.foe.live.some(w => w.on === e) }
    fighting(u) { return !!u.on || this.held(u) }

    // ---------- ออกจากสนาม
    leave(S, u) { S.live = S.live.filter(w => w !== u); for (const w of S.foe.live) { if (w.tgt === u) w.tgt = null; if (w.on === u) w.on = null } u.tgt = u.on = u.trip = null; u.lock = 0 }

    // ---------- หาเป้า เดิน และตี
    // เลือกเป้าตามบทบาท ใช้กติกาเดียวกันทั้งสองฝั่ง
    // ความเสียหายที่กำลังลอยไปหาเป้านี้อยู่แล้ว ใช้กันไม่ให้ยิงตัวที่กำลังจะล้มซ้ำ
    doomed(e) { let s = 0; for (const q of this.shots) if (q.t === e) s += q.v; return s >= this.hp(e) + e.sh }
    // ระยะที่ตีถึง
    reach(u) { const g = ROLE[u.role].rg; return g ? g + .2 : 1.62 }
    // ศัตรูที่ใกล้สุดซึ่งตีถึงตอนนี้
    close(u) { const r = this.reach(u); let b = null, bd = 1e9; for (const e of u.S.foe.live) { const d = this.dist(u, e) + (e.lock ? 1 : 0); if (this.dist(u, e) <= r && d < bd) { bd = d; b = e } } return b }
    seek(u) {
      const S = u.S, R = ROLE[u.role]; if (u.bait) { if (u.baitT > this.clock && S.foe.live.includes(u.bait)) return u.bait; u.bait = null } if (u.stick > this.clock && u.tgt && S.foe.live.includes(u.tgt) && this.dist(u, u.tgt) <= this.reach(u)) return u.tgt; let best = null, bs = 1e9; const hit = this.power(u) * R.atk;
      for (const e of S.foe.live) {
        const d = this.dist(u, e); if (R.sp <= 0 && d > R.see) continue; if (u.role === 'S' && d > R.see && this.lead(u)) continue;
        let v = d - (e === u.tgt ? .7 : 0) + (e.lock ? 1.6 : 0) + (e.token ? .8 : 0); if (this.doomed(e)) v += 2.5;
        if (u.role === 'R') { if (d <= R.rg + .2) v = v * .35 - 2 + this.hp(e) / this.max(e) * 1.6 - (this.hp(e) + e.sh <= hit * 2 ? 1.2 : 0); for (const w of S.live) if (w !== u && w.on === e) v -= .25 }
        else {
          if (e.role === 'T' && d < 3) v -= 1.2; for (const w of S.live) if (w !== u && !ROLE[w.role].rg && w.tgt === e) v += .55;
          // นักสู้เก็บตัวที่ใกล้ล้มก่อน ไม่วิ่งฝ่าแถวหน้าไปหาแครี่ (ลองแล้วตายก่อนถึง)
          if (u.role === 'F') v += (this.hp(e) + e.sh) / this.max(e) * 1.6;
          // แทงก์เข้าไปรับศัตรูที่กำลังประชิดแครี่หรือซัพพอร์ตของเรา
          if (u.role === 'T' && e.on && !ROLE[e.role].rg && (e.on.role === 'R' || e.on.role === 'S') && d < 5) v -= 3.6;
        }
        if (v < bs) { bs = v; best = e }
      } return best;
    }
    meet(u, w) {
      if (u.met) return; u.met = true; const S = u.S;
      if (u.c.num === 12) { this.buff(u, 5000); this.say(u, 'เข้าปะทะ +5000') }
      if (u.c.num === 30 && !u.r.fist && S.soul.length) { u.r.fist = true; this.paySB(S, 1); for (const o of S.live) if (this.near(u, o)) this.buff(o, 5000); this.say(u, 'เพื่อนรอบตัว +5000') }
      if (this.pat(u) === 'hitLock' && !u.r.hl && S.cb) { u.r.hl = true; this.payCB(S, 1); this.lock(S, w, u); this.buff(u, this.bonus(u)) }
    }
    swing(u, t) {
      const R = ROLE[u.role]; u.cd = u.role === 'R' ? R.int / (1 + MANA.haste[u.S.tr.R]) : R.int; u.hits++; this.addMp(u, MANA.hit); let p = this.power(u), k = 1;
      if (u.rush) { u.rush = false; p += 5000; this.say(u, 'พุ่งชน +5000') }
      if (u.c.num === 9 && u.S.live.some(w => w !== u && w.on === t)) p += 3000;
      if (u.c.num === 29 && u.hits % 3 === 0) { k = 2; this.say(u, 'ตีคู่ ×2') } if (this.rush) k *= 1 + (CFG.rush - this.t) / 10;
      const v = Math.max(100, Math.round((p * R.atk * k + u.next) / 100) * 100), D = this.dist(u, t), far = R.rg && D > 1.1 ? D * .1 : 0, heavy = u.next > 0 || k >= 2; u.next = 0;
      this.shots.push({ at: this.clock + CFG.delay + far, u, t, v }); this.ev('swing', { u, t, v, far, heavy });
    }
    stepHits() { const now = this.shots.filter(s => s.at <= this.clock); if (!now.length) return; this.shots = this.shots.filter(s => s.at > this.clock); for (const s of now) if (s.t.S.live.includes(s.t)) this.wound(s.u.S, s.u, s.t, s.v) }
    // เกราะรับแทนเลือดก่อน แล้วจึงคิดดูดเลือดและมานา
    wound(S, a, t, v) {
      if (t.lock && a && !a.vg) v *= .5; v = Math.max(100, Math.round(v * (1 - MANA.armor[t.S.tr.T]) / 100) * 100); let w = v; if (t.sh > 0) { if (t.shT <= this.clock) t.sh = 0; else { const k = Math.min(t.sh, w); t.sh -= k; w -= k } }
      t.hurt += w; this.addMp(t, v / this.max(t) * MANA.hurt * (t.role === 'T' ? 1.5 : 1)); if (a && a.role === 'F' && S.tr.F && S.live.includes(a)) this.heal(a, v * MANA.leech[S.tr.F]); this.ev('hit', { a, t, v });       if (t.hurt >= this.max(t)) this.defeat(S, a, t);
    }
    // เดินเข้าหาจุด คืนค่าจริงเมื่อถึงแล้ว
    walk(u, x, z, m) { const dx = x - u.x, dz = (z - u.z) * RZ, D = Math.sqrt(dx * dx + dz * dz); if (D <= m) { u.x = x; u.z = z; return true } u.x += dx / D * m; u.z += dz / D * m / RZ; return false }
    // เดินหาศัตรูจนกว่าฝั่งหนึ่งจะหมดสนาม
    stepUnit(u, d) {
      const S = u.S, R = ROLE[u.role], dir = S.dir; u.cd = Math.max(0, u.cd - d); u.think -= d; if (u.tgt && !S.foe.live.includes(u.tgt)) u.tgt = null; if (u.think <= 0 || !u.tgt) { u.think = .3 + this.R() * .1; u.tgt = this.seek(u) } if (u.bait && u.baitT > this.clock && S.foe.live.includes(u.bait)) u.tgt = u.bait;
      this.stepBoost(u, d); if (u.role === 'S') { this.addMp(u, MANA.regen * d); if (u.mp >= R.mp && this.mend(u)) return } let t = u.tgt, D = t ? this.dist(u, t) : 99; const reach = this.reach(u);
      // เป้าที่เลือกไว้เดินไปไม่ถึงแต่มีศัตรูอยู่ในระยะ ให้ตีตัวที่ตีถึงก่อน ไม่ยืนเฉย
      if (D > reach && this.clock - u.last > .5) { const e = this.close(u); if (e) { t = u.tgt = e; D = this.dist(u, e); u.stick = this.clock + 1.6 } }
      const m = R.sp * 1.15 * (u.rush ? 1.45 : 1) * (this.rush ? 1.25 : 1) * d; u.on = t && D <= reach ? t : null;
      if (u.on) {
        u.last = this.clock; u.look = this.gap(u, t) >= 0 ? 1 : -1; this.meet(u, t); if (!S.live.includes(u) || !u.on) return;
        if (u.cd <= 0) { if (!(R.mp && u.role !== 'S' && u.mp >= R.mp && this.ripe(u, d) && this.cast(u, t))) this.swing(u, t); return }
        // แครี่กับซัพพอร์ตถอยระหว่างรอตีครั้งต่อไป
        if (u.role === 'R' || u.role === 'S') { const e = this.threat(u, 1.9); if (e && u.cd < R.int - .35) this.flee(u, e, m * .8) } return;
      }
      if (R.sp <= 0) return; u.look = 1;
      if (u.role === 'S') { const e = this.threat(u, 1.8); if (e) return this.flee(u, e, m); const o = this.lead(u); if (o && !(t && o.on && this.clock - u.last > 2)) { const x = o.x - dir * 1.3; if (this.dist(u, { x, z: o.z }) > .35) this.walk(u, x, o.z, m * 1.15); return } }
      if (t) {
        const s = this.gap(u, t) >= 0 ? 1 : -1; u.look = s;
        // แครี่ไม่เดินล้ำหน้าตัวชนของทีม
        if (R.rg) { const f = S.live.some(w => (w.role === 'T' || w.role === 'F') && !w.trip), k = f && this.clock - u.last < 3 && !S.live.some(w => (w.role === 'T' || w.role === 'F') && this.gap(u, w) > .8) ? .2 : 1; this.walk(u, t.x, t.z, m * k) }
        else { const a = this.around(u, t); this.walk(u, t.x - dir * s * Math.cos(a) * 1.4, t.z + Math.sin(a) * 1.4 / RZ, m) }
      }
    }
    // รอจังหวะปล่อยสกิล: นักสู้รอให้มีศัตรูในวงอย่างน้อย 2 ตัว ไม่เกิน 2 วินาที แทงก์รอให้มีเพื่อนต้องช่วยหรือตัวเองเริ่มเจ็บ
    ripe(u) {
      if (u.role === 'R') return true; if (!u.full) u.full = this.clock; const wait = this.clock - u.full; let ok = wait > 2; if (u.role === 'F') ok = ok || u.S.foe.live.filter(e => this.near(u, e, MANA.spinR)).length > 1; else ok = ok || this.hp(u) < this.max(u) * .75 || u.S.foe.live.filter(e => e.on && e.on !== u && this.near(u, e, MANA.tauntR)).length > 0; if (ok) u.full = 0; return ok;
    }
    // ตัวประชิดกระจายล้อมเป้า ไม่ยืนทับจุดเดียวกัน
    around(u, t) { let i = 0; for (const w of u.S.live) if (w !== u && w.tgt === t && !ROLE[w.role].rg && w.n < u.n) i++; return SLOT[Math.min(i, SLOT.length - 1)] }
    // ---------- สกิลมานาของแต่ละบทบาท
    cast(u, t) {
      const S = u.S, R = ROLE[u.role], p = this.power(u); let hit = [];
      if (u.role === 'T') { hit = S.foe.live.filter(e => !e.lock && this.near(u, e, MANA.tauntR)); for (const e of hit) { e.bait = u; e.baitT = this.clock + MANA.taunt; e.tgt = u } this.shield(u, this.max(u) * MANA.shield); u.cd = .5 }
      else if (u.role === 'F') { hit = S.foe.live.filter(e => this.near(u, e, MANA.spinR)); const v = Math.round(p * R.atk * MANA.spin / 100) * 100; for (const e of hit) this.shots.push({ at: this.clock + CFG.delay, u, t: e, v }); u.cd = R.int }
      else { const e = S.foe.live.filter(e => this.dist(u, e) <= R.rg + .6).sort((a, b) => this.hp(a) - this.hp(b) || a.n - b.n)[0] || t, v = Math.round(p * R.atk * MANA.snipe / 100) * 100, far = Math.max(.12, this.dist(u, e) * .06); hit = [e]; this.shots.push({ at: this.clock + CFG.delay + far, u, t: e, v }); u.cd = R.int; this.ev('cast', { u, hit, far }); u.mp = 0; return true }
      u.mp = 0; this.ev('cast', { u, hit }); return true;
    }
    mend(u) {
      if (!this.lead(u)) return false;   // เหลือแต่ซัพพอร์ต เลิกฟื้นเลือดแล้วสู้ให้จบ
      const S = u.S, o = S.live.filter(w => !w.lock && this.near(u, w, 4.2) && this.hp(w) < this.max(w) * .82).sort((a, b) => this.hp(a) / this.max(a) - this.hp(b) / this.max(b) || a.n - b.n)[0]; if (!o) return false;
      this.heal(o, this.power(u) * MANA.heal); const c = S.live.filter(w => w.role === 'R' && !w.lock).sort((a, b) => this.dist(u, a) - this.dist(u, b) || a.n - b.n)[0]; if (c) this.addMp(c, MANA.gift); u.mp = 0; this.ev('cast', { u, hit: [o], c }); return true;
    }
    // กันไม่ให้ตัวละครซ้อนกัน
    spread(d) {
      const A = [...this.sides[0].live, ...this.sides[1].live]; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], min = 1.22, dx = b.x - a.x, dz = (b.z - a.z) * RZ * .8, D = Math.sqrt(dx * dx + dz * dz); if (D >= min) continue; const k = (min - D) * Math.min(1, d * 6), nx = D > .02 ? dx / D : 0, nz = D > .02 ? dz / D : (a.n < b.n ? 1 : -1), fa = ROLE[a.role].sp > 0 && !a.lock ? .5 : 0, fb = ROLE[b.role].sp > 0 && !b.lock ? .5 : 0; a.x -= nx * k * fa; a.z -= nz * k * fa / RZ; b.x += nx * k * fb; b.z += nz * k * fb / RZ }
      for (const u of A) { u.z = Math.max(ZMIN, Math.min(ZMAX, u.z)); u.x = Math.max(0, Math.min(LEN, u.x)) }
    }
    defeat(S, a, t) {
      const E = t.S; if (!E.live.includes(t)) return;
      if (this.o.rise && !t.token && !E.rose) { E.rose = true; t.hurt = this.max(t) * .5; t.lock = 0; this.say(t, 'ลุกอีกรอบ'); this.ev('boost', { u: t, o: t }); return }
      const { x, z } = t; this.leave(E, t); t.gone = true; if (!t.token) E.fallen.push(t); S.stats.retire++; this.ev('retire', { u: t, a });
      if (t.id === 'GR-01') { const s = this.top(E); if (s) E.soul.push(s); this.say(t, 'พืชขึ้นแทน'); this.sow(E, x, z, E.teamOn ? 1000 * t.star : 0) }
      if (!E.lost && !t.token) { E.lost = true; for (const w of E.live.slice()) if (this.pat(w) === 'lostSow') this.sow(E, x, z, this.bonus(w), w) }
      if (a && a !== S.vg && S.live.includes(a)) {
        a.kills++;
        if (a.c.num === 16 && a.kills === 1) { const s = this.top(S); if (s) { S.soul.push(s); this.say(a, 'เติมโซล 1') } }
        if (this.pat(a) === 'kill2' && a.kills === 2) { this.buff(a, this.bonus(a)); this.say(a, 'ชนะ 2 ตัว +' + this.bonus(a)) }
        if (a.id === 'EC-05' && !a.r.mute && S.soul.length) { const o = this.lockable(S)[0]; if (o) { a.r.mute = true; this.paySB(S, 1); this.lock(S, o, a); if (S.teamOn) this.buff(S.vg, 2000 * a.star) } }
        if (a.id === 'TI-05' && this.canShift(S, a)) { const o = S.foe.live.filter(e => !e.token && this.near(a, e, 6)).sort((p, q) => this.hp(p) - this.hp(q))[0]; if (o && this.dist(a, o) > 1.6) { this.shift(S, a, o.x - S.dir * .9, o.z); if (S.teamOn) this.buff(a, 2000 * a.star); this.say(a, 'พุ่งไปเก็บตัวต่อไป') } }
      }
      if (!S.firstHit) { S.firstHit = true; for (const w of S.live) if (w !== a && this.pat(w) === 'friendHit') { this.buff(w, this.bonus(w)); this.say(w, '+' + this.bonus(w)) } }
      this.combo(S);
    }
    // คอมโบ: ชนะศัตรู นับ 1
    combo(S) {
      const n = ++S.count; this.ev('combo', { S, n });
      if (n === 2) for (const w of S.live) if (this.pat(w) === 'comboHeal' && S.soul.length) { this.paySB(S, 1); w.hurt = 0; this.buff(w, this.bonus(w)); this.say(w, 'เลือดเต็ม +' + this.bonus(w)) }
      if (n === CFG.combo) {
        for (const w of S.live) { if (this.pat(w) === 'fourth') { this.buff(w, this.bonus(w)); this.say(w, 'คอมโบ 4 +' + this.bonus(w)) } if (w.id === 'TI-03') { this.draw(S); this.say(w, 'จั่ว 1 ใบ') } }
        if (S.vg.id === 'TI-06' && !S.vg.r.mara) { S.vg.r.mara = true; this.draw(S); const v = S.foe.live.slice().sort((a, b) => this.hp(b) - this.hp(a))[0]; if (S.teamOn && S.moved) this.buff(S.vg, 3000 * S.vg.star); if (v) { this.ev('mara', { S, u: S.vg, v }); this.wound(S, S.vg, v, Math.max(this.max(v) * .55, 0)) } }
      }
    }

    // ---------- บูสต์ของตัวหนุน
    stepBoost(u, d) {
      if (u.role !== 'S') return; u.boostT -= d; if (u.boostT > 0) return; const o = (u.ld && u.ld.on && !u.ld.lock && this.near(u, u.ld, 3.2) && u.S.live.includes(u.ld) ? u.ld : null) || this.pal(u, 3.2, w => !!w.on); if (!o) return; u.boostT = CFG.boostT; const S = u.S;
      let v = this.power(u) * CFG.boost; u.r.b = (u.r.b || 0) + 1;
      if (u.id === 'CI-01') v += (S.vg.id === 'CI-06' ? 3000 : 0) + (S.teamOn ? this.bonus(u) : 0);
      if (u.id === 'CI-03') { if (S.teamOn) v += this.bonus(u); if (S.restood && !u.r.fl) { u.r.fl = true; this.draw(S); this.say(u, 'จั่ว 1 ใบ') } }
      o.next += v; this.heal(o, this.power(u) * .12); this.ev('boost', { u, o });
      if (u.id === 'TI-02' && u.r.b === 1) { const w = S.alive.filter(z => z !== u && z !== o && z.role !== 'S' && !this.fighting(z) && this.canShift(S, z) && this.dist(z, o) > 1.6).sort((a, b) => this.dist(a, o) - this.dist(b, o))[0]; if (w) { this.shift(S, w, o.x - S.dir * .5, o.z + (o.z > 2 ? -.7 : .7)); if (S.teamOn) this.buff(w, 2000 * u.star); this.say(u, 'เรียก ' + w.c.name + ' มาช่วย') } }
      if (this.pat(u) === 'sowPay' && !u.r.sow && S.soul.length) { u.r.sow = true; this.paySB(S, 1); this.sowBy(S, u, this.bonus(u)) }
    }

    // ---------- สั่งย้ายจุด: วิ่งไปจุดที่กำหนด ระหว่างวิ่งไม่ตี
    canShift(S, u) { return this.phase === 'battle' && !this.out(u) && ROLE[u.role].sp > 0 }
    shift(S, u, x, z) {
      if (!this.canShift(S, u)) return false;
      u.trip = { to: { x: Math.max(.3, Math.min(LEN - .3, x)), z: Math.max(ZMIN, Math.min(ZMAX, z)) }, leg: 'dash', p: 0 }; u.tgt = u.on = null; const first = !S.moved; S.moved = true; this.ev('move', { S, u });
      if (u.id === 'TI-01' && !u.r.buoy) { u.r.buoy = true; this.draw(S); this.discard(S, 1); this.say(u, 'จั่ว 1 ทิ้ง 1'); if (S.teamOn) this.buff(u, this.bonus(u)) }
      if (this.pat(u) === 'moveSelf' && !u.r.ms) { u.r.ms = true; this.buff(u, this.bonus(u)); this.say(u, '+' + this.bonus(u)) }
      for (const w of S.live) { const p = this.pat(w); if (p === 'rowSwap' && w !== u && !w.r.row) { w.r.row = true; this.buff(w, this.bonus(w)); this.buff(u, this.bonus(w)); this.say(w, 'ย้ายจุด +' + this.bonus(w)) } if (first && p === 'moveVg') { this.buff(S.vg, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) } if (first && p === 'moveOne') { this.buff(u, this.bonus(w)); this.say(w, u.c.name + ' +' + this.bonus(w)) } }
      return true;
    }
    // ท้ายรอบ: ทุกตัวเดินเร็วและตีแรงขึ้น รอบจะได้ไม่ค้าง
    get rush() { return this.phase === 'battle' && this.t <= CFG.rush }
    // ตั้งแต่รอบ 6 แวนการ์ดบุกป้อมแรงขึ้นรอบละ 4000 แมตช์จะได้ไม่ยืด
    get late() { return Math.max(0, this.round - CFG.late) * CFG.lateUp }

    // ---------- โทเคนพืชของ Grove
    sowBy(S, u, up) { return this.sow(S, u.x + S.dir * 1.2, u.z, up, u) }
    sow(S, x, z, up, by) {
      const own = v => S.dir > 0 ? v : LEN - v, all = [...S.live, ...S.foe.live]; let c = null; for (const [a, b] of [[0, 0], [0, .8], [0, -.8], [-.9, .4], [-.9, -.4], [0, 1.5], [0, -1.5]]) { const q = { x: own(Math.max(.5, Math.min(10.5, own(x) + a))), z: Math.max(0, Math.min(4, z + b)) }; if (!all.some(w => this.dist(w, q) < .68)) { c = q; break } } if (!c) return null;
      S.sown++; const t = this.unit(S, FV.PLANT, 1); Object.assign(t, { token: true, placed: true }); this.enter(S, t, c.x, c.z); if (up) this.buff(t, up); this.ev('sow', { S, u: t }); if (by) this.say(by, 'เรียกพืช');
      for (const w of S.live) if (w.id === 'GR-05' && !w.r.larch) { w.r.larch = true; const v = 3000 + (S.teamOn && this.near(w, t, 3) ? this.bonus(w) : 0); this.buff(w, v); this.say(w, '+' + v) }
      if (!S.grew) { S.grew = true; for (const w of S.live) { const p = this.pat(w); if (p === 'grewSelf') { this.buff(w, this.bonus(w)); this.say(w, '+' + this.bonus(w)) } if (p === 'grewVg') { this.buff(S.vg, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) } } }
      return t;
    }

    // ---------- การล็อกของ Eclipse
    lockable(S, from, r) { return S.foe.live.filter(u => !u.lock && (!from || this.near(from, u, r))).sort((a, b) => this.prog(b) - this.prog(a)) }
    lock(S, u, by) {
      if (!u || u.lock || !u.S.live.includes(u)) return false; u.trip = null; u.tgt = u.on = null; u.lock = this.clock + FV.LOCK_SEC; this.ev('lock', { S, u }); if (by) this.say(by, 'ล็อก ' + u.c.name);
      if (S.vg.id === 'EC-06' && S.teamOn && !S.vg.r.two && S.foe.locked.length > 1) { S.vg.r.two = true; this.buff(S.vg, this.bonus(S.vg)); this.say(S.vg, 'ล็อกพร้อมกัน 2 ตัว +' + this.bonus(S.vg)) }
      const first = !S.didLock; S.didLock = true; if (!first) return true;
      for (const w of S.live) {
        const p = this.pat(w); if (w.id === 'EC-01') { this.draw(S); this.say(w, 'จั่ว 1 ใบ') }
        if (p === 'lockVg') { this.buff(S.vg, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) }
        if (p === 'lockPay' && S.soul.length) { const o = S.alive.filter(x => x !== w && this.near(x, u, 3)).sort((a, b) => b.hurt - a.hurt)[0]; if (o) { this.paySB(S, 1); o.hurt = 0; this.buff(o, this.bonus(w)); this.say(w, o.c.name + ' +' + this.bonus(w)) } }
        if (w.id === 'EC-02' && S.cb) { const o = this.lockable(S, u, 3)[0]; if (o) { this.payCB(S, 1); this.lock(S, o, w); if (S.teamOn) this.buff(w, 2000 * w.star) } }
      }
      return true;
    }
    unlock(S, u) { u.lock = 0; this.ev('unlock', { S, u }); const F = S.foe; if (F.unlocked) return; F.unlocked = true; for (const w of F.live) if (this.pat(w) === 'unlockSelf') { this.buff(w, this.bonus(w)); this.say(w, '+' + this.bonus(w)) } }

    // ---------- ของตกในสนาม ยูนิตที่ว่างเดินไปเก็บเอง
    spawn() {
      let z = 0; for (let i = 0; i < 12; i++) { z = .2 + this.R() * 3.6; if (!this.items.some(o => Math.abs(o.z - z) < 1.1)) break }
      const it = { id: uid++, kind: this.R() < LOOT.coin ? 'coin' : 'box', x: 5.2 + this.R() * 1.6, z, at: this.clock, left: LOOT.life, wait: .4 + this.R() * 1.2, seen: [], done: false }; this.items.push(it); this.ev('drop', { it }); return it;
    }
    comer(S, it) { return S.live.find(u => u.trip && u.trip.it === it) || null }
    canFetch(S, u) { return !!u && u.S === S && this.canShift(S, u) }
    fetcher(S, it) { const v = u => this.dist(u, it) + (this.fighting(u) ? 5 : 0) + (u.role === 'T' ? 1.5 : u.role === 'S' ? -.8 : 0); return S.live.filter(u => this.canFetch(S, u)).sort((a, b) => v(a) - v(b))[0] || null }
    fetch(S, it, u) { if (!it || it.done || this.comer(S, it)) return null; u = u || this.fetcher(S, it); if (!this.canFetch(S, u)) return null; u.trip = { it, leg: 'go', p: 0 }; u.tgt = u.on = null; this.ev('fetch', { S, u, it }); return u }
    recall(u) { if (!u || !u.trip) return false; u.trip = null; return true }
    take(S, u, it) { it.done = true; S.loot[it.kind]++; if (it.kind === 'coin') S.gold += LOOT.gold; else this.draw(S); u.trip = null; this.ev('take', { S, u, it }) }
    stepLoot(d) {
      while (this.dropAt.length && this.clock >= this.dropAt[0]) { this.dropAt.shift(); this.spawn() }
      for (const it of this.items) if (!this.sides.some(S => this.comer(S, it))) { it.left -= d; if (it.left <= 0) { it.done = true; this.ev('expire', { it }) } }
      for (const S of this.sides) for (const u of S.live) {
        const t = u.trip; if (!t || u.lock) continue; if (t.leg === 'dash') { t.p += d; u.look = (t.to.x - u.x) * S.dir >= -.05 ? 1 : -1; if (this.walk(u, t.to.x, t.to.z, CFG.dash * d) || t.p > 5) u.trip = null; continue }
        if (t.it.done) { u.trip = null; continue } if (t.leg === 'pick') { t.p += d; if (t.p >= LOOT.pick) this.take(S, u, t.it); continue } const gx = t.it.x - S.dir * .45; u.look = (gx - u.x) * S.dir >= -.05 ? 1 : -1; if (this.walk(u, gx, t.it.z, LOOT.speed * d)) { u.look = 1; t.leg = 'pick' }
      }
      this.items = this.items.filter(i => !i.done);
    }

    // ---------- เดินเวลา
    // เดินทีละก้าวเท่ากันเสมอ limit = ก้าวไกลสุดที่เดินได้ตอนนี้ (ใช้รอเครื่องคู่แข่ง)
    tick(dt) {
      if (this.phase !== 'battle' || this.over || this.busy) return;
      for (this.acc = Math.min(.5, this.acc + dt); this.acc >= .05 && !this.busy && this.phase === 'battle' && this.n < this.limit; this.acc -= .05) this.step(.05);
    }
    step(d) {
      this.n++; this.clock += d; this.t = Math.max(0, this.t - d); const [A, B] = this.sides; for (const i of this.cue[this.n] || []) this.act(this.sides[i]);
      for (const S of this.sides) {
        for (const u of S.locked) if (u.lock <= this.clock) this.unlock(S, u);
        for (const u of S.live) if (u.buffs.some(b => b.until && b.until <= this.clock)) { u.buffs = u.buffs.filter(b => !b.until || b.until > this.clock); u.hurt = Math.min(u.hurt, this.max(u) - 100) }
      }
      if (!this.opened && this.clock >= CFG.open) { this.opened = true; for (const S of this.sides) for (const w of S.live) if (this.pat(w) === 'first') { this.buff(w, this.bonus(w)); this.say(w, '+' + this.bonus(w)) } }
      this.stepLoot(d); for (const S of this.n % 2 ? [A, B] : [B, A]) for (const u of S.live.slice()) if (!u.lock && !u.trip && S.live.includes(u)) this.stepUnit(u, d);
      this.spread(d); this.stepHits();
      this.aiT += d; if (this.aiT > .5) { this.aiT = 0; for (const S of this.sides) { this.aiLoot(S); this.tactics(S); if (S.ai) this.aiAct(S) } }
      const a = A.live.length, b = B.live.length; if (!a || !b) return this.finish(a ? A : b ? B : null);
      if (this.t <= 0) { const h = S => S.live.reduce((s, u) => s + this.hp(u), 0), x = h(A), y = h(B); this.finish(x === y ? null : x > y ? A : B) }
    }
    // จบการสู้ของยูนิต: แวนการ์ดฝั่งที่เหลือบุกป้อม
    finish(S) { this.phase = 'siege'; this.won = S; this.busy = true; this.items = []; this.shots = []; this.ev('won', { S }); this.current = (S ? this.assault(S) : Promise.resolve()).then(() => { this.busy = false; if (this.phase !== 'over') this.endBattle() }) }
    endBattle() { this.phase = 'end'; for (const S of this.sides) { for (const u of [...S.all(), ...S.live]) { u.buffs = []; u.trip = u.tgt = u.on = null } if (S.hand.length > CFG.handMax) this.discard(S, S.hand.length - CFG.handMax) } this.ev('roundEnd', { S: this.won, hit: this.hitFort }) }

    // แวนการ์ดบุกป้อม: ฝั่งรับเลือก Guard ก่อน แล้วฝั่งบุกค่อยเปิด Drive ป้อมเสียครั้งละ 1
    async assault(S) {
      const E = S.foe, H = this.H, A = S.vg, x = { S, E, A, T: E.vg, row: 2, isVg: true, onVg: true, guards: [], shield: 0, add: 0, help: S.live.filter(u => !u.token).length * CFG.help + this.late, drives: S.drives };
      x.atk = () => this.power(A) + x.add + x.help; x.need = () => this.need(x); x.def = () => x.shield; await H.stage('windup', x);
      for (const id of await H.guard(E, x) || []) { const i = E.hand.indexOf(id); if (i < 0) continue; E.hand.splice(i, 1); E.drop.push(id); x.shield += this.shieldOf(E, id, x); x.guards.push(id); if (FV.CARDS[id].num === 25) { const s = this.top(E); if (s) E.soul.push(s) } E.stats.guard++ }
      if (x.guards.length) await H.stage('guarded', x);
      for (let i = 0, n = x.drives; i < n; i++) { const id = this.top(S); if (!id) break; const c = FV.CARDS[id], tr = this.trigger(S, c, x, 'drive'); await H.stage('drive', { x, S, c, i, n, ...tr }); S.hand.push(id); this.ev('hand', { S }) }
      x.hit = x.shield < x.need(); this.hitFort = x.hit; await H.stage('clash', x);
      if (x.hit) {
        S.stats.hit++; const id = this.top(E); if (id) { const c = FV.CARDS[id], tr = this.trigger(E, c, x, 'damage'); E.dmg.push({ id, up: true }); E.gold++; await H.stage('damage', { x, S: E, c, i: 0, n: 1, ...tr }) }
        if (E.dmg.length >= this.life) { this.ev('fall', { S: E }); if (!this.o.party) { this.over = S; this.phase = 'over'; await H.stage('over', { win: S }); return } }
      }
      for (const w of S.live) if (w.c.num === 26 && S.soul.length) { this.paySB(S, 1); this.draw(S); this.say(w, 'จั่ว 1 ใบ') }
      await H.stage('back', x);
    }

    // ---------- สกิลสั่งใช้ของแวนการ์ด รอบละครั้ง
    canAct(S) {
      if (this.phase !== 'battle' || this.busy || S.ignited || S.cb < 1) return false; const id = S.vg.id;
      if (id === 'CI-06') return S.fallen.length > 0; if (id === 'GR-06') return S.foe.live.length > 0; if (id === 'EC-06') return this.lockable(S).length > 0; return false;
    }
    act(S) {
      if (!this.canAct(S)) return false; const V = S.vg; this.payCB(S, 1); S.ignited = true; this.ev('ignite', { S, u: V });
      if (V.id === 'CI-06') {
        // เรียกตัวที่แข็งที่สุดซึ่งล้มไปแล้วกลับมาสู้ต่อ
        const f = S.fallen.slice().sort((a, b) => b.c.pow + b.star * 3000 - a.c.pow - a.star * 3000)[0], o = this.pal({ S, x: S.dir > 0 ? 3 : LEN - 3, z: 2 }), at = o || { x: S.dir > 0 ? 3 : LEN - 3, z: 2 }; S.restood = true; S.fallen = S.fallen.filter(w => w !== f);
        f.buffs = []; this.enter(S, f, Math.max(.5, Math.min(LEN - .5, at.x - S.dir * .8)), Math.max(0, Math.min(4, at.z + .3))); if (S.teamOn) this.buff(f, FV.IGNITE_UP * V.star); f.hurt = Math.round(this.max(f) * .4); this.ev('deploy', { S, u: f }); this.say(f, 'ลุกอีกรอบ');
        for (const w of S.live) {
          const p = this.pat(w); if (w.id === 'CI-05' && !w.r.ash) { w.r.ash = true; w.hurt = 0; if (S.teamOn) this.buff(w, 2000 * w.star); this.say(w, 'เลือดเต็ม') }
          if (p === 'vgUp') { this.buff(V, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) }
          if (p === 'fullLane') { for (const o of S.live) if (o !== w && this.near(o, w)) this.buff(o, this.bonus(w)); this.say(w, 'เพื่อนรอบตัว +' + this.bonus(w)) }
          if (p === 'paySelf' && S.soul.length && !w.r.pay) { w.r.pay = true; this.paySB(S, 1); w.hurt = 0; this.buff(w, this.bonus(w)); this.say(w, 'เลือดเต็ม +' + this.bonus(w)) }
        }
      } else if (V.id === 'GR-06') {
        const n = FV.BLOOM, e = S.foe.live.slice().sort((a, b) => this.prog(b) - this.prog(a))[0], own = v => S.dir > 0 ? v : LEN - v, x = e ? own(Math.max(.6, Math.min(8, own(e.x) - 1.2))) : own(4), z = e ? e.z : 2, up = S.teamOn ? 1000 * V.star : 0; for (let i = 0; i < n; i++) this.sow(S, x, z + (i - (n - 1) / 2) * .8, up); if (S.plants.length >= 4) { this.buff(V, 10000); this.say(V, 'พืช 4 ตัว +10000') }
      } else {
        const c = this.crowd(S), L = this.lockable(S, c, 2).slice(0, FV.LOCK_MAX), O = S.live.filter(w => this.near(w, c, 3.2)); for (const u of L) this.lock(S, u, null); if (S.foe.vg.c.g >= 3) { for (const w of O) this.buff(w, FV.LOCK_UP); this.say(V, 'เพื่อนรอบจุดล็อก +' + FV.LOCK_UP) }
      }
      return true;
    }
    // ศัตรูที่มีพวกอยู่รอบตัวมากที่สุด
    crowd(S) { const a = this.lockable(S), n = u => a.filter(w => this.near(u, w, 2)).length; return a.slice().sort((p, q) => n(q) - n(p))[0] }
    shieldOf(S, id) {
      const c = FV.CARDS[id]; let s = c.shield;
      if (id === 'CI-04' && S.vg.c.g >= 3) s += 10000; if (id === 'TI-04' && S.moved) s += 10000; if (id === 'GR-04') s += 5000 * Math.min(3, S.sown); if (id === 'EC-04' && S.didLock) s += 10000;
      if (c.num === 21 && S.start >= 4) s += 5000; if (c.num === 27 && S.dmg.length >= this.life / 2) s += 10000; return s;
    }
    // ทริกเกอร์: ฝั่งบุกได้พลังแวนการ์ด ฝั่งที่เสียป้อมได้ของปลอบใจ
    trigger(S, c, x, kind) {
      if (!c.trig) return { trig: null }; const out = { trig: c.trig, heal: false };
      if (kind === 'drive') { out.pow = c.trig === 'CRITICAL' ? 20000 : 10000; x.add += out.pow; const b = FV.TRIG_BONUS * S.vg.star; x.add += b } else if (c.trig === 'CRITICAL' || c.trig === 'FRONT') { S.gold += 2; out.gold = 2 }
      if (c.trig === 'DRAW') this.draw(S);
      if (c.trig === 'HEAL' && S.dmg.length && S.dmg.length >= S.foe.dmg.length) { S.drop.push(S.dmg.pop().id); out.heal = true; this.ev('heal', { S }) }
      return out;
    }

    // ---------- AI
    aiPrep(S) {
      this.ride(S);
      const score = id => { const c = FV.CARDS[id], k = this.copies(S, id, 1).length; return (k >= 2 ? 12 : k ? 4 : 0) + (c.num <= 6 ? 2 : 0) + (c.g <= S.vg.c.g ? 3 : c.g === S.vg.c.g + 1 ? 0 : -9) + c.g };
      for (let r = 0; r < 6; r++) {
        for (; ;) { const o = S.shop.map((id, i) => id && FV.CARDS[id].cost <= S.gold ? [score(id), i] : null).filter(Boolean).sort((a, b) => b[0] - a[0])[0]; if (!o || o[0] < 1) break; const own = S.all().length - 1; if (own >= S.lv + 4 && o[0] < 6) break; if (this.buy(S, o[1])) break }
        const own = S.all().filter(u => u !== S.vg && u.c.g <= S.vg.c.g).length;
        if (own > S.lv && S.gold >= 4 && this.buyXp(S)) continue; if (S.gold >= 6) { this.reroll(S); continue } break;
      }
      this.arrange(S);
      for (const u of S.rears) { const p = this.placeSkill(S, u); if (p && (p.cost !== 'CB1' || S.cb > 2)) p.run() }
      const spare = S.bench.filter(u => u && this.copies(S, u.id, u.star).length < 2 && u.c.g < S.vg.c.g - 1); if (S.bench.filter(Boolean).length > 5) for (const u of spare.slice(0, 2)) this.sell(S, u);
    }
    // แทงก์กับนักสู้ยืนหน้าคนละแถว แครี่อยู่หลังสุด ซัพพอร์ตอยู่กลาง
    arrange(S) {
      const pool = S.all().filter(u => u !== S.vg); S.field.fill(null); S.bench = Array(CFG.benchSize).fill(null);
      const w = u => this.power(u) + (u.role === 'T' ? 2500 : u.role === 'F' ? 1500 : 0), can = pool.filter(u => u.c.g <= S.vg.c.g).sort((a, b) => w(b) - w(a)), use = [], names = new Set();
      while (use.length < S.lv && use.length < can.length) { const n = r => new Set(use.filter(u => u.role === r).map(u => u.id)).size, v = u => { const k = n(u.role), dup = use.some(o => o.id === u.id); return w(u) + (dup ? -2500 : k === 0 ? 3000 : k === 1 || k === 3 ? 1500 : 0) }; use.push(can.filter(u => !use.includes(u)).sort((a, b) => v(b) - v(a))[0]) } for (const u of use) names.add(u.id);
      for (const u of can.filter(u => !use.includes(u))) { if (names.size + 1 >= FV.TEAM[S.team].need) break; if (!names.has(u.id)) { use[use.length - 1] = u; names.add(u.id) } }
      const lanes = shuffle([1, 2, 3]).concat(shuffle([0, 4])), put = (u, l, c) => { while (c > 0 && S.field[l * COLS + c]) c--; S.field[l * COLS + c] = u }, main = use.filter(u => u.role === 'T' || u.role === 'F'), back = use.filter(u => !main.includes(u)), L = [];
      main.forEach((u, i) => { const l = lanes[i % 5]; L.push(l); put(u, l, u.role === 'T' ? 4 : 3) }); back.forEach((u, i) => put(u, L.length ? L[i % L.length] : lanes[i % 5], u.role === 'S' ? 2 : rnd(2)));
      for (const u of use) u.placed = true; let b = 0; for (const u of pool) if (!use.includes(u)) { if (b < CFG.benchSize) S.bench[b++] = u }
    }
    aiLoot(S) {
      const k = S.idx;
      for (const it of this.items) { if (it.seen[k] || this.clock - it.at < it.wait) continue; it.seen[k] = true; if (this.comer(S, it)) continue; const u = this.fetcher(S, it); if (u && !this.fighting(u) && this.near(u, it, 4) && this.R() < LOOT.ai) this.fetch(S, it, u) }
    }
    // Tide วิ่งไปรุมจุดที่เพื่อนกำลังสู้อยู่เอง ไม่ต้องสั่ง
    tactics(S) {
      if (S.team !== 'TI' || this.clock < S.moveAt) return; const o = S.alive.find(w => w.on && w.role !== 'S'), u = o && S.alive.filter(w => w !== o && w.role !== 'S' && !this.fighting(w) && this.canShift(S, w) && !this.near(w, o, 2.4)).sort((a, b) => this.dist(a, o) - this.dist(b, o))[0];
      if (u) { S.moveAt = this.clock + 4; this.shift(S, u, o.x - S.dir * .3, o.z + (o.z > 2 ? -.8 : .8)) }
    }
    // บอตเลือกจังหวะใช้สกิลแวนการ์ด
    aiAct(S) { if (!this.canAct(S)) return; const n = S.foe.live.length; if (S.team === 'CI' ? S.fallen.length > 1 || S.live.length <= S.start / 2 : S.team === 'GR' ? this.clock > 3 : this.lockable(S, this.crowd(S), 2).length >= Math.min(3, n) && this.clock > 3 || this.clock > 10) this.act(S) }
    aiGuard(S, x) {
      const d = S.dmg.length, need = x.need(), best = this.bestGuard(S, need, x); if (!best) return [];
      if (d + 1 >= this.life) return this.bestGuard(S, need + 10000, x) || best; if (d >= this.life * .6) return best.length <= 3 ? best : []; return best.length === 1 && S.hand.length > 3 || best.length === 2 && S.hand.length > 6 ? best : [];
    }
    bestGuard(S, need, x) {
      const h = S.hand.slice().sort((a, b) => this.shieldOf(S, b, x) - this.shieldOf(S, a, x)).slice(0, 10); let best = null, bs = 1e9;
      for (let m = 1; m < 1 << h.length; m++) { let s = 0, k = 0; for (let i = 0; i < h.length; i++) if (m >> i & 1) { s += this.shieldOf(S, h[i], x); k++ } if (s >= need) { const v = s + k * 4000; if (v < bs) { bs = v; best = m } } }
      return best === null ? null : h.filter((_, i) => best >> i & 1);
    }
  }
  FV.Engine = Engine;

  // ---------- เก็บและคืนสภาพทีม ใช้ส่งข้ามเครื่องและเก็บทีมบอต
  const du = u => u && { id: u.id, star: u.star, placed: u.placed, asked: !!u.asked, b: u.buffs.filter(b => b.keepOnce).map(b => b.v) };
  const KEEP = ['hand', 'deck', 'drop', 'soul', 'shop'], NUM = ['fernUp', 'freeRivet', 'gold', 'xp', 'lv', 'lock', 'didLock', 'income', 'ai', 'name', 'team'];
  FV.dump = S => { const o = { vg: du(S.vg), field: S.field.map(du), bench: S.bench.map(du), dmg: S.dmg.map(d => [d.id, d.up ? 1 : 0]), stats: { ...S.stats } }; for (const k of KEEP) o[k] = S[k].slice(); for (const k of NUM) o[k] = S[k]; return o };
  FV.undump = (E, o) => {
    const S = new Side(E, o.team, o.name, !!o.ai), mk = d => { if (!d) return null; const u = E.unit(S, d.id, d.star); u.placed = d.placed; u.asked = d.asked; u.buffs = d.b.map(v => ({ v, crit: 0, until: 0, keepOnce: true })); return u };
    for (const k of KEEP) S[k] = o[k].slice(); for (const k of NUM) S[k] = o[k]; S.dmg = o.dmg.map(([id, up]) => ({ id, up: !!up })); S.field = o.field.map(mk); S.bench = o.bench.map(mk); S.vg = mk(o.vg); S.vg.vg = true; S.stats = { ...o.stats }; return S;
  };
  FV.newSide = (E, team, name, ai) => { const S = new Side(E, team, name, ai); for (let i = 0; i < 4; i++) E.draw(S, true); return S };
  // ให้คู่หนึ่งสู้กันจนจบแบบไม่มีภาพ คืนผลและสภาพทีมหลังสู้
  FV.fight = async (a, b, seed, round, life) => {
    let E; E = new Engine({ stage: async () => { }, guard: async (S, x) => E.aiGuard(S, x) }, [a.team, b.team], { party: true, life }); E.sides = [a, b].map(o => FV.undump(E, { ...o, ai: true })); E.round = round; E.startBattle(seed); let i = 0; while (E.phase !== 'end' && i++ < 400) { E.tick(.5); if (E.busy) await E.current }
    return { win: E.won ? E.sides.indexOf(E.won) : -1, hit: E.hitFort, sides: E.sides.map((S, k) => ({ ...FV.dump(S), ai: [a, b][k].ai })), n: E.n };
  };

  // จำลองแมตช์แบบไม่มีภาพ ใช้ปรับสมดุล
  FV.simulate = async function (n, teams, o = {}) {
    const R = { win: [0, 0], avg: 0, hit: 0, siege: 0, secs: 0, stuck: 0, draw: 0, late: 0 }; let tr = 0;
    for (let g = 0; g < n; g++) {
      let E; E = new Engine({ stage: async (t, x) => { if (t === 'clash') { R.siege++; if (x.hit) R.hit++ } }, guard: async (S, x) => E.aiGuard(S, x) }, teams, o.opt); E.sides[0].ai = true; if (o.setup) o.setup(E);
      for (let r = 0; r < 40 && !E.over; r++) { E.startPrep(); E.startBattle(); tr++; let i = 0; while (!['end', 'over'].includes(E.phase) && i++ < 400) { E.tick(.5); if (E.busy) await E.current } R.secs += E.clock; if (!E.won) R.draw++; if (E.t <= 0) R.late++ }
      if (E.over) { R.win[E.sides.indexOf(E.over)]++; R.avg += E.round / n } else R.stuck++;
    }
    R.secs = +(R.secs / tr).toFixed(1); R.hit = +(R.hit / Math.max(1, R.siege)).toFixed(2); R.avg = +R.avg.toFixed(1); return R;
  };
})();
