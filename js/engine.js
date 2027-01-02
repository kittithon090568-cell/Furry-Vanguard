// กติกาศึกชานชาลา แยกจากภาพและ UI เพื่อให้จำลองผลได้
// สนามฝั่งละ 10 × 10 ช่อง ใช้ตอนวาง หลังจากนั้นยูนิตเดินอิสระ ตำแหน่ง x นับจากฐานซ้าย 0 ถึงฐานขวา 20 เรื่องภูมิประเทศอยู่ใน field.js
(function () {
  const FV = window.FV;
  const CFG = FV.CFG = {
    prep: 95, prep1: 120, battle: 75, handMax: 10, starPow: 3000, benchSize: 7, income: 5, startGold: 8, life: 13, storyLife: 6, interest: 6, lv0: 3, lvMax: 8,
    dash: 4.2, trig: FV.TRIGGER_SEC, delay: .3, rush: 20, late: 5, lateUp: 4000, help: 1000, open: 8, mateUp: 1000, combo: 4, boost: .38, boostT: 2.6,
  };
  const { LANES, COLS, LEN, ZC } = FV.GEO, NEAR = 2.9, ZMIN = -.3, ZMAX = 9.3, SPD = 1.7, HOLD = 14;
  // see = ระยะที่มองเห็นศัตรู, hp = เลือดเทียบพลัง, atk = แรงตีต่อครั้งเทียบพลัง, int = วินาทีต่อการตี, sp = ช่องต่อวินาที, rg = ระยะยิง
  const ROLE = FV.ROLE = {
    T: { name: 'แทงก์', en: 'TANK', hp: 1.6, atk: .13, int: 1.2, sp: .8, see: 2, rg: 0, mp: 60, mp0: 20, col: '#4FA8FF', skill: 'ยั่วศัตรูรอบตัวให้หันมาตี 3 วินาที และได้เกราะ', team: ['ทั้งทีมโดนตีเบาลง 8%', 'ทั้งทีมโดนตีเบาลง 16%'], tip: 'ยืนหน้า รับการโจมตีแทนเพื่อน' },
    F: { name: 'นักสู้', en: 'FIGHTER', hp: 1, atk: .2, int: 1, sp: 1, see: 2, rg: 0, mp: 60, mp0: 0, col: '#FF7A3C', skill: 'ฟันศัตรูทุกตัวรอบตัว', team: ['นักสู้ดูดเลือด 12%', 'นักสู้ดูดเลือด 25%'], tip: 'ตีแรงระยะประชิด ลุยข้างแทงก์' },
    R: { name: 'แครี่', en: 'CARRY', hp: .7, atk: .18, int: 1.15, sp: .84, see: 3.6, rg: 3.4, mp: 60, mp0: 0, col: '#D58BFF', skill: 'ยิงนัดหนักใส่ศัตรูที่เลือดน้อยสุดในระยะ', team: ['แครี่ยิงเร็วขึ้น 15%', 'แครี่ยิงเร็วขึ้น 30%'], tip: 'ยืนหลังหรือบนที่สูง ยิงไกล ทำดาเมจหลัก' },
    S: { name: 'ซัพพอร์ต', en: 'SUPPORT', hp: .8, atk: .1, int: 1.3, sp: .92, see: 3.4, rg: 3, mp: 50, mp0: 15, col: '#4BE38C', skill: 'ฟื้นเลือดเพื่อนที่เจ็บสุด และเติมมานาให้แครี่', team: ['ทั้งทีมเริ่มสู้พร้อมมานา 15', 'ทั้งทีมเริ่มสู้พร้อมมานา 30'], tip: 'ยืนหลังแถวหน้า ยิงเบา ๆ บูสต์และฟื้นเลือดเพื่อน' },
    // แวนการ์ดตอนออกมาสู้เองเมื่อยูนิตหมดสนาม
    V: { name: 'แวนการ์ด', en: 'VANGUARD', hp: 2.3, atk: .24, int: 1, sp: 1.1, see: 99, rg: 0, mp: 60, mp0: 30, col: '#FFC63D' },
    B: { name: 'บอส', en: 'BOSS', hp: 7.6, atk: .2, int: 1.5, sp: .9, see: 99, rg: 0, mp: 100, mp0: 30, col: '#FF5A2A' },
    P: { name: 'พืช', en: 'PLANT', hp: 1.05, atk: .13, int: 1.2, sp: 0, see: 1.75, rg: 0, mp: 0, mp0: 0, col: '#A6DB4E', tip: 'ไม่เดิน ยืนกันทาง' },
  };
  // มานา: ได้จากการตี การโดนตี ส่วนซัพพอร์ตฟื้นเองตามเวลา เต็มแล้วปล่อยสกิลของบทบาท
  const MANA = FV.MANA = { hit: 10, hurt: 50, regen: 6.5, taunt: 3, tauntR: 3.3, shield: .24, shieldT: 4, spin: 1.75, spinR: 2.5, snipe: 3, heal: .85, gift: 12, armor: [0, .08, .16], leech: [0, .12, .25], haste: [0, .15, .3], start: [0, 15, 30] };
  const SLOT = [0, .9, -.9, 1.75, -1.75, 2.6, -2.6];
  const LOOT = FV.LOOT = { at: [6, 18, 32], spread: 4, coin: .6, gold: 2, life: 16, speed: 2.6, pick: 1, ai: .7 };
  // เวลาคิด Guard: 18 วินาที บวก 1 วินาทีต่อการ์ดในมือใบที่ 6 ขึ้นไป บวก 5 เมื่อป้อมเหลือไม่เกิน 3 ไม่เกิน 30
  FV.guardTime = S => Math.min(30, 18 + Math.max(0, S.hand.length - 5) + (S.life <= 3 ? 5 : 0));
  const XP = FV.XP = lv => ({ 3: 4, 4: 6, 5: 10, 6: 14, 7: 18 })[lv] || 0;   // XP ที่ต้องใช้ขึ้นเลเวลถัดไป
  // คำสั่งประจำตัวยูนิต ผู้เล่นตั้งก่อนเริ่มสู้ มีได้มีเสียทุกแบบ
  const ORD = FV.ORD = {
    roam: { en: 'ROAM', th: 'เดินอิสระ', tip: 'เดินหาศัตรูเอง ตามธง ถอยเมื่อโดนประชิด', col: '#fff' },
    hold: { en: 'HOLD', th: 'อยู่กับที่', tip: 'เฝ้าจุด ตีเบาลง 25% ไม่เก็บของ เหลือแต่ HOLD สองฝั่งจะเดินเอง', col: '#8FD8FF', post: 2.2, atk: .75 },
    die: { en: 'ALL IN', th: 'สู้จนตาย', tip: 'พุ่งใส่ทันที ไม่ถอย เลือดต่ำกว่าครึ่งตีแรงขึ้น 15%', col: '#FF6A3D', up: 1.15, sp: 1.12 },
  };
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
      Object.assign(this, { E, team, name, ai, field: Array(LANES * COLS).fill(null), live: [], bench: Array(CFG.benchSize).fill(null), hand: [], drop: [], soul: [], dmg: [], gold: CFG.startGold, xp: 0, lv: CFG.lv0, shop: [], lock: false, count: 0, mate: null, sown: 0, fallen: [], blocks: E.city(), bp: FV.BUILD.start, perks: [], offer: [], pick: null, prize: 0, frees: 0, ms: 1, way: null, boss: null, plan: null, hold: false, call: null, vgOut: false, loot: { coin: 0, box: 0 }, stats: { hit: 0, guard: 0, retire: 0 } });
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
    get cap() { return this.lv + (this.perks.includes('crowd') ? 1 : 0) }
    get life() { return this.E.life - this.dmg.length }
    all() { return [this.vg, ...this.field, ...this.bench].filter(Boolean) }
  }

  class Engine {
    constructor(hooks, teams, o = {}) {
      const [ta, tb] = teams || ['CI', 'TI'];
      this.H = hooks; this.o = o; this.map = o.place || 'station'; this.SPD = SPD; this.mapv = 0; this.pulse = 0; this.booms = []; this.grid = []; this.terr = []; this.life = o.life || CFG.life; this.R = Math.random; this.n = 0; this.acc = 0; this.limit = 1e9; this.cue = {}; this.round = 0; this.phase = 'idle'; this.t = 0; this.clock = 0; this.busy = false; this.over = null;
      this.items = []; this.dropAt = []; this.shots = []; this.gear = []; this.bq = []; this.traps = []; this.boss = null; this.evt = null; this.sides = []; this.sides.push(new Side(this, ta, o.me || 'HERO', false)); this.sides.push(new Side(this, tb, o.foe || 'MIRA', true));
      this.paint();
      const F = this.sides[1]; F.lv += o.foeLv || 0; F.gold += o.foeGold || 0;
      if (o.mate) { const S = this.sides[0]; S.mate = Object.assign(this.unit(S, o.mate, 1), { mate: true, lead: !!o.mateLead, placed: true }) }
      for (const S of this.sides) for (let i = 0; i < 4; i++) this.draw(S, true);
    }
    paint() { const [A, B] = this.sides; for (const S of this.sides) { const t = FV.TEAM[S.team], same = S === B && A.team === B.team; S.css = same ? 'royal' : t.css; S.hex = same ? '#9CC4FF' : t.hex; if (S.boss) { S.css = '#4A4E58'; S.hex = '#8b919d' } } }
    unit(S, id, star) { return { uid: uid++, S, id, c: FV.CARDS[id], role: FV.CARDS[id].role, star, gone: false, lock: 0, trip: null, buffs: [], r: {}, placed: false, x: 0, z: ZC, hi: false, wall: null, post: null, path: null, hurt: 0, mp: 0, sh: 0, shT: 0, bait: null, baitT: 0, cd: 0, tgt: null, on: null, next: 0, cool: 0 } }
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
    power(u) { let p = (u.pow || u.c.pow) + (u.star - 1) * CFG.starPow; const K = u.S.perks; if (K.length) { if (u.star > 1 && K.includes('veteran')) p += 2000; if (u.vg && K.includes('crown')) p += 4000 } for (const b of u.buffs) if (!b.until || b.until > this.clock) p += b.v; return this.phase === 'battle' ? p + this.aura(u) : p }
    rl(u) { return ROLE[u.role] }
    max(u) { return this.power(u) * ROLE[u.role].hp * (u.c.hpk || 1) * (u.S.perks.includes('iron') ? 1.12 : 1) }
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
    addMp(u, v) { const m = ROLE[u.role].mp; if (this.evt === 'mana') v *= 1.5; if (m) u.mp = Math.min(m, u.mp + v) }
    shield(u, v) { u.sh = Math.max(u.sh, v); u.shT = this.clock + MANA.shieldT }

    // ---------- ระยะ: หน่วยเป็นช่องตามแนวยาวของสนาม
    dist(a, b) { const x = a.x - b.x, z = a.z - b.z; return Math.sqrt(x * x + z * z) }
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
    // ดอกเบี้ย: ทองที่เหลือข้ามรอบทุก 10 ได้ +1 เพดานเริ่มที่ 3 แล้วขึ้นสเตจละ 1 จนถึง 6
    intCap(r = this.round) { return this.o.plain ? 3 : Math.min(CFG.interest, 2 + FV.stageOf(Math.max(1, r)).s) }
    interest(g, r) { return Math.min(this.intCap(r), Math.floor(g / (this.o.wait || 10))) }
    // เลือดป้อมเทียบกับเลือดเต็ม ใช้ตัดสินใจเหมือนกันทั้งแมตช์ 13 และ 6
    lifeAt(k) { return Math.max(1, Math.round(this.life * k)) }
    // เปิดรอบใหม่ให้ฝั่งเดียว ใช้กับผู้เล่นแต่ละคนในห้อง 6 คนด้วย
    prepSide(S, round) {
      S.live = []; S.fallen = []; S.sown = 0; S.vgOut = S.hold = false; if (round > 1) S.bp = Math.min(FV.BUILD.cap, S.bp + FV.BUILD.per);
      for (const u of S.all().concat(S.mate || [])) { Object.assign(u, { gone: false, lock: 0, trip: null, r: {}, hurt: 0, tgt: null, on: null, next: 0, cd: 0, role: u.c.role, hi: false, wall: null }); u.buffs = u.buffs.filter(b => b.keep) }
      S.rideUsed = false; S.freeRivet = false; S.fernUp = false; S.count = 0; if (!this.o.plain && S.ms !== this.stageNo()) this.newMap(S);
      if (round > 1) {
        let extra = this.interest(S.gold, round - 1); if (S.active) for (const u of S.rears) if (u.id === 'TI-03' || (u.id === 'EC-01' && S.didLock)) extra += u.star;
        for (const u of S.rears) if (u.c.num === 8) extra++;
        S.gold += CFG.income + extra; if (S.ai && S === this.sides[1]) S.gold += this.o.foeGold || 0; this.addXp(S, 2); this.draw(S, true); const f = S.dmg.find(d => !d.up); if (f) f.up = true; S.income = CFG.income + extra;
      }
      if (S.mate && !S.mate.lead) this.draw(S, true);
      if (!S.lock) this.roll(S); S.lock = false; this.prepStage(S, round); if (S.ai) { this.aiChoose(S); this.aiPrep(S) }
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
    reroll(S) { if (S.frees > 0) { S.frees--; this.roll(S); return true } if (S.gold < 2) return false; S.gold -= 2; this.roll(S); return true }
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
    // ช่อง = แถว × 10 + คอลัมน์ คอลัมน์ 0 ติดฐานเรา
    cell(S, i) { const c = i % COLS + .5; return { x: S.dir > 0 ? c : LEN - c, z: Math.floor(i / COLS) } }
    place(S, u, w) {
      if (u === S.vg) return 'แวนการ์ดเฝ้าฐาน ย้ายไม่ได้'; if (u.mate) return 'คู่หูเลือกที่ยืนเอง';
      const fi = S.field.indexOf(u), bi = S.bench.indexOf(u);
      if (w.vg) return this.rideWith(S, u);
      if (w.slot !== undefined) {
        if (u.c.g > S.vg.c.g) return 'เกรดสูงกว่าแวนการ์ด ต้องไรด์ก่อน';
        const o = S.field[w.slot]; if (o === u) return null; const no = this.slotWhy(S, u, w.slot) || (o && fi >= 0 && this.slotWhy(S, o, fi)); if (no) return no;
        if (fi < 0 && !o && S.rears.length >= S.cap) return S.lv < CFG.lvMax ? `วางได้ ${S.cap} ตัว ซื้อ XP เพื่อเพิ่ม` : 'วางครบจำนวนสูงสุดแล้ว';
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
      if (w.slot !== undefined) { const o = S.field[w.slot]; if (this.slotWhy(S, u, w.slot) || (o && on && this.slotWhy(S, o, S.field.indexOf(u)))) return false } if (w.slot !== undefined) return u.c.g <= S.vg.c.g && (on || !!S.field[w.slot] || S.rears.length < S.cap); const o = S.bench[w.bench]; return !(on && o && o.c.g > S.vg.c.g);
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
      this.phase = 'battle'; this.evt = this.evOf(this.round); this.R = seeded(seed === undefined ? rnd(1e9) : seed); this.t = CFG.battle; this.clock = 0; this.n = 0; this.acc = 0; this.seq = 1; this.limit = 1e9; this.busy = false; this.won = null; this.hitFort = false; this.aiT = 0; this.opened = this.loose = false; this.items = []; this.shots = []; this.makeGrid(); this.dropAt = (this.evt === 'gold' ? [3, 5, 8, 11, 15, 19, 24, 30, 36] : LOOT.at).map(a => a + this.R() * LOOT.spread); if (this.evt === 'quake') for (const S of this.sides) for (const b of S.blocks) if (b.hp > 0) b.hp = Math.max(100, Math.round(b.hp * .6 / 100) * 100);
      for (const S of this.sides) {
        Object.assign(S, { loot: { coin: 0, box: 0 }, teamOn: S.names >= FV.TEAM[S.team].need, count: 0, tr: null, ignited: false, restood: false, moved: false, firstHit: false, grew: false, lost: false, rose: false, didLock: false, unlocked: false, sown: 0, fallen: [], vgOut: false, hold: false, touch: 0, call: null, callT: 0, moveAt: 5, drives: S.vg.c.g >= 3 ? 2 : 1, live: [], start: S.rears.length });
        { const n = this.roles(S); S.tr = {}; for (const k in n) S.tr[k] = this.tier(n[k]) } S.vg.r = {}; S.field.forEach((u, i) => { if (u) { const c = this.cell(S, i); this.enter(S, u, c.x, c.z); u.hi = this.at(u.x, u.z) === 'H'; u.post = { x: u.x, z: u.z } } }); if (S.mate && S.mate.lead) this.mateIn(S); if (this.has(S, 'bastion')) for (const u of S.live) if (u.role === 'T') { u.sh = this.max(u) * .25; u.shT = 15 }
        if (S.boss) { S.vgOut = true; this.enter(S, S.vg, S.dir > 0 ? 4.5 : LEN - 4.5, ZC); S.vg.rad = FV.BOSS[S.boss].rad }
      }
      for (const S of this.sides) for (const u of S.live.slice()) this.arrive(S, u, true);
      // ตัดสินใจครั้งเดียวตอนเริ่ม: ฝั่งที่แนวรับแน่นกว่าชัดเจนตั้งรับ อีกฝั่งบุก ไม่มีทางยืนรอกันทั้งคู่
      const [ga, gb] = this.sides.map(S => this.guardLine(S)); if (Math.abs(ga - gb) > 3.5) { const S = this.sides[ga > gb ? 0 : 1]; S.hold = !S.way }
      this.ev('battle');
      // บทพูดกลางแมตช์ของเนื้อเรื่อง ครั้งเดียว
      if (this.o.mid && !this.told && (this.round >= 5 || this.sides.some(s => s.dmg.length >= 3))) { this.told = true; this.busy = true; this.current = this.H.stage('mid', {}).then(() => { this.busy = false }) }
      // คู่หูที่ยังหลบอยู่ ออกมาเมื่อเราเริ่มเสียป้อม หรืออย่างช้าในรอบ 3
      const S = this.sides[0]; if (S.mate && !S.mate.lead) { const why = S.dmg.length >= 2 ? 'save' : this.round >= 3 || S.foe.dmg.length >= 2 ? 'late' : null; if (why) { this.busy = true; this.current = this.stepUp(S, why).then(() => { this.busy = false }) } }
    }
    // ---------- คู่หู: ไม่กินช่องในทีม ขายและรวมดาวไม่ได้
    mateIn(S) { const p = this.free(S.dir > 0 ? 7.5 : LEN - 7.5, 3); this.enter(S, S.mate, p.x, p.z) }
    async stepUp(S, why) {
      const u = S.mate; if (!u || u.lead || this.over) return; u.lead = true; u.star = this.o.mateStar || 1; await this.H.stage('mate', { S, u, why }); if (this.phase !== 'battle') return;
      this.mateIn(S); this.ev('deploy', { S, u }); this.buff(u, 5000);
    }
    enter(S, u, x, z) { Object.assign(u, { x, z, hi: false, jx: undefined, jt: 0, ghost: 0, turn: 0, wall: null, wallT: 0, post: null, path: null, back: 0, dry: 0, hurt: 0, tgt: null, on: null, think: 0, look: 1, next: 0, full: 0, ld: null, mp: Math.min((ROLE[u.role].mp || 0) - 1, ROLE[u.role].mp0 + (S.tr ? MANA.start[S.tr.S] : 0) + (this.has(S, 'battery') ? 20 : 0)), sh: 0, shT: 0, bait: null, baitT: 0, n: this.seq++, r: {}, cd: .3 + this.R() * .4, trip: null, lock: 0, boostT: 1.2, gone: false, last: this.clock, stick: 0, rush: u.c.num === 23, hits: 0, kills: 0, met: false, stun: 0, via: false, hitAt: 0, snag: 0, lit: 0, lured: null, hush: 0, dash: null }); S.live.push(u) }
    // สกิลตอนลงสนามในช่วงสู้
    arrive(S, u, start) {
      const n = u.c.num;
      if (n === 15) { const o = this.pal(u); if (o) { this.buff(o, 3000); this.say(u, o.c.name + ' +3000') } }
      if (!start || !S.teamOn) { if (u.id === 'GR-02' && !u.r.fern) this.fern(S, u); return }
      if (this.pat(u) === 'lanes3' && new Set(S.live.map(w => Math.floor(w.z / 2 + .25))).size >= 3) { this.buff(u, this.bonus(u)); this.say(u, 'ครบ 3 แถว') }
      if (this.pat(u) === 'pair' && this.pal(u, NEAR)) { this.buff(u, this.bonus(u)); this.say(u, 'มีเพื่อนข้างตัว') }
      if (u.id === 'GR-02') this.fern(S, u);
    }
    fern(S, u) { if (!S.soul.length) return; u.r.fern = true; this.paySB(S, 1); this.sowBy(S, u, 0); if (S.fernUp && S.teamOn) this.sowBy(S, u, 0) }
    prog(u) { return u.S.dir > 0 ? u.x : LEN - u.x }
    gap(u, w) { return (w.x - u.x) * u.S.dir }
    // คำสั่งที่มีผลตอนนี้: 20 วินาทีสุดท้าย หรือเมื่อสองฝั่งเหลือแต่ตัวที่เฝ้าจุด ตัวที่เฝ้าจุดออกเดินด้วย รอบจะได้จบ
    ordOf(u) { const k = u.ord || 'roam'; return u.vg || u.token || u.mate || k === 'hold' && (this.rush || this.loose && this.phase === 'battle') ?  'roam' : k }
    order(S, u, k) { if (this.phase !== 'prep' || !ORD[k] || u.vg || u.mate || u.token) return 'ตั้งคำสั่งได้เฉพาะก่อนเริ่มสู้'; u.ord = k; this.ev('order', { S, u, k }); return null }
    atPost(u) { return !!u.post && this.dist(u, u.post) < .9 }
    // เพื่อนที่ใกล้ที่สุดในระยะ
    pal(u, r = 99, ok) { return u.S.alive.filter(w => w !== u && this.near(u, w, r) && (!ok || ok(w))).sort((a, b) => this.dist(u, a) - this.dist(u, b))[0] || null }
    // เพื่อนที่ซัพพอร์ตเกาะอยู่ข้างหลัง: ใกล้ เจ็บ หรือกำลังโดนรุม
    lead(u) {
      let best = null, bs = 1e9; for (const w of u.S.live) { if (w === u || w.role === 'S' || w.token || w.trip) continue; const v = this.dist(u, w) * .3 + this.hp(w) / this.max(w) * 2.4 - (this.held(w) ? .8 : 0) - (w.role === 'R' ? .3 : 0) - (w === u.ld ? .6 : 0) + (w.hi ? 2 : 0); if (v < bs) { bs = v; best = w } } return u.ld = best;
    }
    // ศัตรูระยะประชิดที่กำลังไล่ตีตัวนี้
    threat(u, r) { let b = null, bd = r; for (const e of u.S.foe.live) { if (e.lock || e.trip || e.tgt !== u || ROLE[e.role].rg || ROLE[e.role].sp <= 0) continue; const d = this.dist(u, e); if (d < bd) { bd = d; b = e } } return b }
    // ถอยออกจากศัตรูไปทางฐานเรา ชนขอบแล้วเลี่ยงไปด้านข้าง
    flee(u, e, m) { if (u.hi || this.ordOf(u) !== 'roam') return; const S = u.S, home = this.prog(u); let dx = u.x - e.x, dz = u.z - e.z; const D = Math.max(.1, Math.sqrt(dx * dx + dz * dz)); dx = dx / D - S.dir * .6; dz = dz / D + (ZC - u.z) * .05; if (home < .8) { dx = S.dir * .1; dz += u.z >= e.z ? 1 : -1 } const x = u.x, z = u.z; this.stepTo(u, u.x + dx * 2, Math.max(0, Math.min(9, u.z + dz * 2)), m * this.slow(u)); if (Math.abs(u.x - x) + Math.abs(u.z - z) < m * .3) this.stepTo(u, u.x, u.z + (u.z >= e.z ? 1 : -1), m) }
    // มีฝ่ายตรงข้ามสู้กับตัวนี้อยู่หรือไม่
    held(e) { return e.S.foe.live.some(w => w.on === e) }
    fighting(u) { return !!u.on || this.held(u) }

    // ---------- ออกจากสนาม
    leave(S, u) { S.live = S.live.filter(w => w !== u); if (S.foe.call === u) S.foe.call = null; for (const w of S.foe.live) { if (w.tgt === u) { w.tgt = null; w.think = 0 } if (w.on === u) w.on = null } u.tgt = u.on = u.trip = null; u.lock = 0 }

    // ---------- หาเป้า เดิน และตี
    // เลือกเป้าตามบทบาท ใช้กติกาเดียวกันทั้งสองฝั่ง
    // ความเสียหายที่กำลังลอยไปหาเป้านี้อยู่แล้ว ใช้กันไม่ให้ยิงตัวที่กำลังจะล้มซ้ำ
    doomed(e) { let s = 0; for (const q of this.shots) if (q.t === e) s += q.v; return s >= this.hp(e) + e.sh }
    // ระยะที่ตีถึง
    reach(u) { const g = ROLE[u.role].rg; return g ? g + .2 + (u.hi ? 1.2 : 0) + (u.role === 'R' && this.has(u.S, 'sniper') ? .8 : 0) + (u.lit > this.clock ? .8 : 0) - (this.evt === 'fog' ? 1 : 0) : 1.72 + (u.rad || 0) }
    can(u, e) { return this.dist(u, e) - (e.rad || 0) <= this.reach(u) && (!ROLE[u.role].rg || this.sight(u, e)) }
    // ศัตรูที่ใกล้สุดซึ่งตีถึงตอนนี้
    close(u) { const r = this.reach(u); let b = null, bd = 1e9; for (const e of u.S.foe.live) { const d = this.dist(u, e) + (e.lock ? 1 : 0); if (d < bd && this.dist(u, e) - (e.rad || 0) <= r && (!ROLE[u.role].rg || this.sight(u, e))) { bd = d; b = e } } return b }
    // เลือกแล้วลุยต่อจนจบ เปลี่ยนเป้าเฉพาะเมื่อเป้าใหม่ดีกว่าชัดเจน
    seek(u) {
      const S = u.S, R = ROLE[u.role]; if (u.bait) { if (u.baitT > this.clock && S.foe.live.includes(u.bait)) return u.bait; u.bait = null } if (u.stick > this.clock && u.tgt && S.foe.live.includes(u.tgt) && this.can(u, u.tgt)) return u.tgt; let best = null, bs = 1e9; const hit = this.power(u) * R.atk, rc = this.reach(u), O = this.ordOf(u);
      for (const e of S.foe.live) {
        const d = this.dist(u, e) - (e.rad || 0), can = d <= rc && (!R.rg || this.sight(u, e)); if (R.sp <= 0 && d > R.see) continue; if (O === 'hold' && !can && (R.rg || !u.post || this.dist(e, u.post) > ORD.hold.post)) continue; if (u.role === 'S' && O !== 'die' && d > R.see && this.lead(u)) continue;
        let v = d - (e === u.tgt ? 1.5 : 0) + (e.lock ? 1.6 : 0) + (e.token ? .8 : 0) - (e === S.call && d < rc + 2 ? 1.6 : 0); if (this.doomed(e)) v += 2.5; if (e.hi && !R.rg) v += 1.5;
        if (u.role === 'R') { if (can) v = v * .35 - 2 + this.hp(e) / this.max(e) * 1.6 - (this.hp(e) + e.sh <= hit * 2 ? 1.5 : 0); for (const w of S.live) if (w !== u && w.on === e) v -= .25 }
        else {
          if (e.role === 'T' && d < 3) v -= 1.2; for (const w of S.live) if (w !== u && !ROLE[w.role].rg && w.tgt === e) v += .55;
          // นักสู้เก็บตัวที่ใกล้ล้มก่อน ไม่วิ่งฝ่าแถวหน้าไปหาแครี่ (ลองแล้วตายก่อนถึง)
          if (u.role === 'F' || u.vg) v += (this.hp(e) + e.sh) / this.max(e) * 1.6;
          // แทงก์เข้าไปรับศัตรูที่กำลังประชิดแครี่หรือซัพพอร์ตของเรา
          if (u.role === 'T' && e.on && !ROLE[e.role].rg && (e.on.role === 'R' || e.on.role === 'S') && d < 6) v -= 3.6;
        }
        if (v < bs) { bs = v; best = e }
      } return best;
    }
    // ทั้งทีมรุมตัวเดียวกัน: ตัวที่พวกเราตีถึงหลายตัวและใกล้ล้มที่สุด เลือกแล้วยึดจนล้ม
    callOut(S) {
      if (S.call && S.foe.live.includes(S.call) && S.callT > this.clock) return; let best = null, bs = 0; for (const e of S.foe.live) { if (e.lock || e.token) continue; const n = S.live.filter(u => this.dist(u, e) <= this.reach(u) + 1).length; if (n < 2) continue; const v = n * 1.2 + (1 - this.hp(e) / this.max(e)) * 3 + ({ R: 1.2, S: .8, V: 1.5 }[e.role] || 0); if (v > bs) { bs = v; best = e } }
      if (best && best !== S.call) this.ev('call', { S, u: best }); S.call = best; S.callT = this.clock + 4;
    }
    // ตัวที่ไม่ออกไปหาศัตรูเอง: เฝ้าจุด เดินไม่ได้ หรือซัพพอร์ตที่เกาะเพื่อนอยู่ข้างหลัง
    dug(S) { return (S.vgOut || S.live.some(u => !u.token)) && S.live.every(u => { const O = this.ordOf(u); return ROLE[u.role].sp <= 0 || O === 'hold' || u.role === 'S' && O !== 'die' && S.live.some(w => w !== u && w.role !== 'S' && !w.token && !w.trip) }) }
    // เหลือแต่ตัวที่เฝ้าจุดทั้งสองฝั่ง ไม่มีใครเดินไปหาใคร จึงปล่อยทุกตัวเดินอิสระพร้อมกันจนจบรอบ ตัวบนแท่นสูงลงมาทันที (dry)
    stepLoose() {
      if (this.loose) return; const [a, b] = this.sides.map(S => this.dug(S)); if (a && b && this.sides.some(S => S.live.some(u => this.ordOf(u) === 'hold'))) { this.loose = true; for (const S of this.sides) { S.hold = false; for (const u of S.live) { u.think = 0; if (u.ord === 'hold') u.dry = 5 } } this.ev('loose'); return }
      for (const S of this.sides) if (S.hold && (S === this.sides[0] ? b : a)) { S.hold = false; this.ev('charge', { S }) }
    }
    // ฝั่งตั้งรับรอหลังแนวกำแพง แล้วสวนทันทีเมื่อศัตรูเข้าระยะ โดนยิงจากไกล หรือครบเวลา
    stepHold(S) {
      if (!S.hold) return; if (!S.touch && S.live.some(u => u.on)) S.touch = this.clock; const far = S.live.some(u => u.hitAt > this.clock - .2 && !u.on && !S.foe.live.some(e => this.dist(u, e) < 3)); if (far || this.clock > HOLD || S.touch && this.clock > S.touch + 5) { S.hold = false; this.ev('charge', { S }) }
    }
    // ยูนิตหมดสนาม แวนการ์ดออกมาสู้เอง เหลือแต่ป้อมอยู่ข้างหลัง
    rally(S) {
      const V = S.vg; S.vgOut = true; S.hold = false; V.role = 'V'; const p = this.free(S.dir > 0 ? .7 : LEN - .7, ZC); this.enter(S, V, p.x, p.z); V.hitAt = 0; this.t = Math.max(this.t, 24); for (const u of S.foe.live) u.think = 0; for (const o of this.sides) o.hold = false; this.ev('rally', { S, u: V });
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
      if (u.hi) k *= 1.15; if (this.ordOf(u) === 'die' && this.hp(u) < this.max(u) * .5) k *= ORD.die.up; if (this.ordOf(u) === 'hold' && this.atPost(u)) k *= ORD.hold.atk; const v = Math.max(100, Math.round((p * R.atk * k * this.hard(u) * (u.c.atkk || 1) + u.next) / 100) * 100), D = this.dist(u, t), far = R.rg && D > 1.1 ? D * .1 : 0, heavy = u.next > 0 || k >= 2; u.next = 0;
      const pl = R.rg && this.screen(u, t); if (pl) { this.shots.push({ at: this.clock + CFG.delay + far, u, b: pl, v }); this.ev('swing', { u, b: pl, v, far, heavy }); return }
      if (u.rad) for (const e of u.S.foe.live) if (e !== t && this.can(u, e)) this.shots.push({ at: this.clock + CFG.delay, u, t: e, v: Math.round(v * .6 / 100) * 100 });
      this.shots.push({ at: this.clock + CFG.delay + far, u, t, v }); this.ev('swing', { u, t, v, far, heavy });
    }
    stepHits() { const now = this.shots.filter(s => s.at <= this.clock); if (!now.length) return; this.shots = this.shots.filter(s => s.at > this.clock); for (const s of now) {
        if (s.by) { if (s.t.S.live.includes(s.t)) this.wound(s.by.S, null, s.t, s.v); continue }
        const far = !!ROLE[s.u.role].rg; if (s.b) { this.hitBlock(s.b, s.v, s.u, far); continue } if (!s.t.S.live.includes(s.t)) continue; const t = s.t; this.wound(s.u.S, s.u, t, far && this.cover(t) ? s.v * .7 : s.v);
        // แรงตีที่พลาดไปโดนอาคารและสิ่งกีดขวางฝั่งตรงข้ามรอบเป้า
        for (let k = 0; k < 4; k++) { const b = this.grid[this.gi(t.x + [1, -1, 0, 0][k], t.z + [0, 0, 1, -1][k])]; if (b && b.S !== s.u.S && b.k !== 'oil') { this.hitBlock(b, s.v * .3, s.u, far); break } }
      } }
    // เกราะรับแทนเลือดก่อน แล้วจึงคิดดูดเลือดและมานา
    wound(S, a, t, v) {
      if (t.lock && a && !a.vg) v *= .5; v = Math.max(100, Math.round(v * (1 - MANA.armor[t.S.tr.T]) / 100) * 100); let w = v; t.hitAt = this.clock; if (t.sh > 0) { if (t.shT <= this.clock) t.sh = 0; else { const k = Math.min(t.sh, w); t.sh -= k; w -= k } }
      t.hurt += w; this.addMp(t, v / this.max(t) * MANA.hurt * (t.role === 'T' ? 1.5 : 1)); if (a && a.role === 'F' && S.live.includes(a)) { const k = MANA.leech[S.tr.F] + (this.has(S, 'vamp') ? .1 : 0); if (k) this.heal(a, v * k) } this.ev('hit', { a, t, v });       if (t.hurt >= this.max(t)) this.defeat(S, a, t);
    }
    // เดินเข้าหาจุด คืนค่าจริงเมื่อถึงแล้ว
    walk(u, x, z, m) { this.go(u, x, z, m); return Math.abs(u.x - x) + Math.abs(u.z - z) < .12 }
    // เดินหาศัตรูจนกว่าฝั่งหนึ่งจะหมดสนาม
    stepUnit(u, d) {
      const S = u.S, R = ROLE[u.role], dir = S.dir, O = this.ordOf(u); if (u.stun > this.clock || u.hush > this.clock || u.dash) { u.on = null; return } u.cd = Math.max(0, u.cd - d); u.think -= d; if (u.tgt && !S.foe.live.includes(u.tgt)) u.tgt = null; if (u.think <= 0 || !u.tgt) { u.think = .45 + this.R() * .1; u.tgt = this.seek(u) } if (u.bait && u.baitT > this.clock && S.foe.live.includes(u.bait)) u.tgt = u.bait;
      this.stepBoost(u, d); if (u.role === 'S') { this.addMp(u, MANA.regen * d); if (u.mp >= R.mp && this.mend(u)) return } let t = u.tgt; const reach = this.reach(u); let ok = !!t && this.can(u, t);
      // เป้าที่เลือกไว้เดินไปไม่ถึงแต่มีศัตรูอยู่ในระยะ ให้ตีตัวที่ตีถึงก่อน ไม่ยืนเฉย
      if (!ok && this.clock - u.last > .5) { const e = this.close(u); if (e) { t = u.tgt = e; ok = true; u.stick = this.clock + 1.6 } }
      const m = R.sp * SPD * this.pace(u) * (u.rad ? FV.BOSS[u.c.boss].sp : 1) * (u.rush ? 1.45 : 1) * (this.rush ? 1.25 : 1) * (O === 'die' ? ORD.die.sp : 1) * d; u.on = ok ? t : null;
      // หลบรางไฟฟ้าและท่อไอน้ำตั้งแต่สัญญาณเตือน แทงก์ที่เลือดยังเยอะยอมยืนแลก
      if (this.pulse && R.sp > 0 && O !== 'die' && this.at(u.x, u.z) === 'E' && !(u.role === 'T' && this.hp(u) > this.max(u) * .6)) { const s = t && this.gap(u, t) > 0 && !R.rg ? 1 : -1; this.stepTo(u, u.x + dir * s, u.z, m * 1.25); u.path = null; u.look = s; if (u.cd > 0 || !u.on) return }
      if (u.on) {
        u.last = this.clock; u.dry = 0; u.wall = null; u.path = null; u.look = this.gap(u, t) >= 0 ? 1 : -1; this.meet(u, t); if (!S.live.includes(u) || !u.on) return;
        if (u.cd <= 0) { const b = u.role === 'R' && this.drum(u); if (b) return this.swingAt(u, b); if (!(R.mp && u.role !== 'S' && u.mp >= R.mp && this.ripe(u, d) && this.cast(u, t))) this.swing(u, t); return }
        // แครี่กับซัพพอร์ตถอยระหว่างรอตีครั้งต่อไป
        if (u.role === 'R' || u.role === 'S') { const e = this.threat(u, 2); if (e && u.cd < R.int - .35) this.flee(u, e, m * .8) } return;
      }
      if (R.sp <= 0) return; u.look = 1;
      // อยู่บนที่สูง: ยิงต่อจนไม่มีเป้าจริง ๆ แล้วจึงลงมาเดินตาม
      if (u.hi) { u.dry += d; if (u.cd <= 0) { const b = this.drum(u); if (b) return this.swingAt(u, b) } if (u.dry < (O === 'hold' ? 99 : O === 'die' ? .5 : S.hold ? 99 : S.foe.live.some(e => this.dist(u, e) < reach + 3) ? 5 : 2.4)) return }
      // อยู่กับที่: ตัวประชิดก้าวออกไปรับได้นิดเดียวแล้วกลับจุดเดิม ตัวยิงไม่ขยับ
      if (O === 'hold') { if (!u.post) u.post = { x: u.x, z: u.z }; if (!t || R.rg) { u.wall = null; if (this.dist(u, u.post) > .3) this.walk(u, u.post.x, u.post.z, m); return } }
      if (S.hold && u.post && O !== 'die') { const e = t && this.dist(u, t) < 3.4 ? t : null; if (!e) { if (this.dist(u, u.post) > .3) this.walk(u, u.post.x, u.post.z, m); return } }
      // ตัดสินใจพังแล้วพังให้จบ เว้นแต่มีศัตรูเข้ามาถึงตัว
      if (u.wall) { const b = u.wall; if (b.hp <= 0) { u.wall = null; u.path = null } else if (this.bd(u, b) <= (R.rg ? R.rg : .95)) { u.last = this.clock; u.look = (b.x - u.x) * dir >= 0 ? 1 : -1; if (u.cd <= 0) this.swingAt(u, b); return } else { const X = Math.max(b.x0, Math.min(b.x0 + b.w, u.x)), Z = Math.max(b.z0, Math.min(b.z0 + b.h, u.z)); if (!this.stepTo(u, X, Z, m * this.slow(u)) && (u.wallT += d) > 2.5) { u.wall = null; u.path = null; u.wallT = 0 } return } }
      // ติดเพื่อนอยู่กับที่: เบียดผ่านและเปลี่ยนมุมเข้าตี ไม่ยืนรอคิว
      if (Math.abs(u.x - u.jx) + Math.abs(u.z - u.jz) > .22 || u.jx === undefined) { u.jx = u.x; u.jz = u.z; u.jt = 0 } else if ((u.jt += d) > .55) { u.jt = 0; u.ghost = this.clock + .9; u.turn = (u.turn || 0) + 1; u.path = null; if (u.turn % 3 === 0) u.think = 0 }
      let w = null;
      if (u.role === 'S' && O !== 'die') { const e = this.threat(u, 1.9); if (e) return this.flee(u, e, m); const o = this.lead(u); if (o && !(t && o.on && this.clock - u.last > 2)) { const x = Math.max(.3, Math.min(LEN - .3, o.x - dir * 1.4)); if (this.dist(u, { x, z: o.z }) > .4) w = this.go(u, x, o.z, m * 1.15); if (w) { u.wall = w; u.wallT = 0 } return } }
      if (S.way && !u.via && !u.rad && !u.vg && O === 'roam') { if (this.viaDone(u, t)) u.via = true; else { const q = this.viaPt(u); w = this.go(u, q.x, q.z, m * (R.rg ? .82 : 1)); if (w) { u.wall = w; u.wallT = 0; this.ev('smash', { u, b: w }) } return } }
      if (t) {
        const s = this.gap(u, t) >= 0 ? 1 : -1; u.look = s;
        // แครี่ไม่เดินล้ำหน้าตัวชนของทีม
        if (R.rg) { const f = S.live.some(w => (w.role === 'T' || w.role === 'F') && !w.trip), k = f && O !== 'die' && this.clock - u.last < 3 && !S.live.some(w => (w.role === 'T' || w.role === 'F') && this.gap(u, w) > .8) ? .2 : 1; w = this.go(u, t.x, t.z, m * k) }
        else { const a = this.around(u, t), q = 1.4 + (t.rad || 0) + (u.rad || 0), x = t.x - dir * s * Math.cos(a) * q, z = t.z + Math.sin(a) * q, i = this.gi(x, z), f = z > ZMIN && z < ZMAX && this.wallFor(u, i) < 2; w = this.go(u, f ? x : t.x, f ? z : t.z, m) }
        if (w) { u.wall = w; u.wallT = 0; this.ev('smash', { u, b: w }) }
      }
    }
    // ตีหรือยิงสิ่งกีดขวาง
    swingAt(u, b) { const R = ROLE[u.role]; u.cd = R.int; u.last = this.clock; const D = this.dist(u, b), far = R.rg && D > 1.1 ? D * .08 : 0, v = Math.max(100, Math.round(this.power(u) * R.atk * (u.role === 'T' ? 1.5 : u.role === 'F' ? 1.2 : u.rad ? 5 : 1) * (this.has(u.S, 'breaker') ? 1.8 : 1) * (this.rush ? 1.6 : 1) / 100) * 100); this.shots.push({ at: this.clock + CFG.delay + far, u, b, v }); this.ev('swing', { u, b, v, far, heavy: false }) }
    // รอจังหวะปล่อยสกิล: นักสู้รอให้มีศัตรูในวงอย่างน้อย 2 ตัว ไม่เกิน 2 วินาที แทงก์รอให้มีเพื่อนต้องช่วยหรือตัวเองเริ่มเจ็บ
    ripe(u) {
      if (u.role === 'R' || u.rad) return true; if (!u.full) u.full = this.clock; const wait = this.clock - u.full; let ok = wait > 2; if (u.role === 'F' || u.vg) ok = ok || u.S.foe.live.filter(e => this.near(u, e, MANA.spinR)).length > 1; else ok = ok || this.hp(u) < this.max(u) * .75 || u.S.foe.live.filter(e => e.on && e.on !== u && this.near(u, e, MANA.tauntR)).length > 0; if (ok) u.full = 0; return ok;
    }
    // ตัวประชิดกระจายล้อมเป้า ไม่ยืนทับจุดเดียวกัน
    around(u, t) { let i = 0; for (const w of u.S.live) if (w !== u && w.tgt === t && !ROLE[w.role].rg && w.n < u.n) i++; return SLOT[(i + (u.turn || 0)) % SLOT.length] }
    // ---------- สกิลมานาของแต่ละบทบาท
    cast(u, t) {
      if (u.rad) return this.bossCast(u, t); const S = u.S, R = ROLE[u.role], p = this.power(u) * this.hard(u); let hit = [];
      if (u.role === 'T') { hit = S.foe.live.filter(e => !e.lock && this.near(u, e, MANA.tauntR)); for (const e of hit) { e.bait = u; e.baitT = this.clock + MANA.taunt; e.tgt = u } this.shield(u, this.max(u) * MANA.shield); u.cd = .5 }
      else if (u.role === 'F' || u.vg) { hit = S.foe.live.filter(e => this.near(u, e, MANA.spinR)); const v = Math.round(p * R.atk * MANA.spin / 100) * 100; for (const e of hit) this.shots.push({ at: this.clock + CFG.delay, u, t: e, v }); for (const b of new Set(this.grid)) if (b && b.S !== S && b.k !== 'oil' && this.bd(u, b) < 1.4) this.shots.push({ at: this.clock + CFG.delay, u, b, v }); u.cd = R.int }
      else { const e = S.foe.live.filter(e => this.dist(u, e) <= this.reach(u) + .4 && this.sight(u, e)).sort((a, b) => this.hp(a) - this.hp(b) || a.n - b.n)[0] || t, v = Math.round(p * R.atk * MANA.snipe / 100) * 100, far = Math.max(.12, this.dist(u, e) * .06); hit = [e]; this.shots.push({ at: this.clock + CFG.delay + far, u, t: e, v }); u.cd = R.int; this.ev('cast', { u, hit, far }); u.mp = 0; return true }
      u.mp = 0; this.ev('cast', { u, hit }); return true;
    }
    mend(u) {
      if (!this.lead(u)) return false;   // เหลือแต่ซัพพอร์ต เลิกฟื้นเลือดแล้วสู้ให้จบ
      const S = u.S, o = S.live.filter(w => !w.lock && this.near(u, w, 4.2) && this.hp(w) < this.max(w) * .82).sort((a, b) => this.hp(a) / this.max(a) - this.hp(b) / this.max(b) || a.n - b.n)[0]; if (!o) return false;
      this.heal(o, this.power(u) * MANA.heal * (this.has(S, 'choir') ? 1.4 : 1)); const c = S.live.filter(w => w.role === 'R' && !w.lock).sort((a, b) => this.dist(u, a) - this.dist(u, b) || a.n - b.n)[0]; if (c) this.addMp(c, MANA.gift); u.mp = 0; this.ev('cast', { u, hit: [o], c }); return true;
    }
    // กันไม่ให้ตัวละครซ้อนกัน
    spread(d) {
      const A = [...this.sides[0].live, ...this.sides[1].live]; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], min = a.ghost > this.clock || b.ghost > this.clock ? .6 : a.on && b.on ? 1.2 : .98, big = (a.rad || 0) + (b.rad || 0), dx = b.x - a.x, dz = (b.z - a.z) * .9, D = Math.sqrt(dx * dx + dz * dz); if (D >= min + big) continue; const k = (min + big - D) * Math.min(1, d * 6), nx = D > .02 ? dx / D : 0, nz = D > .02 ? dz / D : (a.n < b.n ? 1 : -1), fa = ROLE[a.role].sp > 0 && !a.lock ? a.rad ? 0 : b.rad ? 1 : .5 : 0, fb = ROLE[b.role].sp > 0 && !b.lock ? b.rad ? 0 : a.rad ? 1 : .5 : 0; if (fa && !a.hi) this.mv(a, a.x - nx * k * fa, a.z - nz * k * fa); if (fb && !b.hi) this.mv(b, b.x + nx * k * fb, b.z + nz * k * fb) }
    }
    defeat(S, a, t) {
      const E = t.S; if (!E.live.includes(t)) return;
      if ((this.o.rise || this.has(E, 'phoenix')) && !t.token && !t.vg && !E.rose) { E.rose = true; t.hurt = this.max(t) * .5; t.lock = 0; this.say(t, 'ลุกอีกรอบ'); this.ev('boost', { u: t, o: t }); return }
      const { x, z } = t; this.leave(E, t); t.gone = true; if (!t.token && !t.vg) E.fallen.push(t); S.stats.retire++; this.ev('retire', { u: t, a });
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
        if (S.vg.id === 'TI-06' && !S.vg.r.mara) { S.vg.r.mara = true; this.draw(S); const v = S.foe.live.slice().sort((a, b) => this.hp(b) - this.hp(a))[0]; if (S.teamOn && S.moved) this.buff(S.vg, 3000 * S.vg.star); if (v) { this.ev('mara', { S, u: S.vg, v }); this.wound(S, S.vg, v, this.max(v) * (v.rad ? .1 : .55)) } }
      }
    }

    // ---------- บูสต์ของตัวหนุน
    stepBoost(u, d) {
      if (u.role !== 'S') return; u.boostT -= d; if (u.boostT > 0) return; const o = (u.ld && u.ld.on && !u.ld.lock && this.near(u, u.ld, 3.2) && u.S.live.includes(u.ld) ? u.ld : null) || this.pal(u, 3.2, w => !!w.on); if (!o) return; u.boostT = CFG.boostT; const S = u.S;
      let v = this.power(u) * CFG.boost; u.r.b = (u.r.b || 0) + 1;
      if (u.id === 'CI-01') v += (S.vg.id === 'CI-06' ? 3000 : 0) + (S.teamOn ? this.bonus(u) : 0);
      if (u.id === 'CI-03') { if (S.teamOn) v += this.bonus(u); if (S.restood && !u.r.fl) { u.r.fl = true; this.draw(S); this.say(u, 'จั่ว 1 ใบ') } }
      o.next += v; this.heal(o, this.power(u) * .12); this.ev('boost', { u, o });
      if (u.id === 'TI-02' && u.r.b === 1) { const w = S.alive.filter(z => z !== u && z !== o && z.role !== 'S' && !this.fighting(z) && !z.hi && this.canShift(S, z) && this.dist(z, o) > 1.6).sort((a, b) => this.dist(a, o) - this.dist(b, o))[0]; if (w) { this.shift(S, w, o.x - S.dir * .5, o.z + (o.z > ZC ? -.7 : .7)); if (S.teamOn) this.buff(w, 2000 * u.star); this.say(u, 'เรียก ' + w.c.name + ' มาช่วย') } }
      if (this.pat(u) === 'sowPay' && !u.r.sow && S.soul.length) { u.r.sow = true; this.paySB(S, 1); this.sowBy(S, u, this.bonus(u)) }
    }

    // ---------- สั่งย้ายจุด: วิ่งไปจุดที่กำหนด ระหว่างวิ่งไม่ตี
    canShift(S, u) { return this.phase === 'battle' && !this.out(u) && ROLE[u.role].sp > 0 }
    shift(S, u, x, z) {
      if (!this.canShift(S, u)) return false;
      u.hi = false; u.wall = null; u.trip = { to: this.free(Math.max(.3, Math.min(LEN - .3, x)), Math.max(0, Math.min(9, z))), leg: 'dash', p: 0 }; u.tgt = u.on = null; const first = !S.moved; S.moved = true; this.ev('move', { S, u });
      if (u.id === 'TI-01' && !u.r.buoy) { u.r.buoy = true; this.draw(S); this.discard(S, 1); this.say(u, 'จั่ว 1 ทิ้ง 1'); if (S.teamOn) this.buff(u, this.bonus(u)) }
      if (this.pat(u) === 'moveSelf' && !u.r.ms) { u.r.ms = true; this.buff(u, this.bonus(u)); this.say(u, '+' + this.bonus(u)) }
      for (const w of S.live) { const p = this.pat(w); if (p === 'rowSwap' && w !== u && !w.r.row) { w.r.row = true; this.buff(w, this.bonus(w)); this.buff(u, this.bonus(w)); this.say(w, 'ย้ายจุด +' + this.bonus(w)) } if (first && p === 'moveVg') { this.buff(S.vg, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) } if (first && p === 'moveOne') { this.buff(u, this.bonus(w)); this.say(w, u.c.name + ' +' + this.bonus(w)) } }
      return true;
    }
    // ท้ายรอบ: ทุกตัวเดินเร็วและตีแรงขึ้น รอบจะได้ไม่ค้าง
    get rush() { return this.phase === 'battle' && this.t <= CFG.rush }
    // ตั้งแต่รอบ 6 แวนการ์ดบุกป้อมแรงขึ้นรอบละ 4000 แมตช์จะได้ไม่ยืด
    get strikes() { return this.o.plain ? 1 : 1 + (this.round > 13) + (this.round > 23) }
    get late() { return Math.max(0, this.round - CFG.late) * CFG.lateUp }

    // ---------- โทเคนพืชของ Grove
    sowBy(S, u, up) { return this.sow(S, u.x + S.dir * 1.2, u.z, up, u) }
    sow(S, x, z, up, by) {
      const own = v => S.dir > 0 ? v : LEN - v, all = [...S.live, ...S.foe.live]; let c = null; for (const [a, b] of [[0, 0], [0, .8], [0, -.8], [-.9, .4], [-.9, -.4], [0, 1.5], [0, -1.5]]) { const q = { x: own(Math.max(.5, Math.min(18.5, own(x) + a))), z: Math.max(0, Math.min(9, z + b)) }, i = this.gi(q.x, q.z); if (!this.grid[i] && this.terr[i] !== 'H' && !all.some(w => this.dist(w, q) < .68)) { c = q; break } } if (!c) return null;
      S.sown++; const t = this.unit(S, FV.PLANT, 1); Object.assign(t, { token: true, placed: true }); this.enter(S, t, c.x, c.z); if (up) this.buff(t, up); this.ev('sow', { S, u: t }); if (by) this.say(by, 'เรียกพืช');
      for (const w of S.live) if (w.id === 'GR-05' && !w.r.larch) { w.r.larch = true; const v = 3000 + (S.teamOn && this.near(w, t, 3) ? this.bonus(w) : 0); this.buff(w, v); this.say(w, '+' + v) }
      if (!S.grew) { S.grew = true; for (const w of S.live) { const p = this.pat(w); if (p === 'grewSelf') { this.buff(w, this.bonus(w)); this.say(w, '+' + this.bonus(w)) } if (p === 'grewVg') { this.buff(S.vg, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) } } }
      return t;
    }

    // ---------- การล็อกของ Eclipse
    lockable(S, from, r) { return S.foe.live.filter(u => !u.lock && (!from || this.near(from, u, r))).sort((a, b) => this.prog(b) - this.prog(a)) }
    lock(S, u, by) {
      if (!u || u.lock || !u.S.live.includes(u)) return false; u.trip = null; u.tgt = u.on = null; u.lock = this.clock + FV.LOCK_SEC * (u.rad ? .3 : 1); this.ev('lock', { S, u }); if (by) this.say(by, 'ล็อก ' + u.c.name);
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
      let z = 0, x = 10; for (let i = 0; i < 24; i++) { z = .3 + this.R() * 8.4; x = 9 + this.R() * 2; const k = this.gi(x, z); if (!this.grid[k] && !this.terr[k] && !this.items.some(o => Math.abs(o.z - z) < 1.4)) break }
      const it = { id: uid++, kind: this.R() < LOOT.coin ? 'coin' : 'box', x, z, at: this.clock, left: LOOT.life, wait: .4 + this.R() * 1.2, seen: [], done: false }; this.items.push(it); this.ev('drop', { it }); return it;
    }
    comer(S, it) { return S.live.find(u => u.trip && u.trip.it === it) || null }
    canFetch(S, u) { return !!u && u.S === S && this.ordOf(u) !== 'hold' && this.canShift(S, u) }
    fetcher(S, it) { const v = u => this.dist(u, it) + (this.fighting(u) ? 5 : 0) + (u.hi ? 9 : 0) + (u.vg ? 9 : 0) + (u.role === 'T' ? 1.5 : u.role === 'S' ? -.8 : 0); return S.live.filter(u => this.canFetch(S, u)).sort((a, b) => v(a) - v(b))[0] || null }
    fetch(S, it, u) { if (!it || it.done || this.comer(S, it)) return null; u = u || this.fetcher(S, it); if (!this.canFetch(S, u)) return null; u.trip = { it, leg: 'go', p: 0 }; u.tgt = u.on = null; this.ev('fetch', { S, u, it }); return u }
    recall(u) { if (!u || !u.trip) return false; u.trip = null; return true }
    take(S, u, it) { it.done = true; S.loot[it.kind]++; if (it.kind === 'coin') S.gold += LOOT.gold; else this.draw(S); u.trip = null; this.ev('take', { S, u, it }) }
    stepLoot(d) {
      while (this.dropAt.length && this.clock >= this.dropAt[0]) { this.dropAt.shift(); this.spawn() }
      for (const it of this.items) if (!this.sides.some(S => this.comer(S, it))) { it.left -= d; if (it.left <= 0) { it.done = true; this.ev('expire', { it }) } }
      for (const S of this.sides) for (const u of S.live) {
        const t = u.trip; if (!t || u.lock) continue; if (t.leg === 'dash') { t.p += d; u.look = (t.to.x - u.x) * S.dir >= -.05 ? 1 : -1; if (this.walk(u, t.to.x, t.to.z, CFG.dash * d) || t.p > 4) u.trip = null; continue }
        if (t.it.done) { u.trip = null; continue } if (t.leg === 'pick') { t.p += d; if (t.p >= LOOT.pick) this.take(S, u, t.it); continue } const gx = t.it.x - S.dir * .45; u.look = (gx - u.x) * S.dir >= -.05 ? 1 : -1; if (this.walk(u, gx, t.it.z, LOOT.speed * d)) { u.look = 1; t.leg = 'pick' } else if ((t.w = (t.w || 0) + d) > 9) u.trip = null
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
      this.stepPulse(d); this.stepGear(d); if (this.boss) this.stepBoss(d); this.stepLoot(d); this.stepLoose(); for (const S of this.n % 2 ? [A, B] : [B, A]) for (const u of S.live.slice()) if (!u.lock && !u.trip && S.live.includes(u)) this.stepUnit(u, d);
      this.spread(d); this.stepHits(); this.stepBooms(); for (const S of this.sides) this.stepHold(S);
      this.aiT += d; if (this.aiT > .5) { this.aiT = 0; for (const S of this.sides) { this.aiLoot(S); this.callOut(S); this.tactics(S); if (S.ai) this.aiAct(S) } }
      for (const S of this.sides) if (!S.vgOut && !S.live.some(u => !u.token)) this.rally(S);
      const a = A.live.length, b = B.live.length; if (!a || !b) return this.finish(a ? A : b ? B : null);
      if (this.t <= 0) { const h = S => S.live.reduce((s, u) => s + this.hp(u), 0), x = h(A), y = h(B); this.finish(this.boss || (x === y ? null : x > y ? A : B)) }
    }
    // จบการสู้ของยูนิต: แวนการ์ดฝั่งที่เหลือบุกป้อม
    finish(S) { this.phase = 'siege'; this.won = S; this.busy = true; this.items = []; this.shots = []; this.ev('won', { S }); this.current = (this.boss ? this.bossEnd() : S ? this.assault(S) : Promise.resolve()).then(() => { this.busy = false; if (this.phase !== 'over') this.endBattle() }) }
    endBattle() { this.phase = 'end'; for (const S of this.sides) { S.safeG = FV.GEAR.safe * Math.min(2, S.blocks.filter(b => b.k === 'safe' && b.hp > 0).length); S.gold += S.safeG; for (const u of [...S.all(), ...S.live]) { u.buffs = []; u.trip = u.tgt = u.on = u.wall = null; u.role = u.c.role } if (S.hand.length > CFG.handMax) this.discard(S, S.hand.length - CFG.handMax) } this.ev('roundEnd', { S: this.won, hit: this.hitFort }) }

    // แวนการ์ดบุกป้อม: ฝั่งรับเลือก Guard ก่อน แล้วฝั่งบุกค่อยเปิด Drive ป้อมเสียครั้งละ 1
    async assault(S) {
      const E = S.foe, H = this.H, A = S.vg, x = { S, E, A, T: E.vg, row: 2, isVg: true, onVg: true, guards: [], shield: 0, add: 0, help: S.live.filter(u => !u.token && !u.vg).length * CFG.help + this.late, drives: S.drives };
      x.atk = () => this.power(A) + x.add + x.help; x.need = () => this.need(x); x.def = () => x.shield; await H.stage('windup', x);
      for (const id of await H.guard(E, x) || []) { const i = E.hand.indexOf(id); if (i < 0) continue; E.hand.splice(i, 1); E.drop.push(id); x.shield += this.shieldOf(E, id, x); x.guards.push(id); if (FV.CARDS[id].num === 25) { const s = this.top(E); if (s) E.soul.push(s) } E.stats.guard++ }
      if (x.guards.length) await H.stage('guarded', x);
      for (let i = 0, n = x.drives; i < n; i++) { const id = this.top(S); if (!id) break; const c = FV.CARDS[id], tr = this.trigger(S, c, x, 'drive'); await H.stage('drive', { x, S, c, i, n, ...tr }); S.hand.push(id); this.ev('hand', { S }) }
      x.hit = x.shield < x.need(); this.hitFort = x.hit; await H.stage('clash', x);
      if (x.hit) {
        S.stats.hit++; // สเตจ 4 ขึ้นไป บุกสำเร็จแล้วซ้ำได้อีก เสียครั้งละ 1 เท่าเดิม
        for (let i = 0, n = this.strikes; i < n && E.dmg.length < this.life; i++) { const id = this.top(E); if (!id) break; const c = FV.CARDS[id], tr = this.trigger(E, c, x, 'damage'); E.dmg.push({ id, up: true }); E.gold++; await H.stage('damage', { x, S: E, c, i, n, ...tr }) }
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
        const f = S.fallen.slice().sort((a, b) => b.c.pow + b.star * 3000 - a.c.pow - a.star * 3000)[0], o = this.pal({ S, x: S.dir > 0 ? 5 : LEN - 5, z: ZC }), at = o || { x: S.dir > 0 ? 5 : LEN - 5, z: ZC }; S.restood = true; S.fallen = S.fallen.filter(w => w !== f);
        f.buffs = []; { const p = this.free(Math.max(.5, Math.min(LEN - .5, at.x - S.dir * .8)), Math.max(0, Math.min(9, at.z + .3))); this.enter(S, f, p.x, p.z) } if (S.teamOn) this.buff(f, FV.IGNITE_UP * V.star); f.hurt = Math.round(this.max(f) * .4); this.ev('deploy', { S, u: f }); this.say(f, 'ลุกอีกรอบ');
        for (const w of S.live) {
          const p = this.pat(w); if (w.id === 'CI-05' && !w.r.ash) { w.r.ash = true; w.hurt = 0; if (S.teamOn) this.buff(w, 2000 * w.star); this.say(w, 'เลือดเต็ม') }
          if (p === 'vgUp') { this.buff(V, this.bonus(w)); this.say(w, 'แวนการ์ด +' + this.bonus(w)) }
          if (p === 'fullLane') { for (const o of S.live) if (o !== w && this.near(o, w)) this.buff(o, this.bonus(w)); this.say(w, 'เพื่อนรอบตัว +' + this.bonus(w)) }
          if (p === 'paySelf' && S.soul.length && !w.r.pay) { w.r.pay = true; this.paySB(S, 1); w.hurt = 0; this.buff(w, this.bonus(w)); this.say(w, 'เลือดเต็ม +' + this.bonus(w)) }
        }
      } else if (V.id === 'GR-06') {
        const n = FV.BLOOM, e = S.foe.live.slice().sort((a, b) => this.prog(b) - this.prog(a))[0], own = v => S.dir > 0 ? v : LEN - v, x = e ? own(Math.max(.6, Math.min(17, own(e.x) - 1.2))) : own(7), z = e ? e.z : ZC, up = S.teamOn ? 1000 * V.star : 0; for (let i = 0; i < n; i++) this.sow(S, x, z + (i - (n - 1) / 2) * .8, up); if (S.plants.length >= 4) { this.buff(V, 10000); this.say(V, 'พืช 4 ตัว +10000') }
      } else {
        const c = this.crowd(S), L = this.lockable(S, c, 2).slice(0, FV.LOCK_MAX), O = S.live.filter(w => this.near(w, c, 3.2)); for (const u of L) this.lock(S, u, null); if (S.foe.vg.c.g >= 3) { for (const w of O) this.buff(w, FV.LOCK_UP); this.say(V, 'เพื่อนรอบจุดล็อก +' + FV.LOCK_UP) }
      }
      return true;
    }
    // ศัตรูที่มีพวกอยู่รอบตัวมากที่สุด
    crowd(S) { const a = this.lockable(S), n = u => a.filter(w => this.near(u, w, 2)).length; return a.slice().sort((p, q) => n(q) - n(p))[0] }
    shieldOf(S, id) {
      const c = FV.CARDS[id]; let s = c.shield + (this.has(S, 'warder') ? 3000 : 0);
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
    // เลือกชุดการ์ดเดียวตั้งแต่ต้นแล้วไล่เก็บจนครบ ไม่เปลี่ยนใจไปมา
    aiPrep(S) {
      this.ride(S); if (!S.goal) { const L = FV.COMBO[S.team]; S.goal = L[rnd(L.length)].ids.slice() }
      const inGoal = id => S.goal.includes(FV.CARDS[id].num), own = () => S.all().length - 1, need = () => S.all().filter(u => u !== S.vg && u.c.g <= S.vg.c.g).length < S.cap, low = S.life <= this.lifeAt(.4);
      const score = id => { const c = FV.CARDS[id], k = this.copies(S, id, 1).length, two = this.copies(S, id, 2).length; return (k >= 2 ? 14 + two * 4 : k ? 5 : 0) + two * 2 + (inGoal(id) ? 5 : 0) + (c.g <= S.vg.c.g ? 3 : c.g === S.vg.c.g + 1 ? 0 : -9) + c.g };
      for (let r = 0; r < 8; r++) {
        for (; ;) { const o = S.shop.map((id, i) => id && FV.CARDS[id].cost <= S.gold ? [score(id), i, id] : null).filter(Boolean).sort((a, b) => b[0] - a[0])[0]; if (!o || o[0] < (need() ? 1 : 6)) break; if (own() >= S.cap + 4 && o[0] < 10) break; if (this.buy(S, o[1])) break }
        const n = S.all().filter(u => u !== S.vg && u.c.g <= S.vg.c.g).length;
        // เลเวลก่อนเมื่อมีตัวรอลง ใกล้แพ้ทุ่มหมด ทีมเต็มแล้วเก็บทองไว้กินดอก
        if (n > S.cap && S.gold >= 4 && this.buyXp(S)) continue; const keep = need() || low ? 0 : this.round > 4 ? 10 : 4; if (S.gold >= keep + 2 + (low ? 1 : 2)) { this.reroll(S); continue } break;
      }
      this.arrange(S); this.aiShape(S); this.aiBuild(S);
      // บอตบางฝั่งให้แครี่เฝ้าจุด นักสู้พุ่งใส่ บางฝั่งปล่อยเดินอิสระทั้งทีม
      { const b = rnd(2); for (const u of S.rears) u.ord = !b ? 'roam' : u.role === 'R' ? 'hold' : u.role === 'F' ? 'die' : 'roam' }
      for (const u of S.rears) { const p = this.placeSkill(S, u); if (p && (p.cost !== 'CB1' || S.cb > 2)) p.run() }
      const spare = S.bench.filter(u => u && this.copies(S, u.id, u.star).length < 2 && !S.goal.includes(u.c.num) && u.c.g < S.vg.c.g).sort((a, b) => a.c.g - b.c.g); if (S.bench.filter(Boolean).length > 4) for (const u of spare.slice(0, 2)) this.sell(S, u);
    }
    // แทงก์กับนักสู้ยืนหน้าคนละแถว แครี่อยู่หลังสุด ซัพพอร์ตอยู่กลาง
    arrange(S) {
      const pool = S.all().filter(u => u !== S.vg); S.field.fill(null); S.bench = Array(CFG.benchSize).fill(null);
      const w = u => this.power(u) + (u.role === 'T' ? 2500 : u.role === 'F' ? 1500 : 0), can = pool.filter(u => u.c.g <= S.vg.c.g).sort((a, b) => w(b) - w(a)), use = [], names = new Set();
      while (use.length < S.cap && use.length < can.length) { const n = r => new Set(use.filter(u => u.role === r).map(u => u.id)).size, v = u => { const k = n(u.role), dup = use.some(o => o.id === u.id); return w(u) + (dup ? -2500 : k === 0 ? 3000 : k === 1 || k === 3 ? 1500 : 0) }; use.push(can.filter(u => !use.includes(u)).sort((a, b) => v(b) - v(a))[0]) } for (const u of use) names.add(u.id);
      for (const u of can.filter(u => !use.includes(u))) { if (names.size + 1 >= FV.TEAM[S.team].need) break; if (!names.has(u.id)) { use[use.length - 1] = u; names.add(u.id) } }
      // แทงก์กับนักสู้ยืนเรียงหน้าใกล้กัน แครี่ขึ้นที่สูงก่อนถ้าอยู่ใกล้แนว ซัพพอร์ตอยู่หลังแนว
      const mid = S.mid === undefined ? S.mid = 2 + rnd(6) : S.mid, open = (u, c, l) => c >= 0 && c < COLS && l >= 0 && l < LANES && !S.field[l * COLS + c] && !this.slotWhy(S, u, l * COLS + c), put = (u, c, l) => { let b = null, bs = 1e9; for (let i = 0; i < LANES * COLS; i++) { const x = i % COLS, z = Math.floor(i / COLS); if (!open(u, x, z)) continue; const t = this.terrOf(S, x, z); let v = Math.abs(x - c) * 1.1 + Math.abs(z - l); if (t === 'H') v -= Math.abs(z - mid) < 5 ? 3 : 0; if (t === 'E') v += 4; if (t === 'W') v += 1.5; if (v < bs) { bs = v; b = i } } if (b !== null) S.field[b] = u };
      const main = use.filter(u => u.role === 'T' || u.role === 'F').sort((a, b) => (a.role === 'T' ? 0 : 1) - (b.role === 'T' ? 0 : 1)), back = use.filter(u => !main.includes(u)), O = [0, 1, -1, 2, -2, 3, -3, 4]; main.forEach((u, i) => put(u, u.role === 'T' ? 6 : 5, Math.max(0, Math.min(9, mid + O[i % 8])))); back.forEach((u, i) => put(u, u.role === 'S' ? 4 : 3, Math.max(0, Math.min(9, mid + O[i % 8]))));
      for (const u of use) u.placed = true; let b = 0; for (const u of pool) if (!use.includes(u)) { if (b < CFG.benchSize) S.bench[b++] = u }
    }
    aiLoot(S) {
      if (S.boss) return; const k = S.idx;
      for (const it of this.items) { if (it.seen[k] || this.clock - it.at < it.wait) continue; it.seen[k] = true; if (this.comer(S, it)) continue; const u = this.fetcher(S, it); if (u && !this.fighting(u) && this.near(u, it, 6) && this.R() < LOOT.ai) this.fetch(S, it, u) }
    }
    // Tide วิ่งไปรุมจุดที่เพื่อนกำลังสู้อยู่เอง ไม่ต้องสั่ง
    tactics(S) {
      if (S.team !== 'TI' || this.clock < S.moveAt) return; const o = S.alive.find(w => w.on && w.role !== 'S'), u = o && S.alive.filter(w => w !== o && w.role !== 'S' && !this.fighting(w) && this.canShift(S, w) && !w.hi && this.ordOf(w) !== 'hold' && !this.near(w, o, 2.6)).sort((a, b) => this.dist(a, o) - this.dist(b, o))[0];
      if (u) { S.moveAt = this.clock + 4; this.shift(S, u, o.x - S.dir * .3, o.z + (o.z > ZC ? -.8 : .8)) }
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
  for (const k of Object.keys(FV.Field)) Engine.prototype[k] = FV.Field[k];
  FV.Engine = Engine;

  // ---------- เก็บและคืนสภาพทีม ใช้ส่งข้ามเครื่องและเก็บทีมบอต
  const du = u => u && { id: u.id, star: u.star, placed: u.placed, asked: !!u.asked, o: u.ord || '', b: u.buffs.filter(b => b.keepOnce).map(b => b.v) };
  const KEEP = ['hand', 'deck', 'drop', 'soul', 'shop', 'perks', 'offer'], NUM = ['prize', 'fernUp', 'freeRivet', 'gold', 'xp', 'lv', 'lock', 'didLock', 'income', 'ai', 'name', 'team', 'bp', 'plan', 'goal', 'mid', 'ms', 'way'];
  FV.dump = S => { const o = { vg: du(S.vg), field: S.field.map(du), bench: S.bench.map(du), dmg: S.dmg.map(d => [d.id, d.up ? 1 : 0]), stats: { ...S.stats }, blocks: S.blocks.map(b => [b.k, b.c, b.l, b.hp, b.max, b.city ? 1 : 0, b.r, b.a, b.s || 0]) }; for (const k of KEEP) o[k] = S[k].slice(); for (const k of NUM) o[k] = S[k]; return o };
  FV.undump = (E, o) => {
    const S = new Side(E, o.team, o.name, !!o.ai), mk = d => { if (!d) return null; const u = E.unit(S, d.id, d.star); u.placed = d.placed; u.asked = d.asked; if (ORD[d.o]) u.ord = d.o; u.buffs = d.b.map(v => ({ v, crit: 0, until: 0, keepOnce: true })); return u };
    for (const k of KEEP) S[k] = o[k].slice(); for (const k of NUM) S[k] = o[k]; S.dmg = o.dmg.map(([id, up]) => ({ id, up: !!up })); S.field = o.field.map(mk); S.bench = o.bench.map(mk); S.vg = mk(o.vg); S.vg.vg = true; S.stats = { ...o.stats }; if (o.blocks) S.blocks = o.blocks.map(([k, c, l, hp, max, city, r, a, s]) => { const b = Object.assign(E.newBlock(k, c, l, !!city, 1, s || null), { hp, max, r, gone: hp <= 0 }); if (a) { b.a = a.slice(); [b.w, b.h] = E.foot(b) } return b }); return S;
  };
  // ฝั่งของบอส: ตัวเดียวบนสนาม ไม่มีป้อมให้บุก แรงขึ้นตามรอบ
  FV.bossSide = (E, k, round) => { const q = FV.BOSS[k], S = new Side(E, 'CI', q.en, false), u = E.unit(S, 'BOSS-' + k, 1); u.vg = true; u.c = { ...u.c, hpk: q.hp, atkk: q.atk }; u.pow = FV.bossPow(round); S.vg = u; S.boss = k; S.bp = 0; E.boss = S; return S };
  FV.bossK = 1; FV.bossPow = r => Math.round((r < 4 ? 10400 : r < 14 ? 13300 + r * 1260 : 19300 + r * 800) * FV.bossK / 100) * 100;
  FV.newSide = (E, team, name, ai) => { const S = new Side(E, team, name, ai); for (let i = 0; i < 4; i++) E.draw(S, true); return S };
  // ให้คู่หนึ่งสู้กันจนจบแบบไม่มีภาพ คืนผลและสภาพทีมหลังสู้
  FV.fight = async (a, b, seed, round, life, place, x = {}) => {
    let E; E = new Engine({ stage: async () => { }, guard: async (S, x) => E.aiGuard(S, x) }, [a.team, (b || a).team], { party: true, life, place, seed: x.seed }); E.round = round; E.sides = [a, b].map(o => o ? FV.undump(E, { ...o, ai: true }) : null); if (x.boss) E.sides[1] = FV.bossSide(E, x.boss, round); E.startBattle(seed); let i = 0; while (E.phase !== 'end' && i++ < 600) { E.tick(.5); if (E.busy) await E.current }
    return { win: E.won ? E.sides.indexOf(E.won) : -1, hit: E.hitFort, sides: E.sides.map((S, k) => S.boss ? null : { ...FV.dump(S), ai: [a, b][k].ai }), n: E.n, t: E.clock, left: x.boss ? E.boss.live.includes(E.boss.vg) ? E.hp(E.boss.vg) / E.max(E.boss.vg) : 0 : 0 };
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
