// แมปของแต่ละสเตจ พื้นที่ย้ายได้ทุกชิ้น การดันของหลบ และการคาดเส้นทางเดินก่อนสู้ ผสมเข้า Engine ผ่าน FV.Field ไม่มีเรื่องภาพ
(function () {
  const FV = window.FV, KIND = FV.KIND, { COLS, LANES, LEN, ZC } = FV.GEO;
  // พื้นพิเศษเป็นชิ้นเหมือนของอื่น: แท่นสูง น้ำหรือโคลน และราง ขนาดของแต่ละชิ้นเก็บที่ b.s
  Object.assign(KIND, { high: { th: 'แท่นสูง', land: 'H', hp: 100, w: 1, h: 1, city: true, tip: FV.TERR.H.tip }, pool: { th: 'น้ำขังและโคลน', land: 'W', hp: 100, w: 1, h: 1, city: true, tip: FV.TERR.W.tip }, rail: { th: 'รางไฟฟ้าและท่อไอน้ำ', land: 'E', hp: 100, w: 1, h: 1, city: true, tip: FV.TERR.E.tip } });

  // ---------- ผังครึ่งสนาม [ชนิด, คอลัมน์, แถว, กว้าง, สูง] คอลัมน์ 0 ติดป้อม
  const MAPS = FV.MAPS = {
    twin: { th: 'ตรอกคู่', tip: 'เข้าได้สองตรอก ปิดตรอกหนึ่งแล้วศัตรูจะกองกันอีกตรอก', L: [['house', 5, 0], ['house', 5, 4], ['house', 5, 8], ['high', 3, 4, 1, 2], ['high', 2, 0, 2, 1], ['rail', 7, 2, 1, 2], ['pool', 7, 6, 2, 2], ['car', 2, 8], ['oil', 4, 3], ['oil', 8, 5]] },
    gate: { th: 'ประตูเดียว', tip: 'ทางเข้ามีช่องเดียวตรงกลาง วางแครี่บนแท่นสองข้างแล้วรุมยิง', L: [['house', 6, 0], ['house', 6, 2], ['house', 6, 6], ['house', 6, 8], ['high', 3, 2, 2, 1], ['high', 3, 7, 2, 1], ['pool', 8, 4, 2, 2], ['rail', 4, 4, 1, 2], ['car', 1, 0], ['oil', 8, 1], ['oil', 8, 8]] },
    zigzag: { th: 'ทางคดเคี้ยว', tip: 'ศัตรูต้องอ้อมริมแล้วเลี้ยวเข้ากลาง ยืดทางให้ยาวขึ้นได้อีก', L: [['house', 7, 2], ['house', 7, 4], ['car', 7, 6], ['house', 4, 0], ['house', 4, 7], ['high', 2, 2, 1, 2], ['high', 2, 6, 1, 2], ['rail', 5, 3, 1, 3], ['pool', 8, 0, 2, 2], ['pool', 8, 8, 2, 2], ['oil', 6, 1], ['oil', 6, 8]] },
    plaza: { th: 'ลานกว้าง', tip: 'กลางลานโล่ง ศัตรูมาได้ทุกทาง ย้ายอาคารมาบีบทางก่อน', L: [['house', 7, 0], ['house', 7, 8], ['pool', 5, 4, 2, 2], ['high', 3, 2, 1, 2], ['high', 3, 6, 1, 2], ['rail', 8, 3, 1, 4], ['car', 4, 0], ['car', 4, 9], ['oil', 6, 2], ['oil', 6, 7]] },
    yard: { th: 'ลานราง', tip: 'รางเต็มสนาม ลากรางไปขวางทางที่ศัตรูต้องเดิน', L: [['rail', 8, 0, 1, 4], ['rail', 6, 6, 1, 4], ['rail', 4, 1, 1, 3], ['house', 6, 2], ['house', 8, 8], ['high', 2, 3, 1, 2], ['high', 2, 6, 2, 1], ['pool', 8, 5, 2, 1], ['car', 4, 5], ['oil', 5, 8], ['oil', 7, 5]] },
    market: { th: 'ตรอกตลาด', tip: 'อาคารสี่หลังแบ่งทางเป็นตาราง ขยับหลังเดียวทางก็เปลี่ยน', L: [['house', 4, 1], ['house', 7, 1], ['house', 4, 7], ['house', 7, 7], ['pool', 6, 4, 2, 2], ['high', 2, 4, 1, 2], ['high', 2, 1, 1, 2], ['rail', 6, 1, 1, 2], ['rail', 6, 7, 1, 2], ['car', 0, 9], ['oil', 9, 3], ['oil', 9, 6]] },
    marsh: { th: 'ที่ลุ่ม', tip: 'ทางแห้งมีสองแนว ย้ายน้ำไปไว้ในระยะยิงของเรา', L: [['pool', 4, 0, 3, 3], ['pool', 4, 4, 3, 2], ['pool', 4, 7, 3, 3], ['high', 2, 2, 1, 2], ['high', 2, 6, 1, 2], ['house', 8, 4], ['house', 8, 0], ['car', 7, 9], ['rail', 7, 3, 1, 1], ['rail', 7, 6, 1, 1], ['oil', 9, 3], ['oil', 9, 7]] },
    ridge: { th: 'แนวเนิน', tip: 'แท่นสูงเรียงเป็นกำแพง ยิงได้ทั้งแนว แต่แทงก์ขึ้นไม่ได้', L: [['high', 4, 0, 1, 2], ['high', 4, 4, 1, 2], ['high', 4, 8, 1, 2], ['house', 7, 2], ['house', 7, 6], ['pool', 5, 2, 2, 2], ['pool', 5, 6, 2, 2], ['rail', 9, 4, 1, 2], ['car', 1, 1], ['oil', 6, 0], ['oil', 6, 9]] },
  };
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const deal = (L, seed, n) => { const R = seeded(((seed | 0) ^ Math.imul(n + 1, 0x9E3779B1)) | 0), a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  // แมปของสเตจ: เมล็ดเดียวกันได้ผลเดียวกันทุกเครื่อง ไม่ซ้ำจนกว่าจะครบทุกแบบ
  FV.mapOf = (seed, s) => { const n = Object.keys(MAPS).length, k = deal(Object.keys(MAPS), seed, 31 + Math.floor((s - 1) / n))[(s - 1) % n], flip = seeded(seed + s * 7919 | 0)() < .5; return { k, th: MAPS[k].th, tip: MAPS[k].tip, L: MAPS[k].L.map(([a, c, l, w, h]) => { const H = h || KIND[a].h; return [a, c, flip ? LANES - l - H : l, w, h] }) } };
  FV.placeOf = (seed, s) => { const L = Object.keys(FV.LAYOUT); return deal(L, seed, 61)[(s - 1) % L.length] };
  // ผังแบบตัวอักษรของเนื้อเรื่องและบทเรียน แปลงเป็นชิ้น
  const parse = rows => { const r = [], used = new Set(); rows.forEach((s, l) => [...s].forEach((k, c) => {
    const n = { B: 'house', C: 'car', o: 'oil' }[k]; if (n) { r.push([n, c, l]); return } const t = { H: 'high', W: 'pool', E: 'rail' }[k]; if (!t || used.has(l * 10 + c)) return; const at = (a, b) => rows[b] && rows[b][a] === k && !used.has(b * 10 + a);
    let w = 1, h = 1; while (at(c + w, l)) w++; while (Array.from({ length: w }, (_, i) => at(c + i, l + h)).every(Boolean)) h++; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add((l + j) * 10 + c + i); r.push([t, c, l, w, h]) })); return r };

  const isLand = b => !!KIND[b.k].land, over = (a, b) => a.c < b.c + b.w && b.c < a.c + a.w && a.l < b.l + b.h && b.l < a.l + a.h;
  // ของแข็งวางทับน้ำได้ นอกนั้นซ้อนกันไม่ได้
  const clash = (a, b) => over(a, b) && !(a.k === 'pool' && !isLand(b) || b.k === 'pool' && !isLand(a));

  Object.assign(FV.Field, {
    stageNo(r = this.round) { return FV.stageOf(Math.max(1, r)).s },
    mapInfo(r) { const s = this.stageNo(r); return this.o.plain || !this.o.party && s === 1 ? null : FV.mapOf(this.o.seed || 0, s) },
    mapId() { const m = this.mapInfo(); return this.map + ':' + (m ? this.stageNo() + m.k : 0) },
    pieces() { const m = this.mapInfo(); return m ? m.L : parse(FV.LAYOUT[this.map] || FV.LAYOUT.station) },
    landAt(S, c, l) { return S.blocks.find(b => isLand(b) && c >= b.c && c < b.c + b.w && l >= b.l && l < b.l + b.h) || null },
    terrOf(S, c, l) { const b = this.landAt(S, c, l); return b ? KIND[b.k].land : '' },
    // เข้าสเตจใหม่: ผังใหม่ทั้งหมด ของที่วางไว้คืนเป็นแต้ม ยูนิตที่ยืนทับของขยับไปช่องใกล้สุด
    newMap(S) {
      S.ms = this.stageNo(); S.way = null; let p = 0; for (const b of this.built(S)) p += Math.floor(KIND[b.k].cost * b.hp / b.max); S.blocks = this.city(); S.bp = Math.min(FV.BUILD.cap + 5, S.bp + p);
      S.field.slice().forEach((u, i) => { if (u && this.slotWhy(S, u, i)) { S.field[i] = null; const j = this.nearSlot(S, u, i); if (j !== null) S.field[j] = u; else { const f = S.bench.indexOf(null); if (f >= 0) S.bench[f] = u; else S.field[i] = u } } });
    },
    nearSlot(S, u, i, F = S.field) { const c = i % COLS, l = Math.floor(i / COLS); let b = null, bd = 1e9; for (let j = 0; j < COLS * LANES; j++) { if (F[j] || this.slotWhy(S, u, j)) continue; const d = Math.abs(j % COLS - c) + Math.abs(Math.floor(j / COLS) - l) * 1.05; if (d < bd) { bd = d; b = j } } return b },

    // ---------- ย้ายของ: ชิ้นที่ขวางอยู่ถูกดันไปที่ว่างใกล้สุด ยูนิตบนแท่นไปกับแท่น คืนข้อความถ้าทำไม่ได้
    plan(S, b, c, l) {
      if (this.phase !== 'prep') return 'ย้ายของได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว ย้ายไม่ได้'; if (c < 0 || c + b.w > COLS || l < 0 || l + b.h > LANES) return 'อยู่นอกสนามฝั่งเรา';
      const me = { k: b.k, c, l, w: b.w, h: b.h }, L = [[b, c, l]], all = S.blocks.filter(o => o !== b && o.hp > 0), out = all.filter(o => clash(me, o)), set = all.filter(o => !out.includes(o)).concat(me), ok = q => !set.some(o => clash(q, o));
      if (out.length === 1 && out[0].w === b.w && out[0].h === b.h && out[0].c === c && out[0].l === l) { const o = out[0], q = { k: o.k, c: b.c, l: b.l, w: o.w, h: o.h }; if (ok(q)) { L.push([o, b.c, b.l]); out.length = 0 } }
      for (const o of out.sort((p, q) => q.w * q.h - p.w * p.h)) { let f = null, fd = 1e9; for (let y = 0; y <= LANES - o.h; y++) for (let x = 0; x <= COLS - o.w; x++) { const d = Math.abs(x - o.c) + Math.abs(y - o.l) * 1.05; if (d < fd && ok({ k: o.k, c: x, l: y, w: o.w, h: o.h })) { fd = d; f = { k: o.k, c: x, l: y, w: o.w, h: o.h } } } if (!f) return 'ไม่มีที่ว่างให้ขยับหลบ'; set.push(f); L.push([o, f.c, f.l]) }
      return { L };
    },
    moveWhy(S, b, c, l) { const p = this.plan(S, b, c, l); return typeof p === 'string' ? p : null },
    // ใช้แผนจริง คืนฟังก์ชันย้อนกลับไว้ใช้ตอนลองดูผลก่อนปล่อย
    shiftAll(S, L) {
      const was = L.map(([o]) => [o, o.c, o.l]), F = S.field.slice(), ride = new Map(); for (const [o, c, l] of L) if (o.k === 'high') S.field.forEach((u, i) => { const x = i % COLS, y = Math.floor(i / COLS); if (u && x >= o.c && x < o.c + o.w && y >= o.l && y < o.l + o.h) ride.set(u, (y - o.l + l) * COLS + x - o.c + c) }); for (const [o, c, l] of L) { o.c = c; o.l = l } this.settle(S, ride); return () => { for (const [o, c, l] of was) { o.c = c; o.l = l } S.field = F };
    },
    settle(S, ride = new Map()) { const F = Array(COLS * LANES).fill(null), late = []; S.field.forEach((u, i) => { if (!u) return; const j = ride.has(u) ? ride.get(u) : i; if (ride.has(u) && !F[j] && !this.slotWhy(S, u, j)) F[j] = u; else late.push([u, j]) }); const l2 = []; for (const [u, j] of late) if (!F[j] && !this.slotWhy(S, u, j)) F[j] = u; else l2.push([u, j]); for (const [u, j] of l2) { const q = this.nearSlot(S, u, j, F); if (q !== null) F[q] = u } S.field = F },
    moveBlock(S, b, c, l) { const p = this.plan(S, b, c, l); if (typeof p === 'string') return p; this.shiftAll(S, p.L); this.ev('build', { S, b, L: p.L.map(q => q[0]), moved: true }); return null },
    // หันได้ 4 ทิศ ของที่ไม่เป็นสี่เหลี่ยมจัตุรัสหันข้างแล้วช่องที่กินสลับด้าน
    foot(b) { const q = KIND[b.k], [w, h] = b.s || [q.w, q.h]; return b.a[1] / 90 % 2 ? [h, w] : [w, h] },
    turnBlock(S, b, deg) {
      if (this.phase !== 'prep') return 'หมุนของได้เฉพาะก่อนเริ่มสู้'; if (b.hp <= 0) return 'พังไปแล้ว หมุนไม่ได้'; deg = ((Math.round(deg / 90) * 90 + 180) % 360 + 360) % 360 - 180; if (deg === -180) deg = 180; if (b.a[1] === deg) return null; const o = { a: b.a, w: b.w, h: b.h }; b.a = [0, deg, 0]; const [w, h] = this.foot(b); let L = null;
      if (w !== o.w || h !== o.h) { b.w = w; b.h = h; const cx = b.c + o.w / 2, cz = b.l + o.h / 2; let bs = 1e9; for (let l = Math.max(0, b.l - h); l <= Math.min(LANES - h, b.l + o.h); l++) for (let c = Math.max(0, b.c - w); c <= Math.min(COLS - w, b.c + o.w); c++) { const v = Math.abs(c + w / 2 - cx) + Math.abs(l + h / 2 - cz); if (v >= bs) continue; const p = this.plan(S, b, c, l); if (typeof p === 'string') continue; const s = v + (p.L.length - 1) * 1.6; if (s < bs) { bs = s; L = p.L } } if (!L) { Object.assign(b, o); return 'ที่รอบข้างแคบไป หมุนไม่ได้' } this.shiftAll(S, L) }
      this.ev('build', { S, b, L: L ? L.map(q => q[0]) : [b], moved: true }); return null;
    },

    // ---------- คาดเส้นทางก่อนสู้ ใช้ตัวหาทางเดียวกับตอนสู้จริง
    // ตัวเดินสมมติ v เดินผ่านจุดใน stops ตามลำดับ guns = ตัวยิงของอีกฝั่ง
    trace(v, stops, dps, guns) {
      const sp = this.rl(v).sp * this.SPD, P = [{ x: v.x, z: v.z }], L = [], R = { P, L, t: 0, fire: 0, len: 0 }, hitB = new Set(); let on = ''; v.dps = dps;
      for (const q of stops) {
        let r = this.route(v, this.gi(q.x, q.z)).map(i => ({ x: i % LEN + .5, z: Math.floor(i / LEN) })); while (r.length) {
          let k = 0; while (k + 1 < r.length && this.clear(v, r[k + 1].x, r[k + 1].z)) k++; const e = r[k], dx = e.x - v.x, dz = e.z - v.z, D = Math.sqrt(dx * dx + dz * dz), n = Math.max(1, Math.ceil(D / .25));
          for (let j = 1; j <= n; j++) {
            const x = v.x + dx * j / n, z = v.z + dz * j / n, i = this.gi(x, z), t = this.terr[i], b = this.grid[i], tr = this.traps[i]; let dt = D / n / sp / (t === 'W' ? .55 : 1); const k2 = b && this.wallFor(v, i) === 2 ? 'brk' : tr && tr.S !== v.S ? tr.k === 'mine' ? 'mine' : 'wire' : t === 'W' ? 'mud' : t === 'E' ? 'zap' : '';
            if (k2 === 'brk' && !hitB.has(b)) { hitB.add(b); L.push({ k: 'brk', x: b.x, z: b.z, b }); dt += Math.max(.6, b.hp / (dps * 1.2)) } else if (k2 && k2 !== 'brk' && k2 !== on) L.push({ k: k2, x, z, b: tr }); if (k2 === 'wire') dt *= 2; on = k2; R.t += dt; if (guns.some(g => this.dist(g, { x, z }) <= g.r && this.sight(g, { x, z }))) R.fire += dt;
          }
          R.len += D; P.push({ x: e.x, z: e.z }); v.x = e.x; v.z = e.z; r = r.slice(k + 1);
        }
      } return R;
    },
    // far = ของฝั่งตรงข้ามเท่าที่รู้ คืนเส้นทางของศัตรูมาหาแวนการ์ดเรา และของเราไปหาป้อมเขา มุมมองคือเราอยู่ซ้าย
    forecast(S, far, boss) {
      const me = { blocks: S.blocks, dir: 1, perks: S.perks }, op = { blocks: far, dir: -1, perks: [] }; this.gridOf([me, op]); const pos = (f, i) => ({ x: i % COLS + .5, z: Math.floor(i / COLS) }), M = [], G = []; S.field.forEach((u, i) => { if (!u) return; const p = pos(S, i); if (u.role === 'T' || u.role === 'F') M.push({ ...p, u }); else if (u.role === 'R') { const hi = this.at(p.x, p.z) === 'H'; G.push({ ...p, hi, r: FV.ROLE.R.rg + .2 + (hi ? 1.2 : 0) + (this.has(S, 'sniper') ? .8 : 0) }) } });
      for (const b of S.blocks) if (b.k === 'turret' && b.hp > 0) G.push({ x: b.x, z: b.z, r: FV.GEAR.gun, hi: false });
      const dps = M.length ? M.reduce((a, q) => a + this.dps(q.u), 0) / M.length : 3600 + 260 * (this.round || 1), mid = M.length ? { x: M.reduce((a, q) => a + q.x, 0) / M.length, z: M.reduce((a, q) => a + q.z, 0) / M.length } : { x: 5.5, z: ZC }, st = this.free(mid.x, mid.z), e0 = this.free(LEN - (boss ? 4.5 : 5.5), ZC), g0 = this.free(.7, ZC), g1 = this.free(LEN - .7, ZC), w = S.way && this.free(S.way.x, S.way.z);
      return { foe: this.trace({ S: op, x: e0.x, z: e0.z, role: 'F', hi: false }, [g0], dps, G), own: this.trace({ S: me, x: st.x, z: st.z, role: 'F', hi: false }, w ? [w, g1] : [g1], dps, []), way: w };
    },
    // บอตขยับของฝั่งตัวเองให้ศัตรูเดินนานขึ้นและอยู่ในระยะยิงนานขึ้น
    aiShape(S, n = 7) {
      S.way = null; if (this.o.plain || S.boss) return; const far = this.city(), val = () => { const f = this.forecast(S, far).foe; return f.t + f.fire * 1.3 }; let best = val();
      for (let i = 0; i < n; i++) { const L = S.blocks.filter(b => b.hp > 0), b = L[Math.floor(Math.random() * L.length)]; if (!b) return; const c = Math.floor(Math.random() * (COLS - b.w + 1)), l = Math.floor(Math.random() * (LANES - b.h + 1)), p = c < 2 && b.k !== 'high' ? '' : this.plan(S, b, c, l); if (!p || typeof p === 'string' || p.L.length > 1) continue; const F = S.field.slice(), undo = this.shiftAll(S, p.L); if (S.field.some((u, j) => u !== F[j]) || (b.k === 'high' && c > 6)) { undo(); continue } const v = val(); if (v > best + .4) best = v; else undo() }
      // มีตัวหน้าอย่างน้อย 2 ตัวจึงบุกอ้อมข้าง เลือกข้างที่เดินถึงเร็วกว่า
      if (S.rears.filter(u => u.role === 'T' || u.role === 'F').length > 1 && Math.random() < .3) { const T = [1, 8].map(z => { S.way = { x: 10, z }; return [this.forecast(S, far).own.t, z] }).sort((a, b) => a[0] - b[0])[0]; S.way = { x: 10, z: T[1] } }
    },
    // จุดผ่านของธงในพิกัดสนามจริง
    wayAt(S) { return { x: S.dir > 0 ? S.way.x : LEN - S.way.x, z: S.way.z } },
    // เดินตามธงจนถึง หรือจนเจอศัตรู แล้วสู้ตามปกติ
    viaDone(u, t) { const S = u.S, w = this.wayAt(S); return this.dist(u, w) < 1.4 || this.prog(u) > S.way.x + 1.4 || this.clock > 18 || u.hitAt && u.hitAt > this.clock - .4 || t && this.dist(u, t) < this.reach(u) + 1.5 },
    viaPt(u) { const w = this.wayAt(u.S), k = u.n % 5 - 2; return this.free(w.x - u.S.dir * (this.rl(u).rg ? .9 : 0), Math.max(0, Math.min(LANES - 1, w.z + k * .45))) },
  });
})();
