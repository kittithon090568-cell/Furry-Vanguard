// สเตจแบบ 1-1, 1-2: การ์ดพลัง เหตุการณ์ ตลาด บอส และของวางที่ทำงานเองตอนสู้ ผสมเข้า Engine ผ่าน FV.Field ไม่มีเรื่องภาพ
(function () {
  const FV = window.FV, KIND = FV.KIND, { COLS, LANES, LEN } = FV.GEO;
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const take = (a, n, R = Math.random) => { a = a.slice(); const r = []; while (n-- > 0 && a.length) r.push(a.splice(Math.floor(R() * a.length), 1)[0]); return r };

  // ---------- ลำดับรอบ: สเตจ 1 มี 3 รอบ สเตจถัดไปมี 5 รอบ
  const T1 = ['fight', 'card', 'boss'], T2 = ['supply', 'card', 'event', 'market', 'boss'];
  FV.stageOf = r => { if (r < 4) return { s: 1, k: r, L: T1, type: T1[r - 1] }; const q = r - 4, k = q % 5; return { s: 2 + (q - k) / 5, k: k + 1, L: T2, type: T2[k] } };
  FV.stageName = r => { const q = FV.stageOf(r); return q.s + '-' + q.k };
  FV.RTYPE = {
    fight: { th: 'สู้ผู้เล่น', en: 'BATTLE', tip: 'ชนะแล้วบุกป้อมคู่แข่ง' }, supply: { th: 'เสบียง', en: 'SUPPLY', tip: 'ทอง +3 และแต้มก่อสร้าง +3 แล้วสู้ผู้เล่น' }, card: { th: 'การ์ดพลัง', en: 'POWER CARD', tip: 'เลือกการ์ดพลัง 1 จาก 3 ใบ มีผลทั้งแมตช์' },
    event: { th: 'เหตุการณ์', en: 'EVENT', tip: 'เมืองเกิดเรื่อง มีผลกับทั้งสองฝั่งในรอบนี้' }, market: { th: 'ตลาด', en: 'MARKET', tip: 'หยิบของฟรี 1 ชิ้น ใครเลือดน้อยมีตัวเลือกมากกว่า' }, boss: { th: 'บอส', en: 'BOSS', tip: 'ชนะได้ของพิเศษ 1 ชิ้น แพ้ป้อมเสียเลือด 1' }, loot: { th: 'หีบสมบัติ', en: 'TREASURE', tip: 'เลือกของพิเศษ 1 จาก 3 ชิ้น' },
  };
  FV.prepTime = r => r === 1 ? FV.CFG.prep1 : FV.CFG.prep + ({ card: 15, market: 15 }[FV.stageOf(r).type] || (r > 3 && FV.stageOf(r).k === 1 ? 12 : 0));

  // ---------- การ์ดพลัง r = บทบาทที่ได้ประโยชน์
  const PERK = FV.PERK = {
    iron: { th: 'เกราะเหล็ก', tip: 'ทั้งทีมเลือดเพิ่ม 12%', r: 'T' }, edge: { th: 'ใบมีดคม', tip: 'ทั้งทีมตีแรงขึ้น 10%', r: 'F' }, bastion: { th: 'ป้อมเคลื่อนที่', tip: 'แทงก์เริ่มสู้พร้อมเกราะ 25% ของเลือด', r: 'T' },
    sniper: { th: 'กล้องส่องไกล', tip: 'แครี่ยิงไกลขึ้นเกือบ 1 ช่อง', r: 'R' }, vamp: { th: 'เขี้ยวดูดเลือด', tip: 'นักสู้ดูดเลือดเพิ่ม 10%', r: 'F' }, choir: { th: 'เสียงประสาน', tip: 'ซัพพอร์ตฟื้นเลือดแรงขึ้น 40%', r: 'S' },
    battery: { th: 'แบตเตอรี่เต็ม', tip: 'ทุกตัวเริ่มสู้พร้อมมานา +20', r: 'S' }, crowd: { th: 'ตั๋วเสริม', tip: 'วางยูนิตบนสนามได้เพิ่ม 1 ตัว', r: 'V' }, rich: { th: 'บัญชีเงินฝาก', tip: 'ได้ทองเพิ่มรอบละ 2', r: 'V' },
    builder: { th: 'ช่างใหญ่', tip: 'ของที่วางทนขึ้น 40% และได้แต้มก่อสร้างเพิ่มรอบละ 2', r: 'T' }, breaker: { th: 'ค้อนทุบเมือง', tip: 'ตีสิ่งกีดขวางแรงขึ้น 80%', r: 'F' }, champion: { th: 'แชมเปียน', tip: 'แวนการ์ดที่ออกมาสู้เองแรงขึ้น 25%', r: 'V' },
    runner: { th: 'รองเท้าติดปีก', tip: 'ทั้งทีมเดินเร็วขึ้น 20%', r: 'F' }, warder: { th: 'ตราผู้พิทักษ์', tip: 'การ์ดทุกใบมีโล่ Guard เพิ่ม 3000', r: 'V' }, phoenix: { th: 'ปีกฟีนิกซ์', tip: 'ตัวแรกของเราที่ล้มในแต่ละรอบลุกขึ้นพร้อมเลือดครึ่งหนึ่ง', r: 'T' },
    scholar: { th: 'ตำราฝึก', tip: 'ได้ XP เพิ่มรอบละ 2', r: 'S' }, veteran: { th: 'เหรียญทหารผ่านศึก', tip: 'ยูนิต 2 ดาวขึ้นไปพลัง +2000', r: 'F' },
    crown: { th: 'มงกุฎ', tip: 'แวนการ์ดพลัง +4000 ตลอดแมตช์', r: 'V', off: 1 },
  };
  // ---------- ของพิเศษ
  const best = S => S.rears.filter(u => u.star < 3).sort((a, b) => b.c.pow + b.star * 3000 - a.c.pow - a.star * 3000)[0];
  const ITEM = FV.ITEM = {
    gold: { th: 'ถุงทอง', tip: 'ทอง +10', run: (E, S) => { S.gold += 10 } }, star: { th: 'ดาวเลื่อนขั้น', tip: 'ยูนิตบนสนามตัวที่แรงที่สุดได้เพิ่ม 1 ดาว', ok: best, run: (E, S) => { const u = best(S); if (u) { u.star++; E.ev('merge', { S, u }); E.merge(S, u) } } },
    cards: { th: 'กล่องการ์ด', tip: 'จั่ว 4 ใบ ไว้ใช้ Guard', run: (E, S) => { for (let i = 0; i < 4; i++) E.draw(S, true) } }, repair: { th: 'ทีมซ่อมเมือง', tip: 'ของและอาคารทุกชิ้นกลับมาเต็ม แต้มก่อสร้าง +6', run: (E, S) => { for (const b of S.blocks) if (b.hp > 0) b.hp = b.max; S.bp = Math.min(FV.BUILD.cap + 6, S.bp + 6) } },
    heart: { th: 'อิฐป้อม', tip: 'ป้อมฟื้นเลือด 1', ok: S => S.dmg.length, run: (E, S) => { S.drop.push(S.dmg.pop().id) } }, xp: { th: 'คู่มือกัปตัน', tip: 'XP +8', ok: S => S.lv < FV.CFG.lvMax, run: (E, S) => E.addXp(S, 8) }, crown: { th: 'มงกุฎ', tip: 'แวนการ์ดพลัง +4000 ตลอดแมตช์', ok: S => !S.perks.includes('crown'), run: (E, S) => { S.perks.push('crown') } },
  };
  // ---------- เหตุการณ์ในเมือง มีผลหนึ่งรอบกับทั้งสองฝั่ง
  const EVENT = FV.EVENT = {
    rain: { th: 'พายุฝน', tip: 'ทุกตัวเดินช้าลง 25%' }, fog: { th: 'หมอกหนา', tip: 'แครี่กับซัพพอร์ตยิงได้ใกล้ลง 1 ช่อง' }, quake: { th: 'แผ่นดินไหว', tip: 'ของและอาคารทุกชิ้นเสียความทน 40% ตอนเริ่มสู้' }, surge: { th: 'ไฟฟ้าลัดวงจร', tip: 'รางไฟฟ้าและท่อไอน้ำทำงานถี่ขึ้นเท่าตัว' },
    gold: { th: 'ขบวนทองรั่ว', tip: 'ของตกในสนามมากขึ้น 3 เท่า' }, mana: { th: 'คลื่นมานา', tip: 'ทุกตัวได้มานาเร็วขึ้น 50%' }, rage: { th: 'คืนเดือด', tip: 'ทุกตัวตีแรงขึ้น 25%' }, sale: { th: 'ลดล้างสต็อก', tip: 'REFRESH ฟรี 3 ครั้งในรอบนี้' },
  };
  const hash = (s, n) => seeded(((s | 0) ^ Math.imul(n + 1, 0x9E3779B1)) | 0);
  FV.eventOf = (seed, r) => { const st = FV.stageOf(r).s, L = take(Object.keys(EVENT), 8, hash(seed, 77)); return L[st % L.length] };
  const BOSS = FV.BOSS = {
    ram: { th: 'รถดันดินคลั่ง', en: 'RAMPAGE DOZER', tip: 'พุ่งชนเป็นเส้นตรง บดทุกอย่างที่ขวาง', way: 'กระจายตัว อย่ายืนเรียงแถว', hp: 1.3, atk: 1.2, rad: .95, sp: .95 },
    crane: { th: 'เครนลูกตุ้ม', en: 'WRECKING CRANE', tip: 'ฟาดลูกตุ้มใส่จุดที่ยืนกันแน่นที่สุด', way: 'วางยูนิตให้ห่างกัน ใช้แครี่ยิงไกล', hp: 1, atk: .92, rad: .95, sp: .7 },
    boiler: { th: 'หม้อไอน้ำเดินได้', en: 'STEAM WALKER', tip: 'พ่นไอน้ำร้อนเป็นรูปกรวยด้านหน้า', way: 'ล่อให้หันไปทางแทงก์ ใช้ซัพพอร์ตฟื้นเลือด', hp: 1.08, atk: 1.08, rad: .8, sp: .85 },
    colossus: { th: 'หัวจักรยักษ์', en: 'IRON COLOSSUS', tip: 'กระทืบพื้น ทุกตัวรอบข้างมึน', way: 'ให้แครี่ยืนไกล แทงก์รับหน้า', hp: 1.18, atk: 1.05, rad: .9, sp: .75 },
  };
  for (const k in BOSS) FV.CARDS['BOSS-' + k] = { id: 'BOSS-' + k, team: 'CI', num: 99, name: BOSS[k].th, latin: false, g: 3, pow: 9000, role: 'B', cost: 0, shield: 0, boss: k, a: BOSS[k].tip, b: BOSS[k].way };
  FV.bossOf = (seed, r) => { const s = FV.stageOf(r).s, L = take(['ram', 'crane', 'boiler'], 3, hash(seed, 5)); return s % 4 === 0 ? 'colossus' : L[(s - 1) % 4 % 3] };

  // ---------- ของวางใหม่ f = หันแล้วมีผล  walk = เหยียบผ่านได้  act = ทำงานเอง  r = เหมาะกับบทบาทไหน
  Object.assign(KIND, {
    wire: { th: 'ลวดหนาม', en: 'WIRE', cost: 1, hp: 9000, walk: 1, act: 1, r: 'R', tip: 'ศัตรูที่เหยียบเดินช้าและเสียเลือด' }, mine: { th: 'กับระเบิด', en: 'MINE', cost: 2, hp: 1000, walk: 1, act: 1, r: 'T', tip: 'ศัตรูเหยียบแล้วระเบิด ใช้ครั้งเดียว' },
    turret: { th: 'ป้อมปืน', en: 'TURRET', cost: 5, hp: 13000, act: 1, f: 1, r: 'TS', tip: 'ยิงศัตรูที่อยู่ด้านหน้าเอง' }, fan: { th: 'พัดลมยักษ์', en: 'BIG FAN', cost: 3, hp: 11000, act: 1, f: 1, r: 'R', tip: 'เป่าศัตรูด้านหน้าให้เดินช้าลงมาก' },
    medic: { th: 'ตู้ยา', en: 'MEDIC BOX', cost: 3, hp: 9000, act: 1, r: 'TF', tip: 'เพื่อนที่อยู่ใกล้ฟื้นเลือดเรื่อย ๆ' }, radio: { th: 'วิทยุสนาม', en: 'RADIO', cost: 3, hp: 9000, act: 1, r: 'RS', tip: 'เพื่อนที่อยู่ใกล้ได้มานาเร็วขึ้น' },
    light: { th: 'ไฟส่องสนาม', en: 'SPOTLIGHT', cost: 3, hp: 8000, act: 1, r: 'R', tip: 'แครี่กับซัพพอร์ตข้างไฟยิงไกลและแรงขึ้น' }, plate: { th: 'โล่เหล็ก', en: 'STEEL SHIELD', cost: 2, hp: 24000, f: 1, r: 'RS', tip: 'รับกระสุนที่มาจากด้านหน้าแทนเพื่อน' },
    hydrant: { th: 'หัวดับเพลิง', en: 'HYDRANT', cost: 1, hp: 7000, r: 'R', tip: 'พังแล้วน้ำท่วมรอบตัว ทุกคนเดินช้า' }, dummy: { th: 'หุ่นฟาง', en: 'DECOY', cost: 2, hp: 15000, r: 'RS', act: 1, tip: 'ล่อศัตรูที่เข้าใกล้ให้มาตีหุ่นก่อน' },
    container: { th: 'ตู้สินค้า', en: 'CONTAINER', cost: 4, hp: 42000, w: 1, h: 2, tall: true, r: 'T', tip: 'กำแพงสูง 2 ช่อง บังแนวยิงด้วย' }, gen: { th: 'เครื่องปั่นไฟ', en: 'GENERATOR', cost: 4, hp: 11000, act: 1, r: 'T', tip: 'ช็อตศัตรูรอบตัวทุก 5 วินาที' }, safe: { th: 'ตู้เซฟ', en: 'SAFE', cost: 2, hp: 12000, r: 'V', tip: 'ถ้ารอดจนจบรอบ ได้ทอง 2' },
  });
  for (const [k, r] of [['crate', 'T'], ['tyre', 'RS'], ['bag', 'RS'], ['oil', 'R'], ['wall', 'T']]) KIND[k].r = r;
  for (const k in KIND) { KIND[k].w = KIND[k].w || 1; KIND[k].h = KIND[k].h || 1 }
  FV.BUILDS = Object.keys(KIND).filter(k => !KIND[k].city); const BASE = ['crate', 'tyre', 'bag', 'oil', 'wall'];
  const WALLS = ['crate', 'tyre', 'wall', 'container', 'plate', 'dummy', 'hydrant'], AUTO = ['turret', 'fan', 'medic', 'radio', 'light', 'gen', 'mine', 'wire', 'oil', 'bag', 'safe'];
  const GEAR = FV.GEAR = { gun: 5, gunT: 1.05, gunV: 850, gunUp: 95, wind: 4.3, push: .95, aid: 1.9, aidV: .018, radio: 2.4, mp: 3.4, lit: 2.3, zap: 2.4, zapT: 5, zapV: 1500, zapUp: 200, mine: 1.9, wire: 420, wireUp: 55, safe: 2, lure: 3.1 };

  Object.assign(FV.Field, {
    kindOf(r) { const t = FV.stageOf(r).type; return this.o.plain ? 'fight' : t === 'boss' && !this.o.party ? 'loot' : t },
    has(S, k) { return S.perks.includes(k) },
    evOf(r) { return this.kindOf(r) === 'event' ? FV.eventOf(this.o.seed || 0, r) : null },
    // ของ 5 ชิ้นของรอบนี้: กำแพงอย่างน้อย 1 ของที่ทำงานเองอย่างน้อย 2
    offers(old) { if (this.o.plain) return BASE.slice(); const a = take(WALLS.filter(k => !old || !old.includes(k)), 1), b = take(AUTO.filter(k => !old || !old.includes(k)), 2), c = take(FV.BUILDS.filter(k => !a.includes(k) && !b.includes(k)), 2); return [...a, ...b, ...c].sort((x, y) => KIND[x].cost - KIND[y].cost) },
    reoffer(S) { if (this.phase !== 'prep') return 'เปลี่ยนของได้เฉพาะก่อนเริ่มสู้'; if (this.o.plain) return 'บทเรียนนี้ใช้ของชุดเดิม'; if (S.bp < 1) return 'แต้มก่อสร้างไม่พอ'; S.bp--; S.offer = this.offers(S.offer.filter(Boolean)); this.ev('offer', { S }); return null },
    things(S, n) { return take(Object.keys(ITEM).filter(k => !ITEM[k].ok || ITEM[k].ok(S)), n).map(k => 'i:' + k) },
    // ของและตัวเลือกตอนเปิดรอบ
    prepStage(S, r) {
      S.offer = this.offers(); S.pick = null; S.frees = 0; if (this.o.plain) return; const t = this.kindOf(r), e = this.evOf(r); if (r > 1) { if (this.has(S, 'rich')) S.gold += 2; if (this.has(S, 'scholar')) this.addXp(S, 2); if (this.has(S, 'builder')) S.bp = Math.min(FV.BUILD.cap, S.bp + 2) }
      if (t === 'supply') { S.gold += 3; S.bp = Math.min(FV.BUILD.cap + 3, S.bp + 3) } if (e === 'sale') S.frees = 3;
      if (t === 'card') S.pick = { t, L: take(Object.keys(PERK).filter(k => !PERK[k].off && !this.has(S, k)), 3).map(k => 'p:' + k) }; else if (t === 'loot') S.pick = { t, L: this.things(S, 3) };
      else if (t === 'market') { const g = Math.min(3, S.vg.c.g + 1), P = FV.POOL.map(n => FV.id(S.team, n)).filter(id => FV.CARDS[id].g <= g && FV.CARDS[id].g >= g - 1), n = 3 + (S.life <= this.lifeAt(.62) ? 1 : 0) + (S.life <= this.lifeAt(.31) ? 1 : 0); S.pick = { t, L: [...take(P, 2).map(id => 'u:' + id + ':2'), ...this.things(S, n - 2)] } }
      else if (S.prize) S.pick = { t: 'prize', L: this.things(S, 3) }; if (S.prize && t !== 'boss') S.prize = 0; if (S.pick && !S.pick.L.length) S.pick = null;
    },
    choose(S, i) { const q = S.pick; if (!q || !q.L[i]) return false; S.pick = null; const [t, k, n] = q.L[i].split(':'); if (t === 'p') S.perks.push(k); else if (t === 'u') this.give(S, k, +n); else ITEM[k].run(this, S); this.ev('pick', { S, id: q.L[i] }); return true },
    // ยูนิตฟรี ที่นั่งเต็มแล้วได้เป็นทองแทน
    give(S, id, star) { const u = this.unit(S, id, star), f = S.bench.indexOf(null); if (f < 0) { S.gold += this.price(u); return null } S.bench[f] = u; this.merge(S, u); return u },
    aiChoose(S) { const q = S.pick; if (!q) return; const n = {}; for (const u of S.all()) n[u.role] = (n[u.role] || 0) + 1; const v = s => { const [t, k] = s.split(':'); return Math.random() * 2 + (t === 'p' ? (n[PERK[k].r] || 0) * .5 + ({ crowd: 2, edge: 1.5, iron: 1.5 }[k] || 0) : t === 'u' ? 2.4 : { star: 3, heart: S.life <= this.lifeAt(.4) ? 4 : 1.5, crown: 2, gold: 2 }[k] || 1) }; this.choose(S, q.L.map((s, i) => [v(s), i]).sort((a, b) => b[0] - a[0])[0][1]) },

    // ---------- ตัวคูณตอนสู้
    hard(u) { const S = u.S; return (this.has(S, 'edge') ? 1.1 : 1) * (u.vg && this.has(S, 'champion') ? 1.25 : 1) * (this.evt === 'rage' ? 1.25 : 1) * (u.lit > this.clock ? 1.12 : 1) },
    pace(u) { return (this.has(u.S, 'runner') ? 1.2 : 1) * (this.evt === 'rain' ? .75 : 1) * (u.snag > this.clock ? .4 : 1) },
    // ทิศที่ของหัน 0 = หาศัตรู 90 = ขึ้นบน 180 = หาฐานเรา -90 = ลงล่าง
    face(b) { const n = ((Math.round(b.a[1] / 90) % 4) + 4) % 4; return { x: [1, 0, -1, 0][n] * b.S.dir, z: [0, -1, 0, 1][n] } },
    front(b, e, w) { const f = this.face(b), x = e.x - b.x, z = e.z - b.z, a = x * f.x + z * f.z, c = Math.abs(x * f.z - z * f.x); return a > 0 && (w ? c < w : a > c * .55) ? a : 0 },
    // โล่เหล็กฝั่งนั้นที่ขวางแนวกระสุนและหันหน้ารับอยู่
    screen(a, t) { const dx = t.x - a.x, dz = t.z - a.z, D = Math.sqrt(dx * dx + dz * dz), n = Math.ceil(D / .35); for (let k = 1; k < n; k++) { const b = this.grid[this.gi(a.x + dx * k / n, a.z + dz * k / n)]; if (b && b.k === 'plate' && b.S === t.S) { const f = this.face(b); if ((f.x * dx + f.z * dz) / D < -.45) return b } } return null },
    // ของที่ทำงานเอง เดินตามลำดับเดิมเสมอเพื่อให้สองเครื่องได้ผลตรงกัน
    stepGear(d) {
      const G = GEAR, c = this.clock, r = this.round; for (const b of this.gear) {
        if (b.hp <= 0) continue; const S = b.S, F = S.foe; b.t = (b.t || 0) - d; switch (b.k) {
          case 'turret': { if (b.t > 0) break; let e = null, m = G.gun; for (const u of F.live) { const q = this.dist(b, u) - (u.rad || 0); if (q < m && this.front(b, u) && this.sight(b, u)) { m = q; e = u } } if (!e) { b.t = .2; break } b.t = G.gunT; const far = m * .06 + .06; this.shots.push({ at: c + far, by: b, t: e, v: Math.round((G.gunV + G.gunUp * r) / 100) * 100 }); this.ev('gun', { b, t: e, far }); break }
          case 'fan': { const f = this.face(b); for (const u of F.live) if (!u.hi) { const a = this.front(b, u, 1.1); if (a && a < G.wind) this.mv(u, u.x + f.x * G.push * d * (u.rad ? .3 : 1), u.z + f.z * G.push * d * (u.rad ? .3 : 1)) } break }
          case 'medic': if (b.t <= 0) { b.t = .5; for (const u of S.live) if (u.hurt > 0 && this.dist(b, u) < G.aid) { this.heal(u, this.max(u) * G.aidV * (this.has(S, 'choir') ? 1.4 : 1)); this.ev('aid', { b, u }) } } break;
          case 'radio': for (const u of S.live) if (this.dist(b, u) < G.radio) this.addMp(u, G.mp * d); break;
          case 'light': if (b.t <= 0) { b.t = .3; for (const u of S.live) if ((u.role === 'R' || u.role === 'S') && this.dist(b, u) < G.lit) u.lit = c + .5 } break;
          case 'gen': if (!b.z) { b.z = 1; b.t = 2.5 } if (b.t <= 0) { const L = F.live.filter(u => this.dist(b, u) - (u.rad || 0) < G.zap); if (!L.length) { b.t = .3; break } b.t = G.zapT; this.ev('shock', { b, L }); for (const u of L) { u.cd += .6; this.wound(S, null, u, G.zapV + G.zapUp * r) } } break;
          case 'wire': { const L = F.live.filter(u => !u.hi && this.bd(u, b) < .15); for (const u of L) u.snag = c + .2; if (L.length && b.t <= 0) { b.t = .5; for (const u of L) this.wound(S, null, u, G.wire + G.wireUp * r); b.hp = Math.max(0, b.hp - 600 * L.length); this.ev('chip', { b, v: 600 }); if (!b.hp) this.crumble(b, null) } break }
          case 'mine': if (F.live.some(u => !u.hi && this.bd(u, b) < .2 + (u.rad || 0) * .5)) this.crumble(b, null); break;
          case 'dummy': for (const u of F.live) if (!u.on && !u.wall && !u.hi && u.lured !== b && !u.trip && this.rl(u).sp > 0 && this.bd(u, b) < G.lure) { u.lured = b; u.wall = b; u.wallT = 0 } break;
        }
      }
    },
    // น้ำจากหัวดับเพลิงท่วม 3 × 3 ช่อง
    flood(b) { const L = [], i = this.gi(b.x, b.z), x = i % LEN, z = (i - x) / LEN; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const X = x + a, Z = z + c; if (X < 0 || X >= LEN || Z < 0 || Z >= LANES) continue; const j = Z * LEN + X; if (!this.terr[j]) { this.terr[j] = 'W'; L.push(j) } } this.mapv++; this.ev('flood', { b, L }) },

    // ---------- บอส
    // ท่าไม้ตายของแต่ละตัว: เตือนก่อนเสมอ แล้วค่อยโดน
    bossCast(u, t) {
      const S = u.S, F = S.foe, k = u.c.boss, p = this.power(u) * u.c.atkk, c = this.clock, D = Math.max(.1, this.dist(u, t)), v = q => Math.round(p * q / 100) * 100; u.mp = 0;
      const area = (x, z, r, q, stun) => { for (const e of F.live.slice()) if (F.live.includes(e) && this.dist(e, { x, z }) < r) { if (stun) { e.stun = this.clock + stun; e.on = null } this.wound(S, u, e, v(q)) } for (const b of new Set(this.grid)) if (b && b.S !== S && this.bd({ x, z }, b) < r - .5) this.hitBlock(b, v(q) * 3, u) };
      if (k === 'ram') { let e = t; for (const w of F.live) if (!w.hi && this.dist(u, w) > this.dist(u, e) && this.dist(u, w) < 7.5) e = w; const q = Math.max(.1, this.dist(u, e)), dx = (e.x - u.x) / q, dz = (e.z - u.z) / q; u.hush = c + .85; this.ev('btell', { u, k, dx, dz, r: 6.5, t: .85 }); this.bq.push({ at: c + .85, f: () => { u.dash = { dx, dz, left: 6.5, hit: new Set(), v: v(.42) }; this.ev('bhit', { u, k }) } }) }
      else if (k === 'crane') { let e = t, m = 0; for (const w of F.live) { if (this.dist(u, w) > 6.5) continue; const n = F.live.filter(o => this.dist(o, w) < 2).length; if (n > m) { m = n; e = w } } const x = e.x, z = e.z; u.hush = c + 1.5; this.ev('btell', { u, k, x, z, r: 2.1, t: 1 }); this.bq.push({ at: c + 1, f: () => { this.ev('bhit', { u, k, x, z }); area(x, z, 2.1, .55) } }) }
      else if (k === 'boiler') { const dx = (t.x - u.x) / D, dz = (t.z - u.z) / D; u.hush = c + 2.3; this.ev('btell', { u, k, dx, dz, r: 4.8, t: .6 }); for (let i = 0; i < 6; i++) this.bq.push({ at: c + .6 + i * .28, f: () => { if (!i) this.ev('bhit', { u, k, dx, dz }); for (const e of F.live.slice()) { const x = e.x - u.x, z = e.z - u.z, q = Math.sqrt(x * x + z * z); if (q < 4.8 && x * dx + z * dz > q * .78) this.wound(S, u, e, v(.11)) } } }) }
      else { u.hush = c + 1.3; this.ev('btell', { u, k, x: u.x, z: u.z, r: 3.5, t: .8 }); this.bq.push({ at: c + .8, f: () => { this.ev('bhit', { u, k, x: u.x, z: u.z }); area(u.x, u.z, 3.5, .38, 1.3) } }) }
      this.ev('cast', { u, hit: [] }); return true;
    },
    stepBoss(d) {
      if (this.bq.length) { const n = this.bq.filter(q => q.at <= this.clock); if (n.length) { this.bq = this.bq.filter(q => q.at > this.clock); for (const q of n) if (this.boss.live.includes(this.boss.vg)) q.f() } }
      const u = this.boss.vg, h = u.dash; if (!this.boss.live.includes(u)) return; this.addMp(u, 9 * d); if (!h) return; const m = Math.min(h.left, 10 * d); h.left -= m; u.look = h.dx * u.S.dir >= 0 ? 1 : -1; const x = u.x + h.dx * m, z = u.z + h.dz * m; if (x < .6 || x > LEN - .6 || z < 0 || z > LANES - 1) h.left = 0; else { u.x = x; u.z = z }
      for (const b of new Set(this.grid)) if (b && b.S !== u.S && !h.hit.has(b) && this.bd(u, b) < .7) { h.hit.add(b); this.hitBlock(b, 26000, u); if (b.hp > 0) h.left = Math.min(h.left, .4) }
      for (const e of u.S.foe.live.slice()) if (!h.hit.has(e) && this.dist(u, e) < 1.55) { h.hit.add(e); this.wound(u.S, u, e, h.v); if (u.S.foe.live.includes(e)) this.mv(e, e.x - h.dz * 1.1 * (((e.z - u.z) * h.dx - (e.x - u.x) * h.dz) >= 0 ? 1 : -1), e.z + h.dx * 1.1 * (((e.z - u.z) * h.dx - (e.x - u.x) * h.dz) >= 0 ? 1 : -1)) }
      if (h.left <= 0) { const p = this.free(u.x, u.z); u.x = p.x; u.z = p.z; u.dash = null; u.hush = this.clock + .5 }
    },
    // จบรอบบอส: ชนะได้ของพิเศษรอบหน้า แพ้ป้อมเสียเลือด 1 ไม่มี Guard
    async bossEnd() {
      const B = this.boss, S = B.foe, win = !B.live.includes(B.vg); this.won = win ? S : B; if (win) { S.prize = 1; S.stats.boss = (S.stats.boss || 0) + 1; await this.H.stage('bossWin', { S }); return }
      this.hitFort = true; for (let i = 0; i < this.strikes && S.dmg.length < this.life; i++) { const id = this.top(S); if (id) { S.dmg.push({ id, up: true }); S.gold++ } } await this.H.stage('bossLose', { S }); if (S.dmg.length >= this.life) this.ev('fall', { S });
    },
  });
  // บอตวางของจากชุดที่สุ่มได้: แนวหน้า กับดัก ของสนับสนุนข้างเพื่อน
  FV.Field.aiBuild = function (S) {
    const T = k => KIND[k].cost, R = Math.random; if (!S.plan) S.plan = ['wall', 'trap', 'nest'][Math.floor(R() * 3)]; for (const b of this.built(S).sort((a, b) => T(b.k) - T(a.k))) if (b.hp < b.max * .5 && T(b.k) > 1 && S.bp > 1) this.fix(S, b);
    const U = S.rears.map(u => { const i = S.field.indexOf(u); return { u, c: i % COLS, l: Math.floor(i / COLS) } }), back = U.filter(q => q.u.role === 'R' || q.u.role === 'S'), front = U.filter(q => q.u.role === 'T' || q.u.role === 'F'), M = (front.length ? front : U).map(q => q.l), mid = M.length ? Math.round(M.reduce((a, b) => a + b, 0) / M.length) : 4, col = Math.min(8, Math.max(5, ...front.map(q => q.c + 1), 5));
    const near = (L, dc) => L.flatMap(q => [[q.c + dc, q.l], [q.c + dc, q.l + 1], [q.c + dc, q.l - 1], [q.c, q.l + 1], [q.c, q.l - 1], [q.c - 1, q.l]]), line = (c, D) => D.map(d => [c, mid + d]), bk = back.length ? back : U, fr = front.length ? front : U;
    const spot = k => ({ medic: near(fr, -1), radio: near(bk, 0), light: near(bk, 0), bag: near(bk, 1), plate: near(bk, 1), oil: line(Math.min(9, col + 2), [0, 2, -2, 4]), mine: line(Math.min(9, col + 1), [0, 1, -1, 2, -2]), wire: line(Math.min(9, col + 1), [0, 1, -1, 2, -2]), gen: line(col, [1, -1, 2, -2]), turret: line(Math.max(1, col - 3), [0, 1, -1, 2, -2]), fan: line(Math.max(1, col - 1), [0, 1, -1]), safe: [[0, 0], [0, 9], [1, 0], [1, 9], [0, 1], [0, 8]] }[k] || line(col, [1, -1, 2, -2, 3, -3, 4, -4]));
    const w = k => (S.plan === 'wall' && WALLS.includes(k) ? 2 : S.plan === 'trap' && ['oil', 'mine', 'wire', 'gen'].includes(k) ? 2 : S.plan === 'nest' && ['bag', 'medic', 'radio', 'light', 'plate', 'turret', 'fan'].includes(k) ? 2 : 0) + (k === 'turret' ? 1.5 : 0) + ([...KIND[k].r].some(r => U.some(q => q.u.role === r)) ? 1 : 0) - (k === 'safe' && S.blocks.filter(b => b.k === 'safe').length > 1 ? 9 : 0) + R();
    let n = 0; for (const k of S.offer.filter(Boolean).sort((a, b) => w(b) - w(a))) { if (S.bp < T(k) || w(k) < 0) continue; for (const [c, l] of spot(k)) if (!this.buildWhy(S, k, c, l)) { this.build(S, k, c, l); n++; break } } return n;
  };
})();
