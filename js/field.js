// สนาม 10 × 10 ต่อฝั่ง: ภูมิประเทศ เมืองที่พังได้ ของที่ผู้เล่นวาง และการหาทางเดิน
// ใช้ร่วมกับ engine.js (ผสมเมธอดเข้า Engine) ไม่มีเรื่องภาพในไฟล์นี้
(function () {
  const FV = window.FV;
  const LANES = 10, COLS = 10, LEN = 20, ZC = 4.5, ZMAX = 9.3, ZMIN = -.3;
  FV.GEO = { LANES, COLS, LEN, CW: 1.4, LZ: 1.4, ZC };
  // ผังครึ่งสนามของแต่ละแมป คอลัมน์ 0 ติดป้อม คอลัมน์ 9 ติดกลางสนาม อีกฝั่งเป็นภาพสะท้อน
  // H ที่สูง  W น้ำขังหรือโคลน  E รางไฟฟ้าหรือท่อไอน้ำ  B อาคาร 2×2  C รถ 2×1  o ถังน้ำมัน
  const LAYOUT = FV.LAYOUT = {
    station: ['.....Bb...', '..HH.bb..o', '..........', '.....Cc.E.', '........E.', '...H....E.', '........E.', '..H...Bb..', '..H...bb.o', '....WW....'],
    pier: ['..HH....WW', '.....Bb.WW', '.....bb...', '........o.', '...H..E...', '...H..E...', '......E.WW', '..Cc....WW', '..H...Bb..', '..H...bb.o'],
    garden: ['...Bb.....', '...bb.HH..', '.......WW.', '..H..o.WW.', '..H.....E.', '........E.', '...Cc.....', '.....WWBb.', '..HH.WWbb.', '..........'],
    depot: ['..HH..Cc.o', '..........', '....Bb..E.', '....bb..E.', '..H.....E.', '..H...o...', '....Bb..E.', '....bb..E.', '.......WW.', '..HH..Cc..'],
    terminal: ['..H..Bb...', '..H..bb.o.', '......WW..', '....E.WW..', '....E.....', '....E..H..', '.......H..', '..Cc.Bb...', '..H..bb..o', '..H....WW.'],
  };
  // ชื่อเรียกของกลไกในแต่ละแมป
  FV.TERR = { H: { th: 'ที่สูง', tip: 'เฉพาะแครี่กับซัพพอร์ต ยิงไกลขึ้นและแรงขึ้น 15%' }, W: { th: 'น้ำขังและโคลน', tip: 'เดินช้าลงเกือบครึ่ง' }, E: { th: 'รางไฟฟ้าและท่อไอน้ำ', tip: 'เตือนก่อน 1 วินาที แล้วทำดาเมจทุกตัวที่ยืนอยู่' }, o: { th: 'ถังน้ำมัน', tip: 'แตกแล้วระเบิดใส่ทุกอย่างรอบตัว' } };
  const KIND = FV.KIND = {
    crate: { th: 'ลังไม้', en: 'CRATE', cost: 1, hp: 9000, w: 1, h: 1, tip: 'ถูกที่สุด ถ่วงเวลาได้นิดเดียว' },
    tyre: { th: 'กองยาง', en: 'TYRES', cost: 2, hp: 15000, w: 1, h: 1, tip: 'โดนยิงไกลเสียหายแค่ครึ่งเดียว' },
    bag: { th: 'กระสอบทราย', en: 'SANDBAG', cost: 2, hp: 17000, w: 1, h: 1, tip: 'เพื่อนที่อยู่ติดกันโดนยิงเบาลง 30%' },
    oil: { th: 'ถังน้ำมัน', en: 'FUEL DRUM', cost: 2, hp: 3600, w: 1, h: 1, tip: 'แตกแล้วระเบิดรอบตัว 2 ช่อง' },
    wall: { th: 'แบริเออร์คอนกรีต', en: 'BARRIER', cost: 3, hp: 34000, w: 1, h: 1, tip: 'ทนที่สุด' },
    house: { th: 'อาคาร', en: 'BUILDING', hp: 27000, w: 2, h: 2, tall: true, city: true },
    car: { th: 'รถยนต์', en: 'CAR', hp: 15000, w: 2, h: 1, city: true },
  };
  FV.BUILDS = ['crate', 'tyre', 'bag', 'oil', 'wall'];
  const BUILD = FV.BUILD = { start: 8, per: 5, cap: 15, max: 16, fix: 1, blast: 2.3, unit: 5200, unitUp: 420, block: 15000 };
  const PULSE = FV.PULSE = { every: 6.4, warn: 3.8, on: 5, tick: .4 };
  let bid = 1;
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

  FV.Field = {
    // ---------- ข้อมูลช่อง
    layout() { return LAYOUT[this.map] || LAYOUT.station },
    terrOf(c, l) { const k = this.layout()[l][c]; return k === 'H' || k === 'W' || k === 'E' ? k : '' },
    // เมืองครึ่งสนามของฝั่งนั้นตอนเริ่มแมตช์ พังแล้วพังเลย
    city() { const r = []; this.layout().forEach((s, l) => [...s].forEach((k, c) => { const n = { B: 'house', C: 'car', o: 'oil' }[k]; if (n) r.push(this.newBlock(n, c, l, true)) })); return r },
    newBlock(k, c, l, city) { const q = KIND[k], hp = Math.round(q.hp * (city ? 1 : 1 + .06 * Math.max(0, (this.round || 1) - 1)) / 100) * 100; return { id: bid++, k, c, l, w: q.w, h: q.h, hp, max: hp, city: !!city, r: this.round || 0, a: [0, 0, 0] } },
    blockAt(S, c, l) { return S.blocks.find(b => b.hp > 0 && c >= b.c && c < b.c + b.w && l >= b.l && l < b.l + b.h) || null },
    built(S) { return S.blocks.filter(b => !b.city) },
    // วางยูนิตบนช่องนี้ได้ไหม คืนเหตุผลถ้าไม่ได้
    slotWhy(S, u, i) { const c = i % COLS, l = Math.floor(i / COLS); if (this.blockAt(S, c, l)) return 'ช่องนี้มีสิ่งกีดขวาง'; if (this.terrOf(c, l) === 'H' && u.role !== 'R' && u.role !== 'S') return 'ที่สูงวางได้เฉพาะแครี่กับซัพพอร์ต'; return null },

    // ---------- วางของในช่วงเตรียมทีม
    buildWhy(S, k, c, l, self) {
      if (this.phase !== 'prep') return 'วางของได้เฉพาะก่อนเริ่มสู้'; if (c < 0 || c >= COLS || l < 0 || l >= LANES) return 'อยู่นอกสนามฝั่งเรา'; if (!self && S.bp < KIND[k].cost) return 'แต้มก่อสร้างไม่พอ'; if (!self && this.built(S).length >= BUILD.max) return `วางได้ไม่เกิน ${BUILD.max} ชิ้น`;
      const o = this.blockAt(S, c, l); if (o && o !== self) return 'ช่องนี้มีสิ่งกีดขวางแล้ว'; const t = this.terrOf(c, l); if (t === 'H') return 'วางของบนที่สูงไม่ได้'; if (t === 'E') return 'วางบนรางไฟฟ้าหรือท่อไอน้ำไม่ได้'; if (S.field[l * COLS + c]) return 'มียูนิตยืนอยู่'; return null;
    },
    build(S, k, c, l) { const e = this.buildWhy(S, k, c, l); if (e) return e; S.bp -= KIND[k].cost; const b = this.newBlock(k, c, l); S.blocks.push(b); this.ev('build', { S, b }); return null },
    // ย้ายได้ทุกชิ้นฝั่งเรา รวมของที่ติดมากับแมป ชนกับชิ้นขนาดเท่ากันจะสลับที่กัน
    moveWhy(S, b, c, l) {
      if (this.phase !== 'prep') return 'ย้ายของได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว ย้ายไม่ได้'; if (c < 0 || c + b.w > COLS || l < 0 || l + b.h > LANES) return 'อยู่นอกสนามฝั่งเรา'; const sw = this.swapOf(S, b, c, l);
      for (let j = l; j < l + b.h; j++) for (let i = c; i < c + b.w; i++) { const o = this.blockAt(S, i, j), t = this.terrOf(i, j); if (o && o !== b && o !== sw) return 'ช่องนี้มีสิ่งกีดขวางแล้ว'; if (t === 'H') return 'วางของบนที่สูงไม่ได้'; if (t === 'E') return 'วางบนรางไฟฟ้าหรือท่อไอน้ำไม่ได้'; if (S.field[j * COLS + i]) return 'มียูนิตยืนอยู่' } return null;
    },
    // มุมของชิ้นนั้นเป็นองศา [X, Y, Z] ช่องที่กินเปลี่ยนตามทิศของด้านยาว ตั้งขึ้นแล้วเหลือช่องเดียว
    foot(b) { const q = KIND[b.k]; if (q.w === q.h) return [q.w, q.h]; const [x, y, z] = b.a.map(v => v * Math.PI / 180), X = Math.cos(z), Y = Math.sin(z) * Math.cos(x), Z = Math.sin(z) * Math.sin(x), a = Math.abs(X * Math.cos(y) + Z * Math.sin(y)), c = Math.abs(Z * Math.cos(y) - X * Math.sin(y)); return Math.abs(Y) > .8 ? [1, 1] : c > a + 1e-6 ? [q.h, q.w] : [q.w, q.h] },
    turnBlock(S, b, i, deg) {
      if (this.phase !== 'prep') return 'หมุนของได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว หมุนไม่ได้'; deg = ((Math.round(deg) + 180) % 360 + 360) % 360 - 180; if (deg === -180) deg = 180; if (b.a[i] === deg) return null; const o = { a: b.a, w: b.w, h: b.h }; b.a = b.a.slice(); b.a[i] = deg; const [w, h] = this.foot(b);
      if (w !== o.w || h !== o.h) { b.w = w; b.h = h; const L = [], cx = b.c + o.w / 2, cz = b.l + o.h / 2; for (let l = b.l - h + 1; l < b.l + o.h; l++) for (let c = b.c - w + 1; c < b.c + o.w; c++) L.push([Math.abs(c + w / 2 - cx) + Math.abs(l + h / 2 - cz), c, l]); L.sort((p, q) => p[0] - q[0] || p[2] - q[2] || p[1] - q[1]); const f = L.find(q => !this.swapOf(S, b, q[1], q[2]) && !this.moveWhy(S, b, q[1], q[2])); if (!f) { Object.assign(b, o); return 'ที่รอบข้างแคบไป หมุนไม่ได้' } b.c = f[1]; b.l = f[2] }
      this.ev('build', { S, b, moved: true }); return null;
    },
    swapOf(S, b, c, l) { const o = this.blockAt(S, c, l); return o && o !== b && o.c === c && o.l === l && o.w === b.w && o.h === b.h ? o : null },
    moveBlock(S, b, c, l) { const e = this.moveWhy(S, b, c, l); if (e) return e; const o = this.swapOf(S, b, c, l); if (o) { o.c = b.c; o.l = b.l } b.c = c; b.l = l; this.ev('build', { S, b, o, moved: true }); return null },
    scrap(S, b) { if (b.city || this.phase !== 'prep') return 0; const p = Math.floor(KIND[b.k].cost * b.hp / b.max); S.blocks = S.blocks.filter(x => x !== b); S.bp = Math.min(BUILD.cap, S.bp + p); this.ev('scrap', { S, b, p }); return p },
    fix(S, b) { if (this.phase !== 'prep') return 'ซ่อมได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว ซ่อมไม่ได้'; if (b.hp >= b.max) return 'ยังไม่เสียหาย'; if (S.bp < BUILD.fix) return 'แต้มก่อสร้างไม่พอ'; S.bp -= BUILD.fix; b.hp = b.city ? Math.min(b.max, b.hp + Math.round(b.max / 2)) : b.max; this.ev('fix', { S, b }); return null },

    // ---------- ตารางตอนสู้ 20 × 10
    makeGrid() {
      this.grid = Array(LEN * LANES).fill(null); this.terr = Array(LEN * LANES).fill(''); this.mapv = 1; this.booms = []; this.pulse = 0; this.zapT = 0;
      for (const S of this.sides) { const g = c => S.dir > 0 ? c : LEN - 1 - c; for (let l = 0; l < LANES; l++) for (let c = 0; c < COLS; c++) this.terr[l * LEN + g(c)] = this.terrOf(c, l); for (const b of S.blocks) { b.S = S; if (b.hp <= 0) continue; for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) this.grid[(b.l + j) * LEN + g(b.c + i)] = b; b.x0 = S.dir > 0 ? b.c : LEN - b.c - b.w; b.z0 = b.l - .5; b.x = b.x0 + b.w / 2; b.z = b.z0 + b.h / 2 } }
    },
    gi(x, z) { return Math.max(0, Math.min(LANES - 1, Math.round(z))) * LEN + Math.max(0, Math.min(LEN - 1, Math.floor(x))) },
    at(x, z) { return this.terr[this.gi(x, z)] },
    // ระยะจากจุดถึงขอบสิ่งกีดขวาง
    bd(p, b) { const dx = Math.max(b.x0 - p.x, 0, p.x - b.x0 - b.w), dz = Math.max(b.z0 - p.z, 0, p.z - b.z0 - b.h); return Math.sqrt(dx * dx + dz * dz) },
    // 0 เดินได้  1 ข้ามได้ (ของฝั่งตัวเอง)  2 ต้องพังก่อน  3 ปีนไม่ได้
    wallFor(u, i) { if (this.terr[i] === 'H') return u.hi && this.gi(u.x, u.z) === i ? 0 : 3; const b = this.grid[i]; return !b ? 0 : b.S === u.S && !b.city ? 1 : 2 },
    // ขยับโดยไม่ทะลุของแข็ง ชนแล้วไถลไปตามขอบ
    mv(u, x, z) {
      x = Math.max(.05, Math.min(LEN - .05, x)); z = Math.max(ZMIN, Math.min(ZMAX, z)); const here = this.gi(u.x, u.z), ok = (a, b) => { const i = this.gi(a, b); return i === here || this.wallFor(u, i) < 2 };
      if (!ok(x, z)) { if (ok(x, u.z)) z = u.z; else if (ok(u.x, z)) x = u.x; else return false } u.x = x; u.z = z; const i = this.gi(x, z); if (u.hi && i !== here && this.terr[i] !== 'H') { u.hi = false; this.ev('climb', { u }) } return true;
    },
    slow(u) { const i = this.gi(u.x, u.z); return (this.terr[i] === 'W' ? .55 : 1) * (this.grid[i] ? .5 : 1) },
    // แนวตรงโล่งไหม
    clear(u, x, z) { const dx = x - u.x, dz = z - u.z, D = Math.sqrt(dx * dx + dz * dz); if (D < .1) return true; const n = Math.ceil(D / .3), px = -dz / D * .3, pz = dx / D * .3, here = this.gi(u.x, u.z); for (let k = 1; k <= n; k++) { const a = u.x + dx * k / n, b = u.z + dz * k / n; for (const s of [-1, 1]) { const i = this.gi(a + px * s, b + pz * s); if (i !== here && (this.wallFor(u, i) || this.terr[i] === 'E')) return false } } return true },
    // อาคารบังแนวยิง ยกเว้นยิงลงมาจากที่สูง
    sight(a, t) { if (a.hi) return true; const dx = t.x - a.x, dz = t.z - a.z, D = Math.sqrt(dx * dx + dz * dz), n = Math.ceil(D / .4); for (let k = 1; k < n; k++) { const b = this.grid[this.gi(a.x + dx * k / n, a.z + dz * k / n)]; if (b && KIND[b.k].tall && b !== t) return false } return true },
    dps(u) { const R = this.rl(u); return Math.max(300, this.power(u) * R.atk / R.int) },
    // หาทางเดินที่ใช้เวลาน้อยที่สุด ชั่งใจเองว่าจะอ้อมหรือพังทะลุ
    route(u, goal) {
      const n = LEN * LANES, D = new Float64Array(n).fill(1e9), P = new Int16Array(n).fill(-1), done = new Uint8Array(n), src = this.gi(u.x, u.z), heap = [[0, src]], dps = this.dps(u), sp = this.rl(u).sp * this.SPD, hot = this.pulse > 0;
      const push = q => { let i = heap.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }, pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c } } return t };
      D[src] = 0; while (heap.length) {
        const [d, i] = pop(); if (done[i]) continue; done[i] = 1; if (i === goal) break; const x = i % LEN, z = (i - x) / LEN;
        for (const [a, b, w] of N8) {
          const nx = x + a, nz = z + b; if (nx < 0 || nx >= LEN || nz < 0 || nz >= LANES) continue; const j = nz * LEN + nx; if (done[j]) continue; const f = this.wallFor(u, j); if (f === 3 && j !== goal) continue;
          if (a && b && (this.wallFor(u, z * LEN + nx) > 1 || this.wallFor(u, nz * LEN + x) > 1)) continue;
          let c = w; const t = this.terr[j]; if (t === 'W') c *= 1.8; if (t === 'E') c += hot ? 7 : 2.5; if (f === 1) c += 2; if (f === 2) c += 1 + this.grid[j].hp / dps * sp * .55;
          if (d + c < D[j]) { D[j] = d + c; P[j] = i; push([D[j], j]) }
        }
      }
      if (P[goal] < 0) return []; const r = []; for (let i = goal; i !== src && i >= 0; i = P[i]) r.push(i); return r.reverse();
    },
    // เดินไปยังจุดหมายแบบอ้อมสิ่งกีดขวาง คืนสิ่งกีดขวางที่ต้องพังถ้าทางตัน
    go(u, x, z, m) {
      m *= this.slow(u); if (this.clear(u, x, z)) { u.path = null; this.stepTo(u, x, z, m); return null }
      const k = this.gi(x, z); if (!u.path || u.pk !== k || u.pv !== this.mapv || u.pt < this.clock) { u.path = this.route(u, k); u.pk = k; u.pv = this.mapv; u.pt = this.clock + 1.1 + (u.n % 5) * .1 }
      const p = u.path, X = i => i % LEN + .5, Z = i => Math.floor(i / LEN); while (p.length && Math.abs(X(p[0]) - u.x) + Math.abs(Z(p[0]) - u.z) < .4) p.shift(); while (p.length > 1 && this.clear(u, X(p[1]), Z(p[1]))) p.shift();
      if (!p.length) { this.stepTo(u, x, z, m); return null } if (this.pulse && this.terr[p[0]] === 'E' && this.at(u.x, u.z) !== 'E' && !(u.role === 'T' && this.hp(u) > this.max(u) * .6)) return null; const b = this.grid[p[0]]; if (b && this.wallFor(u, p[0]) === 2) return b; this.stepTo(u, X(p[0]), Z(p[0]), m); return null;
    },
    stepTo(u, x, z, m) { const dx = x - u.x, dz = z - u.z, D = Math.sqrt(dx * dx + dz * dz); if (D <= m) { this.mv(u, x, z); return true } this.mv(u, u.x + dx / D * m, u.z + dz / D * m); return false },
    // จุดว่างใกล้จุดที่ขอ
    free(x, z) { const f = (a, b) => { const i = this.gi(a, b); return !this.grid[i] && this.terr[i] !== 'H' }; if (f(x, z)) return { x, z }; for (let r = 1; r < 5; r++) for (const [a, b] of N8) { const p = { x: Math.max(.4, Math.min(LEN - .4, x + a * r)), z: Math.max(0, Math.min(9, z + b * r)) }; if (f(p.x, p.z)) return p } return { x, z } },

    // ---------- ความเสียหายของสิ่งกีดขวาง
    hitBlock(b, v, a, far) { if (!b || b.hp <= 0) return; if (far && b.k === 'tyre') v *= .5; v = Math.round(v / 100) * 100; if (v <= 0) return; b.hp = Math.max(0, b.hp - v); this.ev('chip', { b, v, a }); if (!b.hp) this.crumble(b, a) },
    crumble(b, a) {
      if (b.gone) return; b.gone = true; b.hp = 0; for (let i = 0; i < this.grid.length; i++) if (this.grid[i] === b) this.grid[i] = null; this.mapv++; if (!b.city) b.S.blocks = b.S.blocks.filter(x => x !== b);
      if (a && a.S) a.S.stats.broke = (a.S.stats.broke || 0) + 1; if (b.k === 'oil') this.booms.push({ at: this.clock + .14, b }); this.ev('break', { b, a });
    },
    stepBooms() {
      const now = this.booms.filter(q => q.at <= this.clock); if (!now.length) return; this.booms = this.booms.filter(q => q.at > this.clock);
      for (const { b } of now) {
        this.ev('boom', { b, x: b.x, z: b.z }); const v0 = BUILD.unit + BUILD.unitUp * this.round, p = { x: b.x, z: b.z };
        for (const S of this.sides) for (const u of S.live.slice()) { const d = this.dist(u, p); if (d <= BUILD.blast && S.live.includes(u)) this.wound(S.foe, null, u, v0 * (1 - .4 * d / BUILD.blast)) }
        for (const o of new Set(this.grid.filter(Boolean))) if (o !== b && this.bd(p, o) <= BUILD.blast - .5) this.hitBlock(o, BUILD.block, null);
      }
    },
    // รางไฟฟ้าหรือท่อไอน้ำ: พัก เตือน แล้วทำงาน
    stepPulse(d) {
      const t = (this.clock + 1.2) % PULSE.every, s = t < PULSE.warn ? 0 : t < PULSE.on ? 1 : 2; if (s !== this.pulse) { this.pulse = s; this.zapT = 0; this.ev('pulse', { s }) } if (s < 2) return;
      this.zapT -= d; if (this.zapT > 0) return; this.zapT = PULSE.tick; for (const S of this.sides) for (const u of S.live.slice()) if (S.live.includes(u) && this.at(u.x, u.z) === 'E') { this.ev('zap', { u }); this.wound(S.foe, null, u, this.max(u) * .07 + 500) }
    },
    // กระสอบทรายข้างตัวช่วยกันกระสุน
    cover(u) { const i = this.gi(u.x, u.z), x = i % LEN, z = Math.floor(i / LEN); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Z = z + b; if (X < 0 || X >= LEN || Z < 0 || Z >= LANES) continue; const o = this.grid[Z * LEN + X]; if (o && o.k === 'bag' && o.S === u.S) return true } return false },
    // ถังน้ำมันที่ยิงแล้วคุ้ม: โดนศัตรูหลายตัวและไม่โดนพวกเรา
    drum(u) {
      const r = this.reach(u); let best = null, bs = 1.5; for (const b of new Set(this.grid)) { if (!b || b.k !== 'oil' || this.dist(u, b) > r + .4 || !this.sight(u, b)) continue; const e = u.S.foe.live.filter(w => this.dist(w, b) <= BUILD.blast - .3).length, f = u.S.live.filter(w => this.dist(w, b) <= BUILD.blast).length, v = e - f * 1.5; if (v > bs) { bs = v; best = b } } return best;
    },

    // ---------- บอตวางของ: เลือกแผนเดียวแล้วทำต่อทุกรอบ
    aiBuild(S) {
      const T = k => KIND[k].cost, ok = (k, c, l) => !this.buildWhy(S, k, c, l), put = (k, c, l) => ok(k, c, l) && !this.build(S, k, c, l), R = Math.random; if (!S.plan) S.plan = ['wall', 'trap', 'nest'][Math.floor(R() * 3)];
      for (const b of this.built(S).sort((a, b) => T(b.k) - T(a.k))) if (b.hp < b.max * .5 && T(b.k) > 1 && S.bp > 1) this.fix(S, b);
      const U = S.rears.map(u => { const i = S.field.indexOf(u); return { u, c: i % COLS, l: Math.floor(i / COLS) } }), back = U.filter(q => q.u.role === 'R' || q.u.role === 'S'), front = U.filter(q => q.u.role === 'T' || q.u.role === 'F'), L = (front.length ? front : U).map(q => q.l), mid = L.length ? L.reduce((a, b) => a + b, 0) / L.length : 4.5, W = [];
      const col = Math.min(8, Math.max(5, ...front.map(q => q.c + 1), 5));
      // แนวกำแพงเว้นช่องตรงแทงก์ให้ศัตรูไหลเข้าปากทาง
      const line = k => { for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) W.push([k, col, Math.round(mid) + d]) }, nest = () => { for (const q of back) { W.push(['bag', q.c + 1, q.l]); W.push(['bag', q.c + 1, q.l + 1]) } }, trap = () => { for (const d of [0, 2, -2, 4]) W.push(['oil', Math.min(9, col + 2), Math.round(mid) + d]) };
      if (S.plan === 'wall') { line('wall'); nest(); trap() } else if (S.plan === 'trap') { trap(); line('tyre'); nest() } else { nest(); line('crate'); trap() }
      let n = 0; for (const [k, c, l] of W) { if (S.bp < 1 || n > 5) break; if (put(k, c, l)) n++ }
    },
    // น้ำหนักของแนวรับ ใช้ตัดสินว่าฝั่งไหนตั้งรับ ฝั่งไหนบุก
    guardLine(S) { let v = 0; for (const b of this.built(S)) v += b.hp / 6000; for (const u of S.live) if (u.hi) v += 3; return v + S.live.filter(u => u.role === 'R').length * .6 },
  };
})();
