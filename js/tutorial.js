// โหมดสอนเล่น: แมตช์จริง 3 รอบกับ Mira เปิดปุ่มให้ใช้ทีละอย่างตามบทเรียน
// ครอบเมธอดของแมตช์ไว้ข้างนอก ตัวเกมหลักไม่ต้องรู้จักโหมดนี้
(function () {
  const FV = window.FV, D = FV.D, { poly, T } = D;
  FV.DUELS.tutorial = { tut: true, use: 'CI', en: 'MIRA', th: 'Mira', deck: 'TI', place: 'station', lose: 'mira', won: 'จบบทเรียนแล้ว พร้อมลงแข่งจริง', lost: 'แพ้ก็เรียนต่อได้ ลองอีกครั้งนะ', rule: { life: 4, plain: 1 } };

  const TALK = {
    1: [['mira', 'happy', 'ยินดีต้อนรับขึ้นขบวน! วันนี้ฉันสอนเอง เล่นจริงกันเลยสามรอบ'], ['mira', 'calm', 'ยูนิตของเราสู้กันเอง ถ้าล้มหมด แวนการ์ดจะออกมาสู้เอง ถ้าล้มอีก ป้อมก็โดนบุก'], ['hero', 'calm', 'ป้อมใครเลือดหมดก่อนก็แพ้สินะ'], ['mira', 'happy', 'ใช่เลย บทเรียนนี้ป้อมมีเลือดแค่ 4 มาดูกันก่อนว่าปุ่มไหนคืออะไร']],
    2: [['mira', 'calm', 'รอบนี้มาจัดทีมให้เข้ากัน แล้วดูว่าเก็บทองยังไงให้งอกเงย'], ['mira', 'happy', 'แท่นสูงให้ตัวยิงไกลขึ้นไปยืน จะยิงไกลและแรงขึ้น ส่วนถังแดงแตกแล้วระเบิด อย่ายืนใกล้ล่ะ'], ['mira', 'angry', 'รอบนี้ฉันเอาจริงแล้วนะ เตรียมทีมให้ใหญ่ขึ้นด้วยล่ะ']],
    3: [['hero', 'shocked', 'เมื่อกี้แรงมาก...'], ['mira', 'shy', 'ขอโทษที แต่ดูตรง CB สิ ป้อมเสียเลือดหนึ่งครั้ง เราได้ CB หนึ่งไว้จ่ายค่าสกิล'], ['mira', 'happy', 'รอบนี้ไรด์เป็น Rook แล้วใช้สกิลเรียกเพื่อนที่ล้มกลับมากัน']],
    more: [['mira', 'happy', 'ยังไม่จบ! ฉันซ่อมป้อมให้แล้ว ลองจัดทีมใหม่อีกรอบ']],
  };
  // ภาพสอนก่อนถึงขั้นนั้น เปิดครั้งเดียว ตอนเตรียมทีมเท่านั้น ไม่เด้งตอนสู้
  const BOOK = { '1:3': ['place', 'miss'], '2:0': ['roles', 'combo', 'gold'] };
  // [หัวข้อ, คำอธิบาย, กรอบที่ชี้ [กรอบ, ลูกศร] หรือฟังก์ชัน, ปุ่มที่เปิดให้ใช้, เสร็จเมื่อ, การ์ดที่ซื้อได้]
  const star = (S, id, n) => S.all().some(u => u !== S.vg && u.id === id && u.star >= n), own = S => S.all().length - 1, { SHOP, RIDE, BENCH, BUILD, READY: GO, XP, ROLL, COMBO } = FV.HUD;
  const STEPS = {
    1: [
      ['ซื้อ Pip ให้ครบ 3 ใบ', 'คลิกการ์ดในร้าน การ์ดชื่อเดียวกัน 3 ใบรวมเป็น 2 ดาวเอง', SHOP, ['buy'], S => star(S, 'CI-01', 2), ['CI-01']],
      ['ซื้ออีก 2 ใบที่เหลือ', 'แทงก์รับดาเมจ แครี่ยิงไกล ชี้ค้างที่การ์ดเพื่ออ่านสกิล', SHOP, ['buy'], S => own(S) >= 3],
      ['กด RIDE ขึ้นเกรด 1', 'ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด ไรด์ได้รอบละครั้ง', RIDE, ['ride'], S => S.rideUsed],
      ['ลากยูนิตจากที่นั่งสำรองลงสนามให้ครบ 3 ตัว', 'แทงก์ไว้หน้า แครี่กับซัพพอร์ตไว้หลัง ช่องที่เหมาะจะสว่างขึ้น', BENCH, ['place'], S => S.rears.length >= 3],
      ['กด BUILD แล้ววางของขวางทาง 1 ชิ้น', 'ศัตรูต้องเดินอ้อมหรือพังก่อน ถึงจะไปถึงแวนการ์ดเรา', BUILD, ['build', 'place'], S => S.blocks.some(b => !b.city)],
      ['ลากรถหรืออาคารบนสนามไปขวางเส้นแดง', 'เส้นแดงคือทางที่ศัตรูจะเดินมา ทุกชิ้นฝั่งเราย้ายได้ไม่จำกัด', M => M.tutBox(0), ['build', 'place'], (S, t) => t.M.moved > t.mv0],
      ['พร้อมแล้วกด READY', 'ยูนิตสู้เอง หลอดฟ้าคือมานา เต็มแล้วปล่อยสกิลเอง', GO, ['ready', 'place'], () => false],
    ],
    2: [
      ['กด BUY XP หนึ่งครั้ง', 'เลเวลคือจำนวนยูนิตที่วางได้ จ่าย 4 ทองเพื่อเลเวลเร็วขึ้น', XP, ['xp'], (S, t) => t.done.xp],
      ['กด REFRESH เปลี่ยนการ์ดในร้าน', 'จ่าย 2 ทองเพื่อสุ่มการ์ดชุดใหม่ทั้ง 5 ใบ', ROLL, ['roll'], (S, t) => t.done.roll],
      ['กด COMBO ดูตัวที่ควรตามหา', 'ตัวในชุดมีป้าย COMBO ตอนขึ้นร้าน ตัวสว่างคือมีแล้ว ตัวมืดคือยังขาด', COMBO, ['combo'], (S, t) => t.M.comboOn],
      ['ซื้อช่างหมุดอีก 2 ใบ และต้นเสียง 1 ใบ', 'ครบ 3 ใบแล้วตัวที่อยู่บนสนามจะอัปดาวให้ทันที', SHOP, ['buy'], S => star(S, 'CI-12', 2) && own(S) >= 4, ['CI-12', 'CI-15']],
      ['กด RIDE ขึ้นเกรด 2', 'แวนการ์ดเกรดสูงบุกป้อมแรงขึ้น', RIDE, ['ride'], S => S.rideUsed],
      ['วางตัวที่เหลือลงสนาม', 'บทบาทเดียวกันครบ 2 ตัวได้โบนัส ดูที่ไอคอนด้านซ้าย', BENCH, ['place'], S => S.rears.length >= 4],
      ['ลากธงไปทางที่อยากให้ทีมบุก', 'เส้นฟ้าคือทางบุกของเรา ทีมเดินผ่านธงก่อน แตะธงเพื่อยกเลิก', M => M.tutBox(1), ['flag', 'build', 'place'], S => !!S.way],
      ['กด READY', 'รอบนี้ Mira แรงกว่า ดูว่าป้อมกันยังไง', GO, ['ready', 'place'], () => false],
    ],
    3: [
      ['กด RIDE เป็น Rook เกรด 3', 'แวนการ์ดเกรด 3 เปิด Drive ได้ 2 ใบ และใช้สกิลประจำเด็คได้', RIDE, ['ride'], S => S.rideUsed],
      ['จัดทีมเองได้เลย แล้วกด READY', 'ทำได้ทุกอย่าง ขายโดยลากไปที่ร้าน หรือชี้ที่ตัวแล้วกด E', GO, ['all'], () => false],
    ],
  };
  // ทีมของ Mira ในแต่ละรอบ [การ์ด, ดาว, คอลัมน์, แถว] ถ้าช่องนั้นไม่ว่างจะขยับไปช่องใกล้สุด
  const FOE = { 1: [['TI-01', 1, 6, 4]], 2: [['TI-12', 3, 6, 3], ['TI-26', 3, 6, 5], ['TI-23', 3, 7, 6], ['TI-09', 3, 3, 4], ['TI-30', 2, 4, 2]], 3: [['TI-12', 2, 6, 3], ['TI-26', 2, 6, 5], ['TI-23', 1, 7, 6], ['TI-09', 1, 3, 4]] };

  FV.Tutor = class {
    constructor(M) {
      this.M = M; this.done = {}; this.i = 0; const E = this.E = M.E, [me, op] = E.sides; this.me = me; this.op = op; this.seen = {}; M.mode = 'intro'; M.next = () => { const s = this.step(), k = s ? s[3][0] : ''; if (k !== 'buy') return { k: k === 'all' ? 'ready' : k }; return { k, i: me.shop.findIndex(id => id && FV.CARDS[id].cost <= me.gold && (!s[5] || s[5].includes(id))) } };
      me.dmg.push({ id: 'CI-18', up: true }); op.dmg.push({ id: 'TI-18', up: false }, { id: 'TI-19', up: false }); op.deck = op.deck.filter(id => !FV.CARDS[id].trig); op.hand = [];
      const wrap = (o, k, f) => { const g = o[k].bind(o); o[k] = (...a) => f(g, ...a) }, no = 'ทำตามขั้นที่กรอบเหลืองบอกก่อนนะ', deny = () => { M.err(no); return false };
      wrap(E, 'startPrep', g => { g(); this.setup(E.round) });
      wrap(E, 'buy', (g, S, i) => { if (S !== me) return g(S, i); const s = this.step(), w = s && s[5]; return !this.can('buy') || (w && S.shop[i] && !w.includes(S.shop[i])) ? no : g(S, i) });
      wrap(E, 'ride', (g, S) => S !== me || this.can('ride') ? g(S) : deny()); wrap(E, 'sell', (g, S, u) => S !== me || this.can('sell') ? g(S, u) : deny());
      wrap(E, 'place', (g, S, u, w) => S !== me || this.can(w.vg ? 'ridewith' : 'place') ? g(S, u, w) : no);
      M.tutBox = k => { const O = M.pathO, pr = M.st.props; if (k) { const b = O && O.flag.box(); return b ? [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0] : [900, 300, 120, 140] } const L = me.blocks.filter(b => b.hp > 0 && (b.k === 'house' || b.k === 'car')).map(b => pr.of(b)).filter(Boolean).sort((a, b) => Math.abs(a.z) - Math.abs(b.z)), o = L[0]; if (!o) return [600, 300, 200, 200]; const p = M.st.project(FV.V(o.x - o.b.w * .7, 2, o.z - o.b.h * .7)), q = M.st.project(FV.V(o.x + o.b.w * .7, .1, o.z + o.b.h * .7)); return [p.x, p.y, q.x - p.x, q.y - p.y] };
      wrap(M, 'hitF', (g, ...a) => this.can('flag') ? g(...a) : false); wrap(M, 'keyR', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'grabB', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'openBuild', (g, on, ...a) => on && !this.can('build') ? deny() : g(on, ...a)); wrap(M, 'xp', g => { if (!this.can('xp')) return deny(); const n = me.gold; g(); if (me.gold < n) this.done.xp = 1 }); wrap(M, 'reroll', g => { if (!this.can('roll')) return deny(); const n = me.gold; g(); if (me.gold < n) { this.done.roll = 1; if (E.round === 2) this.stock(['CI-12', 'CI-15', 'CI-12', 'CI-08', 'CI-03']) } });
      wrap(M, 'ready', g => { if (M.mode === 'prep' && !M.hold && !this.can('ready')) return deny(); if (M.mode === 'prep' && !M.hold && me.rears.length < (E.round < 3 ? 3 : 1)) { M.err('วางยูนิตลงสนามก่อนนะ'); return } return g() });
      wrap(M, 'prep', g => { g(); this.free(); const r = E.round; this.open(r) });
      wrap(M, 'battle', (g, s) => { g(s); if (E.round >= 3) me.dmg[0].up = true });
      // รอบ 3 ให้มีเพื่อนล้มแน่ ๆ หนึ่งตัว จะได้ลองใช้ IGNITION
      wrap(E, 'wound', (g, S, a, t, v, ...z) => g(S, a, t, S === op && E.round >= 3 && !this.fell && !me.ignited ? v * 2.5 : v, ...z));
      M.coach = () => this.draw(); wrap(M, 'bcoach', g => { if (E.round === 1) g() });
      wrap(M, 'on', (g, t, d) => { g(t, d); this.on(t, d) });
      wrap(M, 'stage', async (g, n, x) => { if (n === 'windup') this.rig(x); if (n === 'windup' && !this.seen[x.S === me ? 'siege' : 'def']) { this.seen[x.S === me ? 'siege' : 'def'] = 1; const p = x.S === me ? ['แวนการ์ดเรากำลังบุกป้อม Mira', 'การ์ด Drive ที่เปิดจะเข้ามือเรา ถ้าเจอทริกเกอร์จะแรงขึ้นอีก'] : ['ยูนิตเราหมดสนามแล้ว', 'แวนการ์ดของ Mira กำลังบุกป้อมเรา เตรียมใช้การ์ดในมือกัน']; M.coachL.innerHTML = ''; M.tip(M.coachL, ...p) } return g(n, x) });
      wrap(M, 'guard', async (g, S, x) => { if (S !== me) return g(S, x); const p = g(S, x), o = D.layer(M.over, 'in-f'); this.box(o, 1268, 348, 'เลือกการ์ดให้โล่ถึง ' + x.need(), 'การ์ดที่ใช้จะหมดไป หรือกด NO GUARD ยอมเสียเลือด 1', 580); const r = await p; o.remove(); return r });
    }
    step() { return (STEPS[Math.min(3, this.E.round)] || [])[this.i] }
    can(k) { const s = this.step(); return !!s && (s[3].includes(k) || s[3].includes('all')) }
    // รอบสอนไม่จับเวลา
    free() { this.M.free = true }
    stock(a) { this.me.shop = a.slice(); this.M.redraw() }
    setup(r) {
      const { me, op, E } = this; this.i = 0; this.mv0 = this.M.moved || 0; this.thaw(); op.hand = []; op.field.fill(null); op.bench.fill(null); for (const [id, st, c, l] of FOE[Math.min(3, r)]) { const u = E.unit(op, id, st), at = [...op.field.keys()].filter(i => !op.field[i] && !E.slotWhy(op, u, i) && E.terrOf(op, i % 10, i / 10 | 0) !== 'E').sort((a, b) => Math.hypot(a % 10 - c, (a / 10 | 0) - l) - Math.hypot(b % 10 - c, (b / 10 | 0) - l))[0]; u.placed = true; op.field[at] = u }
      if (r === 1) { me.gold = 8; this.stock(['CI-01', 'CI-01', 'CI-01', 'CI-12', 'CI-09']) } if (r === 2) { me.gold = Math.max(me.gold, 14); this.stock(['CI-03', 'CI-16', 'CI-08', 'CI-03', 'CI-16']); me.hand.push('CI-35', 'CI-07', 'CI-10') }
      if (r >= 3) { me.gold = Math.max(me.gold, 10); this.stock(['CI-05', 'CI-15', 'CI-23', 'CI-09', 'CI-29']); while (me.dmg.length > 2) me.dmg.pop() }
    }
    rig(x) { const { me, op } = this; if (x.S === me && !this.seen.siege) me.deck.push('CI-35'); if (x.S === op) me.deck.push('CI-18') }
    async open(r) { const { M } = this; await this.talk(TALK[r] || TALK.more); if (r === 1 && !M.dead) await M.tour() }
    // เปิดสมุดภาพ เกมหยุดรอจนปิด
    async book(k) { const { M } = this; this.seen[k] = 1; M.paused = true; await FV.Screens.guide('CI', BOOK[k]); if (!M.dead) M.redraw() }
    async talk(lines) { this.M.o.mid = lines; await this.M.mateScene(null); this.M.o.mid = null; this.M.redraw() }
    // เพื่อนล้มแล้ว: เวลาเดินช้าลงให้มีจังหวะกดสกิล การสู้ไม่หยุด
    freeze() { this.ice = true; this.M.slow = .25; this.M.coachL.innerHTML = ''; this.iceL = this.M.tip(this.M.coachL, 'เพื่อนล้มแล้ว กด R ใช้ IGNITION', 'จ่าย CB 1 เรียกตัวที่แข็งที่สุดกลับมาสู้ ใช้ได้รอบละครั้ง', { at: [130, 982, 242, 58], pt: [420, 1011, 'l'] }) }
    thaw() { this.M.slow = 0; if (!this.ice) return; this.ice = false; if (this.iceL) this.iceL.remove() }
    on(t, d) {
      const { E, me, op } = this; if (E.phase !== 'battle' || E.round < 3) return;
      if (t === 'retire' && d.u.S === me) this.fell = 1;
      if (t === 'retire' && d.u.S === me && me.live.length && op.live.length && !me.ignited && !this.ice && E.canAct(me)) this.freeze();
      if (t === 'ignite' && d.S === me) { this.thaw(); for (const u of op.live) u.hurt = Math.max(u.hurt, E.max(u) * .55); for (const u of me.live) E.buff(u, 3000) }
    }
    box(o, x, y, a, b, w = 640) { poly(o, [x + 16, y, x + w, y, x + w - 16, y + 92, x, y + 92], 'yellow'); T(o, a, { f: 'TH', s: 26, c: 'ink', x: x + 34, y: y + 7 }); T(o, b, { f: 'BB', s: 20, lh: 28, c: 'ink', x: x + 32, y: y + 50, w: w - 50 }) }
    draw() {
      const { M, me } = this, s = M.coachL, r = Math.min(3, this.E.round); if (M.mode !== 'prep') return; s.innerHTML = ''; let q = this.step(); while (q && q[4](me, this)) { this.i++; q = this.step(); FV.Sfx.ui(1); M.dirty.ride = M.dirty.bench = M.dirty.shop = M.dirty.econ = M.dirty.build = true } if (!q || M.hold) return;
      const k = r + ':' + this.i; if (BOOK[k] && !this.seen[k] && !M.paused) return void this.book(k); const f = q[2], a = q[3].includes('build') && M.bOn ? null : typeof f === 'function' ? [f(M)] : f; M.tip(s, q[0], q[1], { step: `${this.i + 1}/${STEPS[r].length}`, at: a && a[0], pt: a && a[1] });
    }
  };
})();
