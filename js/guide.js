// คำแนะนำทั้งหมดของเกม: แถบบอกทางมุมซ้ายล่าง ลูกศรชี้ปุ่ม ทัวร์หน้าจอ และสมุดภาพสอน
// กติกาเดียวกันทุกสนาม: ข้อความอยู่นอกพื้นสนาม บนสนามมีได้แค่กรอบกับลูกศรเล็ก
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, P = FV.Match.prototype, { poly, T, btn } = D;
  const Y = '#FFE92E', K = '#0C0D11';

  // ---------- แถบบอกทาง
  const W = 404, END = 900;
  // o.step = เลขขั้น, o.at = กรอบที่ชี้, o.pt = จุดปลายลูกศรกับทิศ, o.y = ขอบล่างของแถบ
  P.tip = function (par, a, b, o = {}) {
    if (this.mode !== 'prep') { // ตอนสู้: แถบบางใต้ขอบสนาม ไม่ทับพื้นที่สู้
      const g = D.layer(par, 'in-f tipbar'), t = T(g, a, { f: 'TH', s: 22, lh: 30, c: 'yellow', x: 28, y: 895 }), v = T(g, b, { f: 'BB', s: 20, lh: 28, x: 28, y: 926 }), w = Math.max(t.offsetWidth, v.offsetWidth) + 62; g.prepend(D.svg(g, w, 74, D.pg([0, 0, w, 0, w - 14, 74, 0, 74], 'ink', { op: .92 }) + D.pg([0, 0, 8, 0, 8, 74, 0, 74], 'yellow'), 0, 890)); if (o.at) this.point(g, o.at, o.pt); return g;
    }
    const g = D.layer(par, 'in-f tipbar'), t = T(g, a, { f: 'TH', s: 24, lh: 34, x: 30, y: 0, w: W - (o.step ? 104 : 56) }), v = T(g, b, { f: 'BB', s: 20, lh: 29, op: .9, x: 30, y: 0, w: W - 56 }), h = 26 + t.offsetHeight + v.offsetHeight, y = (o.y || (this.bOn ? 752 : END)) - h;
    t.style.top = y + 9 + 'px'; v.style.top = y + 13 + t.offsetHeight + 'px'; g.prepend(D.svg(g, W, h, D.pg([0, 0, W, 0, W - 14, h, 0, h], 'ink', { op: .94 }) + D.pg([0, 0, 8, 0, 8, h, 0, h], 'yellow'), 0, y)); if (o.step) T(g, o.step, { s: 28, c: 'yellow', x: W - 74, y: y + 9 }); if (o.at) this.point(g, o.at, o.pt); return g;
  };
  // กรอบกับลูกศรเล็กชี้ของที่ต้องกด: อยู่ขอบขวาชี้จากซ้าย นอกนั้นชี้จากบน
  P.point = function (g, [x, y, w, h], pt) {
    const e = D.svg(g, w + 20, h + 20, `<polygon points="22 8 ${w + 12} 8 ${w - 2} ${h + 10} 8 ${h + 10}" fill="none" stroke="${Y}" stroke-width="5" stroke-linejoin="round"/>`, x - 10, y - 10); e.classList.add('tring'); const [px, py, d] = pt || (x > 1600 && y < 700 ? [x - 6, y + h / 2, 'r'] : [x + w / 2, y - 6, 'd']);
    const V = { d: ["M14 4V20H4L22 42L40 20H30V4Z", px - 22, py - 44], r: ["M4 14H20V4L42 22L20 40V30H4Z", px - 44, py - 22], l: ["M40 14H24V4L2 22L24 40V30H40Z", px - 44, py - 22] }[d]; D.svg(g, 44, 44, `<path d="${V[0]}" fill="${Y}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`, V[1], V[2]).classList.add(d === "d" ? "tad" : "tar");
  };
  // กฎพิเศษของด่าน: บรรทัดเดียวใต้นาฬิกา ที่เดียวกับป้ายเหตุการณ์
  P.ruleBar = function (s, a, b) { const g = D.layer(s, 'in-f'), t = T(g, a, { f: 'TH', s: 22, c: 'yellow', x: 0, y: 73 }), v = T(g, b, { f: 'BB', s: 20, x: 0, y: 75 }), w = t.offsetWidth + v.offsetWidth + 62, L = 960 - w / 2; t.style.left = L + 24 + 'px'; v.style.left = L + 40 + t.offsetWidth + 'px'; g.prepend(poly(g, [L + 8, 72, L + w + 8, 72, L + w - 2, 108, L - 2, 108], 'ink', { op: .92 })) };

  // ---------- ทัวร์หน้าจอจริง: ฉากมืดลง เหลือของที่อธิบายสว่าง มีลูกศรจากป้ายไปหาของ
  // [กรอบของ, ป้าย x, y, กว้าง, หัวข้อ, คำอธิบาย, เส้นลูกศร]
  const TOUR = [
    ['แถบล่าง ใช้ทองซื้อทุกอย่าง', [
      [[14, 994, 186, 74], 44, 640, 330, 'BUY XP', 'จ่าย 4 ทองได้ 4 XP\nเลเวลคือจำนวนยูนิตที่วางได้', [110, 772, 110, 988]],
      [[196, 994, 184, 74], 300, 452, 330, 'REFRESH', 'จ่าย 2 ทอง\nสุ่มการ์ดชุดใหม่ 5 ใบ', [389, 584, 389, 850, 290, 880, 290, 988]],
      [[380, 994, 78, 74], 404, 640, 300, 'LOCK', 'เก็บการ์ดชุดนี้ไว้\nถึงรอบหน้า ไม่เสียทอง', [420, 772, 420, 988]],
      [[464, 912, 1064, 158], 790, 640, 420, 'ร้านค้า', 'คลิกเพื่อซื้อ ชื่อเดียวกัน 3 ใบรวมดาว\nชี้ค้างเพื่ออ่านสกิล', [1000, 772, 1000, 906]],
      [[1552, 910, 352, 78], 1360, 600, 460, 'ทองและดอกเบี้ย', 'ได้รอบละ 5 ทอง\nเหลือข้ามรอบทุก 10 ได้เพิ่มอีก 1\nช่องเหลืองคือดอกเบี้ยที่ได้แล้ว', [1700, 764, 1700, 904]]]],
    ['ข้อมูลรอบตัวและทีม', [
      [[0, 0, 250, 66], 190, 130, 340, 'เลือดป้อมเรา', 'แพ้หนึ่งรอบป้อมเสีย 1\nหมดแล้วแพ้ทั้งแมตช์', [240, 124, 170, 72]],
      [[700, 0, 520, 70], 790, 130, 360, 'รอบและเวลา', 'หมดเวลาแล้วทีมจะล็อก\nบทเรียนนี้ไม่จับเวลา', [960, 124, 960, 76]],
      [[0, 84, 116, 46], 190, 296, 380, 'โบนัสทีม', 'บทบาทเดียวกันครบ 2 หรือ 4 ตัว\nได้โบนัส ชี้เพื่ออ่าน', [184, 330, 60, 330, 60, 136]],
      [[1742, 78, 172, 238], 1270, 210, 380, 'แวนการ์ด', 'กด RIDE เพิ่มเกรดได้รอบละครั้ง\nยูนิตเกรดสูงกว่าแวนการ์ดวางไม่ได้', [1660, 270, 1736, 270]],
      [[1742, 318, 172, 52], 1270, 400, 380, 'การ์ดในมือ', 'ไว้กันตอนป้อมโดนบุก', [1660, 440, 1700, 440, 1700, 344, 1736, 344]],
      [[430, 794, 1044, 108], 640, 560, 400, 'ที่นั่งสำรอง', 'ตัวที่ซื้อมารอตรงนี้\nลากลงสนามฝั่งเรา', [840, 692, 840, 788]],
      [[1476, 828, 266, 70], 1090, 560, 380, 'BUILD', 'วางของกั้นทางศัตรู\nใช้แต้มก่อสร้าง ไม่ใช้ทอง', [1430, 692, 1430, 740, 1600, 780, 1600, 822]],
      [[1550, 986, 356, 80], 1530, 560, 360, 'READY', 'จัดทีมเสร็จแล้วกดเพื่อเริ่มสู้\nพอเริ่มแล้วย้ายตัวไม่ได้', [1800, 692, 1800, 980]]]],
  ];
  P.tour = function () {
    return new Promise(done => {
      this.hold++; let i = 0; const o = D.layer(this.over, 'in-f tour'), end = () => { this.keys = null; o.remove(); this.hold--; this.redraw(); done() }, go = () => { if (++i >= TOUR.length) end(); else draw() };
      const draw = () => {
        const [head, L] = TOUR[i]; o.innerHTML = ''; const h = D.svg(o, 1920, 1080, `<path fill="${K}" fill-opacity=".8" fill-rule="evenodd" d="M0 0H1920V1080H0Z${L.map(([[x, y, w, h]]) => `M${x} ${y}V${y + h}H${x + w}V${y}Z`).join('')}"/>` + L.map(([[x, y, w, h]]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`).join('')); const z = D.layer(o); z.classList.add('hit'); z.style.cursor = 'default'; z.onclick = go;
        for (const [, x, y, w, a, b, q] of L) { const n = q.length, ax = q[n - 2], ay = q[n - 1], an = Math.atan2(ay - q[n - 3], ax - q[n - 4]) * 180 / Math.PI, bx = ax - Math.cos(an * Math.PI / 180) * 18, by = ay - Math.sin(an * Math.PI / 180) * 18; D.svg(o, 1920, 1080, `<polyline points="${q.slice(0, n - 2).join(' ')} ${bx} ${by}" fill="none" stroke="${Y}" stroke-width="5" stroke-linejoin="round"/><path d="M0 0L-26 -14V14Z" fill="${Y}" transform="translate(${ax} ${ay}) rotate(${an})"/>`); const g = D.layer(o), lines = b.split('\n').length, H = 54 + lines * 30 + 14; poly(g, [x + 12, y, x + w, y, x + w - 12, y + H, x, y + H], 'white'); T(g, a, { f: /[ก-๙]/.test(a) ? 'TH' : 'L', s: /[ก-๙]/.test(a) ? 26 : 36, c: 'ink', x: x + 28, y: y + 7 }); T(g, b, { f: 'BB', s: 20, lh: 30, c: 'ink', x: x + 27, y: y + 51, w: w - 44 }) }
        if (i) T(o, head, { f: 'TH', s: 34, c: 'yellow', cx: 960, y: 960 }); else T(o, head, { f: 'TH', s: 34, c: 'yellow', cx: 960, y: 130 }); const by = i ? 1010 : 200; btn(o, 800, by, 200, 52, i < TOUR.length - 1 ? 'NEXT' : 'START', { on: 1, s: 38, sub: `${i + 1}/${TOUR.length}`, go }); btn(o, 1020, by, 130, 52, 'SKIP', { s: 34, go: end }); FV.Sfx.ui(1);
      }; this.keys = e => { if (e.code === 'Space' || e.code === 'Enter') go(); else if (e.code === 'Escape') end() }; draw();
    });
  };

  // ---------- สมุดภาพสอน
  const TH = /[ก-๙]/, CO = { T: 8, F: 7, S: 6, R: 5 }, ROW = { 1: [2], 2: [1, 4], 3: [1, 2, 4], 4: [0, 2, 3, 5] };
  // กระดานมองจากบน: ซ้ายคือป้อมเรา ขวาคือทางที่ศัตรูมา
  const board = (p, x, y, c0, cols, rows, C) => { let q = `<rect width="${cols * C}" height="${rows * C}" fill="#2B2F39"/>`; for (let i = 1; i < cols; i++) q += `<path d="M${i * C} 0V${rows * C}" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>`; for (let i = 1; i < rows; i++) q += `<path d="M0 ${i * C}H${cols * C}" stroke="#fff" stroke-opacity=".1" stroke-width="2"/>`; q += `<rect x="1.5" y="1.5" width="${cols * C - 3}" height="${rows * C - 3}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`; D.svg(p, cols * C, rows * C, q, x, y); return (c, r) => [x + (c - c0 + .5) * C, y + (r + .5) * C] };
  const unit = (p, id, [x, y], z, n, bad) => { const R = FV.ROLE[FV.CARDS[id].role]; D.svg(p, z, z * .5, `<ellipse cx="${z / 2}" cy="${z * .25}" rx="${z * .42}" ry="${z * .2}" fill="${K}" fill-opacity=".55" stroke="${bad ? '#FF4B3A' : R.col}" stroke-width="4"/>`, x - z / 2, y + z * .12); S.img(p, id, x - z * .55, y - z * .62, z * 1.1, z, 'contain'); if (n) { D.svg(p, 32, 32, `<circle cx="16" cy="16" r="14" fill="${bad ? '#FF4B3A' : Y}" stroke="${K}" stroke-width="3"/>`, x - z * .55, y - z * .55); T(p, n, { s: 26, c: bad ? 'white' : 'ink', cx: x - z * .55 + 16, y: y - z * .55 - 1 }) } };
  const arrow = (p, q, col = Y, w = 5) => { const n = q.length, a = Math.atan2(q[n - 1] - q[n - 3], q[n - 2] - q[n - 4]), bx = q[n - 2] - Math.cos(a) * 16, by = q[n - 1] - Math.sin(a) * 16; D.svg(p, 1920, 1080, `<polyline points="${q.slice(0, n - 2).join(' ')} ${bx} ${by}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/><path d="M0 0L${-w * 5} ${-w * 2.6}V${w * 2.6}Z" fill="${col}" transform="translate(${q[n - 2]} ${q[n - 1]}) rotate(${a * 180 / Math.PI})"/>`) };
  const tile = (p, [x, y], C, k) => k === 'H' ? D.svg(p, C, C, `<rect x="4" y="4" width="${C - 8}" height="${C - 8}" fill="#8A92A3"/><rect x="4" y="${C - 18}" width="${C - 8}" height="14" fill="#555C6B"/><rect x="4" y="4" width="${C - 8}" height="${C - 8}" fill="none" stroke="#fff" stroke-width="3"/>`, x - C / 2, y - C / 2) : D.svg(p, C, C, `<ellipse cx="${C / 2}" cy="${C * .72}" rx="${C * .24}" ry="${C * .11}" fill="#7E1409"/><path d="M${C * .26} ${C * .3}V${C * .72}H${C * .74}V${C * .3}Z" fill="#D8301C"/><path d="M${C * .26} ${C * .44}H${C * .74}M${C * .26} ${C * .58}H${C * .74}" stroke="#7E1409" stroke-width="4"/><ellipse cx="${C / 2}" cy="${C * .3}" rx="${C * .24}" ry="${C * .11}" fill="#FF6A4F"/>`, x - C / 2, y - C / 2);
  const tag = (p, s, x, y, c = 'white') => { const t = T(p, s, { f: 'TH', s: 20, c: c === 'white' || c === 'yellow' ? 'ink' : 'white', x: x + 16, y: y + 3 }), w = t.offsetWidth + 32; t.before(poly(p, [x + 8, y, x + w, y, x + w - 8, y + 34, x, y + 34], c)); return w };
  const pick = (k, r, n = 0) => FV.POOL.map(i => FV.id(k, i)).filter(id => FV.CARDS[id].role === r)[n];
  const count = L => { const n = {}; for (const id of L) { const r = FV.CARDS[id].role; n[r] = (n[r] || 0) + 1 } return n };

  const X0 = 110, Y0 = 96, WW = 1700, HH = 900, BX = X0 + 60, BY = Y0 + 196;
  const PAGE = {
    place: ['PLACEMENT', 'ยืนตรงไหน', 'ตัวแรกที่ศัตรูเจอควรเป็นแทงก์ แล้วให้ตัวยิงอยู่ข้างหลัง', (p, k) => {
      const C = 86, at = board(p, BX, BY, 0, 10, 6, C), T1 = at(8, 2), F1 = at(8, 4), R1 = at(5, 1), S1 = at(6, 3); for (const [c, r] of [[5, 1], [4, 4]]) tile(p, at(c, r), C, 'H');
      D.svg(p, 520, 520, `<circle cx="260" cy="260" r="${C * 3}" fill="#4BE38C" fill-opacity=".09" stroke="#4BE38C" stroke-width="3" stroke-dasharray="10 9"/>`, S1[0] - 260, S1[1] - 260).style.clipPath = `inset(${Math.max(0, BY - S1[1] + 260)}px 0 ${Math.max(0, S1[1] + 260 - BY - 6 * C)}px 0)`;
      arrow(p, [BX + 1000, T1[1], T1[0] + 52, T1[1]], '#FF4B3A', 9); arrow(p, [BX + 1000, F1[1], F1[0] + 52, F1[1]], '#FF4B3A', 9); arrow(p, [R1[0] + 46, R1[1] - 10, BX + 9.8 * C, R1[1] - 10], '#D58BFF', 4);
      unit(p, pick(k, 'R'), [R1[0], R1[1] - 22], 100, 3); unit(p, pick(k, 'T'), T1, 104, 1); unit(p, pick(k, 'F'), F1, 104, 2); unit(p, pick(k, 'S'), S1, 100, 4); S.img(p, k + '-06', BX + 4, BY + 200, 118, 112, 'contain');
      tag(p, 'แวนการ์ดเฝ้าป้อม', BX - 14, BY + 318); tag(p, 'ศัตรูมาทางนี้', BX + 872, BY + 124, 'cinder'); const w = tag(p, 'แท่นสูง', BX + 196, BY + 26); arrow(p, [BX + 196 + w, BY + 43, R1[0] - 52, R1[1] - 22]); tag(p, 'ระยะช่วยของซัพพอร์ต 3 ช่อง', BX + 300, BY + 6 * C - 46);
      [['T', 'แถวหน้าสุด ในทางเส้นแดง', 'ยั่วศัตรูรอบตัวให้หันมาตี 3 วินาที เพื่อนข้างหลังจึงปลอดภัย'], ['F', 'ข้างแทงก์ ห่างกัน 1 ถึง 2 ช่อง', 'ฟันศัตรูทุกตัวรอบตัว ได้ผลที่สุดตอนศัตรูรุมแทงก์อยู่'], ['R', 'หลังแทงก์ 3 ช่อง บนแท่นสูงยิ่งดี', 'ยิงได้ไกลราว 3 ช่อง แท่นสูงทำให้ยิงไกลขึ้นและแรงขึ้น 15%'], ['S', 'กลางทีม ห่างเพื่อนไม่เกิน 3 ช่อง', 'ฟื้นเลือดตัวที่เจ็บสุดและเติมมานาให้แครี่ ไกลกว่านี้จะช่วยไม่ถึง']].forEach(([r, a, b], i) => { const y = BY - 6 + i * 132, R = FV.ROLE[r], x = X0 + 1116; T(p, i + 1, { s: 60, c: 'yellow', x, y: y - 8 }); D.svg(p, 36, 36, D.role(r, 0, 0, 36), x + 50, y + 2); T(p, R.name, { f: 'TH', s: 28, c: R.col, x: x + 98, y: y - 2 }); T(p, a, { f: 'TH', s: 22, x: x + 50, y: y + 42 }); T(p, b, { f: 'BB', s: 20, lh: 27, op: .85, x: x + 50, y: y + 72, w: 508 }) });
      T(p, 'ขึ้นแท่นสูงได้เฉพาะแครี่กับซัพพอร์ต ช่องที่เหมาะกับตัวที่ลากอยู่จะสว่างขึ้นเอง', { f: 'BB', s: 22, x: BX, y: BY + 6 * C + 20 });
    }],
    miss: ['MISTAKES', 'พลาดกับแก้', 'ทีมเดียวกัน วางต่างกัน ผลต่างกันมาก', (p, k) => {
      const C = 94, U = [pick(k, 'R'), pick(k, 'T'), pick(k, 'S'), pick(k, 'F')], side = (x, bad, at0, oil, L) => {
        const at = board(p, x, BY + 40, 2, 8, 4, C); tag(p, bad ? 'พลาด' : 'แก้แล้ว', x, BY - 6, bad ? 'cinder' : 'yellow'); tile(p, at(...oil), C, 'o'); if (!bad) tile(p, at(...at0[0]), C, 'H'); D.svg(p, C * 5, C * 5, `<circle cx="${C * 2.5}" cy="${C * 2.5}" r="${C * 2.3}" fill="#FF7A2E" fill-opacity=".1" stroke="#FF7A2E" stroke-width="3" stroke-dasharray="9 8"/>`, at(...oil)[0] - C * 2.5, at(...oil)[1] - C * 2.5).style.clipPath = `inset(${Math.max(0, C * (2 - oil[1]))}px ${Math.max(0, C * (oil[0] + 2.5 - 9.5))}px ${Math.max(0, C * (oil[1] + 2.5 - 3.5))}px ${Math.max(0, C * (4 - oil[0]))}px)`;
        arrow(p, [x + 8 * C + 36, at(9, 1)[1], at(...at0[bad ? 0 : 1])[0] + 50, at(...at0[bad ? 0 : 1])[1]], '#FF4B3A', 8); U.forEach((id, i) => unit(p, id, at(...at0[i]), 100, 0, bad && i === 0)); L.forEach(([a, b], i) => { const y = BY + 440 + i * 62; D.svg(p, 32, 32, bad ? '<path d="M5 5L27 27M27 5L5 27" stroke="#FF4B3A" stroke-width="7"/>' : `<path d="M3 17L12 26L29 6" fill="none" stroke="${Y}" stroke-width="7"/>`, x, y + 8); T(p, a, { f: 'TH', s: 22, x: x + 46, y: y - 1 }); T(p, b, { f: 'BB', s: 20, op: .85, x: x + 46, y: y + 28 }) })
      };
      side(BX, 1, [[8, 1], [6, 2], [2, 0], [6, 1]], [7, 2], [['แครี่อยู่หน้าสุด', 'เลือดน้อยที่สุดในทีม ล้มก่อนได้ยิง'], ['ยืนชิดถังน้ำมัน', 'ถังแตกแล้วระเบิดโดนพร้อมกันหลายตัว'], ['ซัพพอร์ตอยู่คนเดียวข้างหลัง', 'ช่วยใครไม่ถึง โบนัสบูสต์ก็ไม่ทำงาน']]);
      side(BX + 826, 0, [[4, 1], [7, 1], [5, 2], [7, 2]], [9, 3], [['แครี่หลังแทงก์ 3 ช่อง บนแท่นสูง', 'ยิงถึงศัตรูที่กำลังตีแทงก์อยู่'], ['ห่างถังน้ำมันเกิน 2 ช่อง', 'รอศัตรูเดินเข้าไปใกล้แล้วให้แครี่ยิงถัง'], ['ซัพพอร์ตอยู่กลาง ทุกคนไม่เกิน 3 ช่อง', 'ฟื้นเลือดแทงก์และเติมมานาแครี่ได้ทั้งคู่']]);
    }],
    star: ['STARS', 'รวมดาว', 'การ์ดชื่อเดียวกัน 3 ใบรวมเป็นตัวที่แข็งขึ้นเอง', (p, k) => {
      const id = FV.combo(k).find(i => FV.CARDS[i].role === 'T') || pick(k, 'T'), y = BY + 60; for (let i = 0; i < 3; i++) D.card(p, id, BX + i * 96, y + i * 14, .86, 1, 0); arrow(p, [BX + 430, y + 160, BX + 560, y + 160], Y, 8); T(p, '1 ดาว 3 ใบ', { f: 'TH', s: 26, x: BX + 100, y: y + 336 });
      D.card(p, id, BX + 590, y - 16, 1, 2, 0); T(p, '2 ดาว', { f: 'TH', s: 26, cx: BX + 708, y: y + 336 }); arrow(p, [BX + 860, y + 160, BX + 1020, y + 160], Y, 8); T(p, 'ทำแบบเดิมอีก 3 ชุด', { f: 'BB', s: 20, cx: BX + 936, y: y + 186 }); D.card(p, id, BX + 1056, y - 60, 1.26, 3, 0); T(p, '3 ดาว ใช้ทั้งหมด 9 ใบ', { f: 'TH', s: 26, cx: BX + 1204, y: y + 372 });
      ['ตัวบนสนามกับในที่นั่งสำรองนับรวมกัน ตัวที่อยู่บนสนามอัปให้ทันที', 'ในร้านจะมีป้าย รวมดาว เมื่อซื้อใบนั้นแล้วครบ 3', 'โบนัสที่เขียน 1000/2000/3000 คือค่าของ 1, 2 และ 3 ดาว'].forEach((t, i) => T(p, t, { f: 'BB', s: 23, x: BX, y: y + 440 + i * 38 }));
    }],
    roles: ['ROLES', 'คอมป์คืออะไร', 'คอมป์คือทีมที่บทบาทเข้ากัน บทบาทเดียวกันครบ 2 หรือ 4 ตัวได้โบนัส', (p, k) => {
      const d = FV.TEAM[k]; ['T', 'F', 'R', 'S'].forEach((r, i) => {
        const y = BY - 14 + i * 122, R = FV.ROLE[r]; poly(p, [BX + 10, y, BX + 1580, y, BX + 1570, y + 112, BX, y + 112], 'ink', { op: .75 }); D.svg(p, 52, 52, D.role(r, 0, 0, 52), BX + 26, y + 30); T(p, R.name, { f: 'TH', s: 28, c: R.col, x: BX + 96, y: y + 14 }); T(p, R.tip, { f: 'BB', s: 20, lh: 26, op: .85, x: BX + 96, y: y + 54, w: 250 }); FV.POOL.map(n => FV.id(k, n)).filter(id => FV.CARDS[id].role === r).forEach((id, j) => S.img(p, id, BX + 366 + j * 106, y + 6, 104, 98, 'contain'));
        [2, 4].forEach((n, j) => { const x = BX + 830 + j * 376; D.svg(p, 26 * n, 24, Array.from({ length: n }, (_, q) => D.role(r, q * 26, 0, 24)).join(''), x, y + 20); T(p, `${n} ตัว`, { f: 'TH', s: 22, x: x + 26 * n + 8, y: y + 14 }); T(p, R.team[j], { f: 'BB', s: 21, x, y: y + 58 }) });
      }); const y = BY + 490; S.img(p, k + '-06', BX - 4, y - 8, 120, 108, 'contain'); T(p, `โบนัสเด็ค ${d.name}: มีตัวละครต่างชื่อกันครบ ${d.need} ชื่อ`, { f: 'TH', s: 26, c: 'yellow', x: BX + 136, y }); T(p, 'เปิดบรรทัดโบนัสสีบนการ์ดทุกใบ  เริ่มง่าย ๆ ด้วยแทงก์ 2 แครี่ 2 ได้โบนัสสองอย่างตั้งแต่ 4 ตัว แล้วค่อยเติมซัพพอร์ต', { f: 'BB', s: 21, x: BX + 136, y: y + 42 });
    }],
    combo: ['COMBO', 'แผนคอมโบ', 'ซื้อตัวไหนก่อน วางตรงไหน และได้อะไร', (p, k, re) => {
      const L = FV.COMBO[k], cur = FV.combo(k), i0 = L.findIndex(c => c.ids.length === cur.length && c.ids.every(n => cur.includes(FV.id(k, n)))); if (re.c === undefined) re.c = i0; const my = i0 < 0, all = my ? [...L, { en: 'MY COMBO', th: 'ที่จัดเอง', ids: cur.map(id => +id.slice(3)), tip: 'ชุดที่จัดไว้เอง' }] : L; if (re.c < 0) re.c = 3; const c = all[re.c]; all.forEach((q, i) => btn(p, BX + i * 232 + 6, BY - 6, 214, 42, q.en, { on: i === re.c && 'w', s: 28, go: () => { re.c = i; re() } }));
      const ids = c.ids.map(n => FV.id(k, n)).map((id, i) => [id, i]).sort((a, b) => FV.CARDS[a[0]].g - FV.CARDS[b[0]].g || a[1] - b[1]).map(q => q[0]), n = count(ids), used = {}, C = 100, at = board(p, BX, BY + 90, 4, 6, 4, C); T(p, `${c.th}: ${c.tip}`, { f: 'BB', s: 22, x: BX, y: BY + 46 }); arrow(p, [BX + 672, BY + 90 + 2 * C, BX + 562, BY + 90 + 2 * C], '#FF4B3A', 8);
      const rows = { 1: [1], 2: [0, 2], 3: [0, 1, 3], 4: [0, 1, 2, 3] }; ids.forEach((id, i) => { const r = FV.CARDS[id].role, j = used[r] = (used[r] || 0) + 1, col = CO[r] + (r === 'R' && n[r] > 3 ? -(j % 2) : 0), row = (rows[Math.min(4, n[r])][(j - 1) % 4] + (r === 'S' ? 1 : 0)) % 4; unit(p, id, at(col, row), 92, i + 1) }); tag(p, 'หลัง', BX, BY + 498); tag(p, 'หน้า', BX + 520, BY + 498);
      let bx = BX, by = BY + 546; const got = ['T', 'F', 'R', 'S'].filter(r => n[r] > 1); got.forEach((r, i) => { const R = FV.ROLE[r]; D.svg(p, 30, 30, D.role(r, 0, 0, 30), bx + i % 2 * 340, by + (i >> 1) * 38); T(p, `${n[r] > 3 ? 4 : 2} ตัว ${R.team[n[r] > 3 ? 1 : 0]}`, { f: 'BB', s: 21, x: bx + 42 + i % 2 * 340, y: by + (i >> 1) * 38 - 1 }) }); if (!got.length) T(p, 'ชุดนี้ยังไม่มีบทบาทที่ครบ 2 ตัว', { f: 'BB', s: 21, x: bx, y: by });
      const x = BX + 712, H = Math.min(100, 616 / ids.length); T(p, 'ลำดับที่ควรหา', { f: 'TH', s: 22, c: 'yellow', x, y: BY - 18 }); ids.forEach((id, i) => { const q = FV.CARDS[id], y = BY + 22 + i * H, R = FV.ROLE[q.role]; poly(p, [x + 8, y, x + 872, y, x + 864, y + H - 8, x, y + H - 8], 'ink', { op: .75 }); T(p, i + 1, { s: 40, c: 'yellow', x: x + 18, y: y + H / 2 - 30 }); S.img(p, id, x + 46, y - 2, H - 4, H - 6, 'contain'); D.svg(p, 26, 26, D.role(q.role, 0, 0, 26), x + 52 + H, y + 9); T(p, q.latin ? q.name.toUpperCase() : q.name, { f: q.latin ? 'L' : 'TH', s: q.latin ? 30 : 21, x: x + 86 + H, y: q.latin ? y + 3 : y + 6 }); T(p, `เกรด ${q.g}  ${q.cost} ทอง`, { f: 'BB', s: 19, op: .85, x: x + 52 + H, y: y + 38 }); const e = T(p, q.b, { f: 'BB', s: 19, lh: 27, x: x + 330, y, w: 520 }); e.style.top = y + (H - 8) / 2 - e.offsetHeight / 2 + 'px' });
    }],
    gold: ['INTEREST', 'ดอกเบี้ย', 'ทองที่ยังไม่ใช้ตอนกด READY ทุก 10 ทองได้เพิ่มอีก 1 ทองในรอบหน้า', p => {
      const y = BY + 10, w = 176; for (let i = 0; i < 6; i++) { const x = BX + i * (w + 14), st = Math.max(1, i - 1), h = 90 + i * 26, b = y + 330; D.svg(p, w, h, D.pg([12, 0, w, 0, w - 8, h, 0, h], i < 3 ? 'yellow' : 'royal'), x, b - h); T(p, '+' + (i + 1), { s: 74, c: i < 3 ? 'ink' : 'white', cx: x + w / 2, y: b - h + 2 }); T(p, `เหลือ ${(i + 1) * 10} ทอง`, { f: 'TH', s: 22, cx: x + w / 2, y: b + 10 }); T(p, i < 3 ? 'ได้ตั้งแต่สเตจ 1' : `เปิดที่สเตจ ${st}`, { f: 'BB', s: 20, op: .85, cx: x + w / 2, y: b + 44 }) }
      T(p, 'เพดานเริ่มที่ +3 แล้วเพิ่มสเตจละ 1 จนถึง +6', { f: 'TH', s: 26, c: 'yellow', x: BX, y: y + 6 }); S.img(p, 'CI-08', BX + 1190, y - 30, 380, 330, 'contain');
      [['สเตจ 1 เหลือ 8 ทอง', '5 + 0 = 5', 'เก็บอีก 2 ทองจะได้ +1'], ['สเตจ 1 เหลือ 23 ทอง', '5 + 2 = 7', 'ขาดอีก 7 ทองถึง +3'], ['สเตจ 2 เหลือ 45 ทอง', '5 + 4 = 9', 'เต็มเพดานของสเตจ 2 แล้ว ส่วนที่เกินใช้ได้เลย']].forEach(([a, b, c], i) => { const x = BX + i * 530, Q = y + 424; poly(p, [x + 14, Q, x + 510, Q, x + 496, Q + 132, x, Q + 132], 'ink', { op: .8 }); T(p, a, { f: 'TH', s: 22, x: x + 34, y: Q + 12 }); T(p, b, { s: 44, c: 'yellow', x: x + 34, y: Q + 40 }); T(p, c, { f: 'BB', s: 20, op: .9, x: x + 34, y: Q + 92 }) });
      T(p, 'ป้อมเหลือเลือดน้อยแล้วอย่าเก็บ ใช้ทองให้ทีมรอดก่อน', { f: 'BB', s: 22, x: BX, y: y + 574 });
    }],
  };
  S.guide = (k, only) => new Promise(done => {
    const L = only || Object.keys(PAGE), [o, b] = S.sheet('GUIDE', X0, Y0, WW, HH), tb = D.layer(b), body = D.layer(b), ft = D.layer(b); let at = 0; if (!FV.TEAM[k]) k = 'CI'; const re = () => draw(), close = () => FV.UI.closeModal(o); o.onclose = done;
    const to = i => { if (i >= L.length) return close(); at = Math.max(0, i); draw() }, draw = () => {
      const [, , line, f] = PAGE[L[at]], w = Math.min(258, (WW - 420) / L.length); tb.innerHTML = body.innerHTML = ft.innerHTML = ''; L.forEach((q, i) => btn(tb, X0 + 300 + i * (w + 8), Y0 + 26, w - 14, 50, PAGE[q][0], { on: i === at && 'w', s: 30, sub: L.length > 4 ? undefined : PAGE[q][1], ss: 18, go: () => to(i) })); T(tb, PAGE[L[at]][1], { f: 'TH', s: 38, c: 'yellow', x: BX, y: Y0 + 92 }); T(tb, line, { f: 'BB', s: 24, x: BX, y: Y0 + 146 }); f(body, k, re);
      const y = Y0 + HH - 66, last = at === L.length - 1; T(ft, `${at + 1}/${L.length}`, { s: 34, op: .8, x: X0 + WW - 560, y: y + 5 }); if (at) btn(ft, X0 + WW - 480, y, 150, 50, 'BACK', { s: 34, go: () => to(at - 1) }); btn(ft, X0 + WW - 304, y, 230, 50, last ? 'DONE' : 'NEXT', { on: 1, s: 38, key: 'Space', go: () => to(at + 1) }); if (!last) btn(ft, BX - 20, y, 130, 50, 'SKIP', { s: 32, go: close });
    }; o.onkey = e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') { to(at + 1); return 1 } if (e.code === 'ArrowLeft') { to(at - 1); return 1 } }; draw();
  });
  S.guide.pages = Object.keys(PAGE);
})();
// กรอบของปุ่มบนจอเตรียมทีม กับจุดที่ลูกศรชี้ [กรอบ, [ปลาย x, y, ทิศ]]
window.FV.HUD = { SHOP: [[464, 914, 1064, 158], [546, 906, 'd']], RIDE: [[1742, 256, 168, 60], [1888, 256, 'd']], BENCH: [[558, 796, 912, 106], [620, 792, 'd']], BUILD: [[1476, 830, 262, 68]], READY: [[1550, 988, 356, 78], [1552, 1027, 'r']], XP: [[14, 996, 190, 70], [109, 1002, 'd']], ROLL: [[192, 996, 196, 70], [288, 1002, 'd']], COMBO: [[0, 398, 172, 50], [218, 423, 'l']] };
