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
  const BUILD = FV.BUILD = { start: 8, per: 5, cap: 15, max: 16, fix: 1, blast: 2.3, unit: 5200, unitUp: 420, block: 15000 };
  const PULSE = FV.PULSE = { every: 6.4, warn: 3.8, on: 5, tick: .4 };
  let bid = 1;
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

  FV.Field = {
    // ---------- ข้อมูลช่อง
    // ของทั้งหมดที่ติดมากับแมปของครึ่งสนามนี้ รวมพื้นพิเศษ พังแล้วพังเลยจนจบสเตจ
    city() { return this.pieces().map(([k, c, l, w, h]) => this.newBlock(k, c, l, true, 1, w ? [w, h] : null)) },
    newBlock(k, c, l, city, up, s) { const q = KIND[k], [w, h] = s || [q.w, q.h], hp = Math.round(q.hp * (city ? 1 : 1 + .06 * Math.max(0, (this.round || 1) - 1)) * (up || 1) / 100) * 100; return { id: bid++, k, c, l, w, h, s, hp, max: hp, city: !!city, r: this.round || 0, a: [0, 0, 0] } },
    blockAt(S, c, l) { return S.blocks.find(b => b.hp > 0 && !KIND[b.k].land && c >= b.c && c < b.c + b.w && l >= b.l && l < b.l + b.h) || null },
    built(S) { return S.blocks.filter(b => !b.city) },
    // วางยูนิตบนช่องนี้ได้ไหม คืนเหตุผลถ้าไม่ได้
    slotWhy(S, u, i) { const c = i % COLS, l = Math.floor(i / COLS); if (this.blockAt(S, c, l)) return 'ช่องนี้มีสิ่งกีดขวาง'; if (this.terrOf(S, c, l) === 'H' && u.role !== 'R' && u.role !== 'S') return 'ที่สูงวางได้เฉพาะแครี่กับซัพพอร์ต'; return null },

    // ---------- วางของในช่วงเตรียมทีม
    buildWhy(S, k, c, l, self) {
      if (this.phase !== 'prep') return 'วางของได้เฉพาะก่อนเริ่มสู้'; if (c < 0 || c >= COLS || l < 0 || l >= LANES) return 'อยู่นอกสนามฝั่งเรา'; if (!self && !S.offer.includes(k)) return 'ชิ้นนี้ใช้ไปแล้ว รอบหน้ามีของชุดใหม่'; if (!self && S.bp < KIND[k].cost) return 'แต้มก่อสร้างไม่พอ'; if (!self && this.built(S).length >= BUILD.max) return `วางได้ไม่เกิน ${BUILD.max} ชิ้น`;
      const q = KIND[k]; for (let j = l; j < l + q.h; j++) for (let i = c; i < c + q.w; i++) { if (i >= COLS || j >= LANES) return 'ของชิ้นนี้ยาว 2 ช่อง ที่ไม่พอ'; const o = this.blockAt(S, i, j); if (o && o !== self) return 'ช่องนี้มีสิ่งกีดขวางแล้ว'; const t = this.terrOf(S, i, j); if (t === 'H') return 'วางของบนที่สูงไม่ได้'; if (t === 'E') return 'วางบนรางไฟฟ้าหรือท่อไอน้ำไม่ได้'; if (S.field[j * COLS + i]) return 'มียูนิตยืนอยู่' } return null;
    },
    build(S, k, c, l) { const e = this.buildWhy(S, k, c, l); if (e) return e; S.bp -= KIND[k].cost; S.offer[S.offer.indexOf(k)] = null; const b = this.newBlock(k, c, l, false, this.has(S, 'builder') ? 1.4 : 1); S.blocks.push(b); this.ev('build', { S, b }); return null },
    scrap(S, b) { if (b.city || this.phase !== 'prep') return 0; const p = Math.floor(KIND[b.k].cost * b.hp / b.max); S.blocks = S.blocks.filter(x => x !== b); S.bp = Math.min(BUILD.cap, S.bp + p); this.ev('scrap', { S, b, p }); return p },
    fix(S, b) { if (this.phase !== 'prep') return 'ซ่อมได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว ซ่อมไม่ได้'; if (b.hp >= b.max) return 'ยังไม่เสียหาย'; if (S.bp < BUILD.fix) return 'แต้มก่อสร้างไม่พอ'; S.bp -= BUILD.fix; b.hp = b.city ? Math.min(b.max, b.hp + Math.round(b.max / 2)) : b.max; this.ev('fix', { S, b }); return null },

    // ---------- ตารางตอนสู้ 20 × 10
    makeGrid() {
      this.grid = Array(LEN * LANES).fill(null); this.terr = Array(LEN * LANES).fill(''); this.traps = Array(LEN * LANES).fill(null); this.gear = []; this.bq = []; this.mapv = 1; this.booms = []; this.pulse = 0; this.zapT = 0;
      this.gridOf(this.sides, true);
    },
    // ทาพื้น สิ่งกีดขวาง และกับดักลงตาราง ใช้ทั้งตอนสู้จริงและตอนคาดเส้นทาง
    gridOf(sides, live) {
      const n = LEN * LANES; this.grid = Array(n).fill(null); this.terr = Array(n).fill(''); this.traps = Array(n).fill(null);
      for (const S of sides) for (const b of S.blocks) { if (live) { b.S = S; b.t = b.z = 0 } else b.S = S; const x0 = S.dir > 0 ? b.c : LEN - b.c - b.w; b.x0 = x0; b.z0 = b.l - .5; b.x = x0 + b.w / 2; b.z = b.z0 + b.h / 2; if (b.hp <= 0) continue; const q = KIND[b.k], G = q.land ? this.terr : q.walk ? this.traps : this.grid; if (live && q.act) this.gear.push(b); for (let i = 0; i < b.w; i++) for (let j = 0; j < b.h; j++) G[(b.l + j) * LEN + x0 + i] = q.land || b }
    },
    gi(x, z) { return Math.max(0, Math.min(LANES - 1, Math.round(z))) * LEN + Math.max(0, Math.min(LEN - 1, Math.floor(x))) },
    at(x, z) { return this.terr[this.gi(x, z)] },
    // ระยะจากจุดถึงขอบสิ่งกีดขวาง
    bd(p, b) { const dx = Math.max(b.x0 - p.x, 0, p.x - b.x0 - b.w), dz = Math.max(b.z0 - p.z, 0, p.z - b.z0 - b.h); return Math.sqrt(dx * dx + dz * dz) },
    // อาคารหรือรถฝั่งตัวเอง ไม่ตี ให้เดินอ้อม
    ours(u, i) { const b = this.grid[i]; return b && b.city && b.S === u.S ? b : null },
    // 0 เดินได้  1 ข้ามได้ (ของที่ฝั่งตัวเองวาง)  2 ของฝั่งตรงข้าม ต้องพังก่อน  3 ผ่านไม่ได้
    wallFor(u, i) { if (this.terr[i] === 'H') return u.hi && this.gi(u.x, u.z) === i ? 0 : 3; const b = this.grid[i]; return !b ? 0 : b.S !== u.S ? 2 : !b.city || u.sq === b || this.grid[this.gi(u.x, u.z)] === b ? 1 : 3 },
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
      const n = LEN * LANES, D = new Float64Array(n).fill(1e9), P = new Int16Array(n).fill(-1), done = new Uint8Array(n), src = this.gi(u.x, u.z), heap = [[0, src]], dps = u.dps || this.dps(u), sp = this.rl(u).sp * this.SPD, hot = this.pulse > 0;
      const push = q => { let i = heap.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }, pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c } } return t };
      D[src] = 0; while (heap.length) {
        const [d, i] = pop(); if (done[i]) continue; done[i] = 1; if (i === goal) break; const x = i % LEN, z = (i - x) / LEN;
        for (const [a, b, w] of N8) {
          const nx = x + a, nz = z + b; if (nx < 0 || nx >= LEN || nz < 0 || nz >= LANES) continue; const j = nz * LEN + nx; if (done[j]) continue; const f = this.wallFor(u, j), own = this.ours(u, j); if (f === 3 && !own && j !== goal) continue;
          if (a && b && (this.wallFor(u, z * LEN + nx) > 1 || this.wallFor(u, nz * LEN + x) > 1)) continue;
          let c = w; const t = this.terr[j]; if (t === 'W') c *= 1.8; if (t === 'E') c += hot ? 7 : 2.5; if (own) c += 60; else if (f === 1) c += 2; if (this.traps[j] && this.traps[j].k === 'wire' && this.traps[j].S !== u.S && this.traps[j].hp > 0) c += 1.6; if (f === 2) c += 1 + this.grid[j].hp / dps * sp * .55;
          if (d + c < D[j]) { D[j] = d + c; P[j] = i; push([D[j], j]) }
        }
      }
      if (P[goal] < 0) return []; const r = []; for (let i = goal; i !== src && i >= 0; i = P[i]) r.push(i); return r.reverse();
    },
    // เดินไปยังจุดหมายแบบอ้อมสิ่งกีดขวาง คืนของฝั่งตรงข้ามที่ต้องพังถ้าทางตัน
    // ถ้าอาคารฝั่งเราปิดล้อมจนไม่มีทางอื่นเลย ให้ปีนข้าม (u.sq) แทนการพังของตัวเอง
    go(u, x, z, m) {
      m *= this.slow(u); if (this.ours(u, this.gi(x, z))) { const q = this.free(x, z); x = q.x; z = q.z } if (this.clear(u, x, z)) { u.path = null; u.sq = null; this.stepTo(u, x, z, m); return null }
      const k = this.gi(x, z); if (!u.path || u.pk !== k || u.pv !== this.mapv || u.pt < this.clock) { u.path = this.route(u, k); u.pk = k; u.pv = this.mapv; u.pt = this.clock + 1.1 + (u.n % 5) * .1 }
      const p = u.path, X = i => i % LEN + .5, Z = i => Math.floor(i / LEN); while (p.length && Math.abs(X(p[0]) - u.x) + Math.abs(Z(p[0]) - u.z) < .4) p.shift(); while (p.length > 1 && this.clear(u, X(p[1]), Z(p[1]))) p.shift();
      u.sq = p.length ? this.ours(u, p[0]) : null; if (!p.length) { this.stepTo(u, x, z, m); return null } if (this.pulse && this.terr[p[0]] === 'E' && this.at(u.x, u.z) !== 'E' && !(u.role === 'T' && this.hp(u) > this.max(u) * .6)) return null; const b = this.grid[p[0]]; if (b && this.wallFor(u, p[0]) === 2) return b; this.stepTo(u, X(p[0]), Z(p[0]), m); return null;
    },
    stepTo(u, x, z, m) { const dx = x - u.x, dz = z - u.z, D = Math.sqrt(dx * dx + dz * dz); if (D <= m) { this.mv(u, x, z); return true } this.mv(u, u.x + dx / D * m, u.z + dz / D * m); return false },
    // จุดว่างใกล้จุดที่ขอ
    free(x, z) { const f = (a, b) => { const i = this.gi(a, b); return !this.grid[i] && this.terr[i] !== 'H' }; if (f(x, z)) return { x, z }; for (let r = 1; r < 5; r++) for (const [a, b] of N8) { const p = { x: Math.max(.4, Math.min(LEN - .4, x + a * r)), z: Math.max(0, Math.min(9, z + b * r)) }; if (f(p.x, p.z)) return p } return { x, z } },

    // ---------- ความเสียหายของสิ่งกีดขวาง
    hitBlock(b, v, a, far) { if (!b || b.hp <= 0 || a && a.S === b.S) return; if (far && b.k === 'tyre') v *= .5; v = Math.round(v / 100) * 100; if (v <= 0) return; b.hp = Math.max(0, b.hp - v); this.ev('chip', { b, v, a }); if (!b.hp) this.crumble(b, a) },
    crumble(b, a) {
      if (b.gone) return; b.gone = true; b.hp = 0; for (let i = 0; i < this.grid.length; i++) if (this.grid[i] === b) this.grid[i] = null; this.mapv++; if (!b.city) b.S.blocks = b.S.blocks.filter(x => x !== b);
      if (a && a.S) a.S.stats.broke = (a.S.stats.broke || 0) + 1; if (b.k === 'oil' || b.k === 'mine') this.booms.push({ at: this.clock + .14, b, by: a && a.S }); if (b.k === 'hydrant') this.flood(b); this.ev('break', { b, a });
    },
    stepBooms() {
      const now = this.booms.filter(q => q.at <= this.clock); if (!now.length) return; this.booms = this.booms.filter(q => q.at > this.clock);
      for (const { b, by } of now) {
        this.ev('boom', { b, x: b.x, z: b.z }); const mine = b.k === 'mine', blast = mine ? FV.GEAR.mine : BUILD.blast, v0 = (BUILD.unit + BUILD.unitUp * this.round) * (mine ? .85 : 1), p = { x: b.x, z: b.z };
        for (const S of this.sides) for (const u of S.live.slice()) { if (mine && S === b.S) continue; const d = Math.max(0, this.dist(u, p) - (u.rad || 0)); if (d <= blast && S.live.includes(u)) this.wound(S.foe, null, u, v0 * (1 - .4 * d / blast)) }
        for (const o of new Set(this.grid.filter(Boolean))) if (o !== b && o.S !== by && !(mine && o.S === b.S) && this.bd(p, o) <= blast - .5) this.hitBlock(o, BUILD.block, null);
      }
    },
    // รางไฟฟ้าหรือท่อไอน้ำ: พัก เตือน แล้วทำงาน
    stepPulse(d) {
      const t = (this.evt === 'surge' ? this.clock * 1.9 + 1.2 : this.clock + 1.2) % PULSE.every, s = t < PULSE.warn ? 0 : t < PULSE.on ? 1 : 2; if (s !== this.pulse) { this.pulse = s; this.zapT = 0; this.ev('pulse', { s }) } if (s < 2) return;
      this.zapT -= d; if (this.zapT > 0) return; this.zapT = PULSE.tick; for (const S of this.sides) for (const u of S.live.slice()) if (S.live.includes(u) && this.at(u.x, u.z) === 'E') { this.ev('zap', { u }); this.wound(S.foe, null, u, this.max(u) * (u.rad ? .008 : .07) + 500) }
    },
    // กระสอบทรายข้างตัวช่วยกันกระสุน
    cover(u) { const i = this.gi(u.x, u.z), x = i % LEN, z = Math.floor(i / LEN); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Z = z + b; if (X < 0 || X >= LEN || Z < 0 || Z >= LANES) continue; const o = this.grid[Z * LEN + X]; if (o && o.k === 'bag' && o.S === u.S) return true } return false },
    // ถังน้ำมันฝั่งตรงข้ามที่ยิงแล้วคุ้ม: โดนศัตรูหลายตัวและไม่โดนพวกเรา
    drum(u) {
      const r = this.reach(u); let best = null, bs = 1.5; for (const b of new Set(this.grid)) { if (!b || b.k !== 'oil' || b.S === u.S || this.dist(u, b) > r + .4 || !this.sight(u, b)) continue; const e = u.S.foe.live.filter(w => this.dist(w, b) <= BUILD.blast - .3).length, f = u.S.live.filter(w => this.dist(w, b) <= BUILD.blast).length, v = e - f * 1.5; if (v > bs) { bs = v; best = b } } return best;
    },

    // น้ำหนักของแนวรับ ใช้ตัดสินว่าฝั่งไหนตั้งรับ ฝั่งไหนบุก
    guardLine(S) { let v = 0; for (const b of this.built(S)) v += b.hp / 6000; for (const u of S.live) if (u.hi) v += 3; return v + S.live.filter(u => u.role === 'R').length * .6 },
  };
})();
