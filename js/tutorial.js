// โหมดสอนเล่น: แมตช์จริง 3 รอบกับ Mira เปิดปุ่มให้ใช้ทีละอย่างตามบทเรียน
// ครอบเมธอดของแมตช์ไว้ข้างนอก ตัวเกมหลักไม่ต้องรู้จักโหมดนี้
(function () {
  const FV = window.FV, D = FV.D, { poly, T } = D;
  FV.DUELS.tutorial = { tut: true, use: 'CI', en: 'MIRA', th: 'Mira', deck: 'TI', place: 'station', lose: 'mira', won: 'จบบทเรียนแล้ว พร้อมลงแข่งจริง', lost: 'แพ้ก็เรียนต่อได้ ลองอีกครั้งนะ', rule: { life: 4, plain: 1 } };

  const TALK = {
    1: [['mira', 'happy', 'ยินดีต้อนรับขึ้นขบวน! วันนี้ฉันสอนเอง เล่นจริงกันเลยสามรอบ'], ['mira', 'calm', 'ยูนิตของเราสู้กันเอง ถ้าล้มหมด แวนการ์ดจะออกมาสู้เอง ถ้าล้มอีก ป้อมก็โดนบุก'], ['hero', 'calm', 'ป้อมใครเลือดหมดก่อนก็แพ้สินะ'], ['mira', 'happy', 'ใช่เลย บทเรียนนี้ป้อมมีเลือดแค่ 4 ฉันจะพาดูทีละอย่าง แล้วลองทำตามไปพร้อมกัน']],
    2: [['mira', 'calm', 'รอบนี้มาจัดทีมให้เข้ากัน แล้วดูว่าเก็บทองยังไงให้งอกเงย'], ['mira', 'happy', 'แท่นสูงให้ตัวยิงไกลขึ้นไปยืน จะยิงไกลและแรงขึ้น ส่วนถังแดงแตกแล้วระเบิด อย่ายืนใกล้ล่ะ'], ['mira', 'angry', 'รอบนี้ฉันเอาจริงแล้วนะ เตรียมทีมให้ใหญ่ขึ้นด้วยล่ะ']],
    3: [['hero', 'shocked', 'เมื่อกี้แรงมาก...'], ['mira', 'shy', 'ขอโทษที แต่ดูตรง CB สิ ป้อมเสียเลือดหนึ่งครั้ง เราได้ CB หนึ่งไว้จ่ายค่าสกิล'], ['mira', 'happy', 'รอบนี้ไรด์เป็น Rook แล้วใช้สกิลเรียกเพื่อนที่ล้มกลับมากัน']],
    more: [['mira', 'happy', 'ยังไม่จบ! ฉันซ่อมป้อมให้แล้ว ลองจัดทีมใหม่อีกรอบ']],
  };
  // หนึ่งขั้นสอนเรื่องเดียว มีสองแบบ
  // look: ส่องของชิ้นเดียว t = ชื่อ, b = คืออะไร, d = ต้องทำอะไร อ่านแล้วกด NEXT
  // ลงมือทำ: t = ต้องทำอะไร, b = ทำแล้วได้อะไร, ok = ปุ่มที่เปิดให้ใช้, done = เสร็จเมื่อ, only = การ์ดที่ซื้อได้, n = ทำไปแล้วกี่ส่วน
  // at = กรอบที่ชี้ [กรอบ, ลูกศร] หรือฟังก์ชัน, tray = ต้องเปิดแท่นวางของ, book = ภาพสอนที่เปิดก่อนขั้นนี้ครั้งเดียว, out = ทำตอนจบขั้น
  const star = (S, id, n) => S.all().some(u => u !== S.vg && u.id === id && u.star >= n), own = S => S.all().length - 1, cp = (S, id) => S.all().filter(u => u !== S.vg && u.id === id).reduce((n, u) => n + 3 ** (u.star - 1), 0), H = FV.HUD;
  const built = (S, t) => S.blocks.filter(b => !b.city && b.r === t.E.round).length, has = (S, k) => S.rears.some(u => u.ord === k), box = (k, x) => (M, t) => t.at(k, x);
  const STEPS = {
    1: [
      { look: 1, t: 'ป้อมของเรา', b: 'ตัวเลขคือเลือดป้อม แพ้หนึ่งรอบป้อมเสียเลือด 1 หมดเมื่อไรแพ้ทั้งแมตช์', d: 'รักษาป้อมนี้ให้รอดจนจบ', at: H.FORT },
      { look: 1, t: 'ป้อมของ Mira', b: 'ชนะหนึ่งรอบ แวนการ์ดของเราจะบุกไปตีป้อมคู่แข่ง', d: 'ตีป้อมนี้ให้เลือดหมดก่อนเรา', at: H.FOE },
      { look: 1, t: 'รอบและเวลา', b: 'แต่ละรอบเริ่มจากช่วงจัดทีม แล้วค่อยสู้ หมดเวลาแล้วทีมจะล็อกเอง', d: 'จัดทีมให้เสร็จก่อนเวลาหมด บทเรียนนี้ไม่จับเวลา', at: H.TIME },
      { look: 1, t: 'ทอง', b: 'ใช้ซื้อการ์ด ซื้อ XP และรีเฟรชร้าน ได้เพิ่มรอบละ 5 ทอง', d: 'รอบนี้มี 8 ทอง ใช้ซื้อการ์ดทั้งหมด', at: H.GOLD, face: 'calm' },
      { t: 'ซื้อ Pip ใบแรก', b: 'คลิกที่การ์ด เลขมุมบนคือเกรด ไอคอนคือบทบาท ตัวเลข G คือราคา', at: H.SHOP, ok: ['buy'], done: S => cp(S, 'CI-01') >= 1, only: ['CI-01'] },
      { t: 'ซื้อ Pip อีก 2 ใบ', b: 'ชื่อเดียวกันครบ 3 ใบจะรวมเป็น 2 ดาวและแข็งขึ้นเอง', at: H.SHOP, ok: ['buy'], done: S => cp(S, 'CI-01') >= 3, only: ['CI-01'], n: S => [cp(S, 'CI-01') - 1, 2] },
      { t: 'ซื้อ 2 ใบที่เหลือ', b: 'โล่คือแทงก์ รับดาเมจแทนเพื่อน เป้าเล็งคือแครี่ ยิงไกล', at: H.SHOP, ok: ['buy'], done: S => own(S) >= 3, n: S => [own(S) - 1, 2] },
      { look: 1, t: 'ที่นั่งสำรอง', b: 'ตัวที่ซื้อมารอตรงนี้ก่อน มี 7 ที่ ตัวที่ยังนั่งอยู่จะไม่ลงสู้', d: 'เดี๋ยวเราจะลากตัวพวกนี้ลงสนาม', at: H.BENCH },
      { t: 'คลิกขวาที่ยูนิต 1 ตัว', b: 'ดูพลัง สกิล และบทบาทได้ทุกใบทุกตัว อ่านแล้วคลิกที่ว่างเพื่อปิด จอสัมผัสใช้กดค้าง', at: H.BENCH, ok: [], done: (S, t) => t.done.look && !FV.UI.zoomed() },
      { t: 'กด RIDE ขึ้นเกรด 1', b: 'แวนการ์ดคือหัวหน้าทีม ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด ไรด์ได้รอบละครั้ง', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed },
      { t: 'ลากช่างหมุดไปแถวหน้า', b: 'ตัวที่มีโล่คือแทงก์ ให้ศัตรูเจอก่อน ช่องที่เหมาะจะสว่างขึ้น', at: box('seat', 'CI-12'), ok: ['place'], done: S => S.rears.some(u => u.role === 'T'), book: 'place' },
      { look: 1, t: 'แท่นสูง', b: 'แครี่กับซัพพอร์ตขึ้นได้ ยิงไกลขึ้นและแรงขึ้น 15%', d: 'ลองวางแครี่บนแท่นในขั้นต่อไป', at: box('land', 'H') },
      { t: 'ลากอีก 2 ตัวลงสนาม', b: 'แครี่อยู่หลังแทงก์หรือบนแท่นสูง ซัพพอร์ตอยู่กลางทีม', at: H.BENCH, ok: ['place'], done: S => S.rears.length >= 3, n: S => [S.rears.filter(u => u.role !== 'T').length, 2] },
      { t: 'สั่งแครี่ให้ HOLD', b: 'คลิกขวาที่ผู้ให้สัญญาณบนสนาม แล้วเลือก HOLD เขาจะเฝ้าจุดนั้น ไม่เดินตามศัตรูออกไป', at: box('unit', 'R'), ok: ['order', 'place'], done: S => has(S, 'hold'), out: () => FV.UI.zoom(null) },
      { t: 'หมุนล้อเมาส์ซูมสนาม', b: 'ลากพื้นว่างเพื่อเลื่อนมุม กด 0 กลับมุมเดิม จอสัมผัสใช้สองนิ้ว', ok: ['zoom'], done: (S, t) => t.M.st.zt > 1.08 || t.M.st.zt < .95, out: M => M.st.zoomOff() },
      { t: 'กด BUILD', b: 'เปิดแท่นวางของ ใช้กั้นทางไม่ให้ศัตรูเดินตรงมาหาเรา', at: H.BUILD, ok: ['build'], done: (S, t) => t.M.bOn },
      { look: 1, tray: 1, t: 'แต้มก่อสร้าง', b: 'ใช้วางของ แยกจากทอง เริ่มมี 8 แต้ม ได้เพิ่มรอบละ 5', d: 'ใช้ได้เต็มที่ ไม่กระทบทองซื้อการ์ด', at: H.BP, face: 'calm' },
      { look: 1, tray: 1, t: 'ลังไม้', b: 'ใช้แค่ 1 แต้ม ทนน้อยที่สุด ถ่วงเวลาได้นิดเดียว', d: 'ใช้อุดช่องเล็ก ๆ ตอนแต้มเหลือน้อย', at: H.dev(0) },
      { look: 1, tray: 1, t: 'แบริเออร์คอนกรีต', b: 'ใช้ 3 แต้ม ทนที่สุดในห้าชิ้น', d: 'วางกลางทางที่ศัตรูต้องผ่าน', at: H.dev(4) },
      { tray: 1, t: 'วางของ 1 ชิ้นบนสนาม', b: 'ลากชิ้นที่ชอบไปลงช่องฝั่งเรา ศัตรูต้องอ้อมหรือพังก่อน ทีมเราไม่ตีของตัวเอง', at: () => [462, 736, 820, 340], ok: ['build', 'place'], done: (S, t) => built(S, t) > 0 },
      { tray: 1, t: 'ลากรถไปขวางเส้นแดง', b: 'เส้นแดงคือทางที่ศัตรูจะเดินมา ของทุกชิ้นฝั่งเราย้ายได้ไม่จำกัด', at: box('car'), ok: ['build', 'place'], done: (S, t) => t.M.moved > t.mv0 },
      { tray: 1, t: 'แตะของ แล้วกดลูกศร', b: 'หันได้ 4 ทิศ หรือกด Q เพื่อหันทีละทิศ', at: box('car'), ok: ['build', 'place'], done: (S, t) => t.done.turn, out: M => M.pickR(null) },
      { t: 'พร้อมแล้วกด READY', b: 'เริ่มสู้แล้วย้ายตัวไม่ได้ ยูนิตจะสู้เองตามคำสั่ง', at: H.READY, ok: ['ready', 'place', 'order'] },
    ],
    2: [
      { look: 1, t: 'ดอกเบี้ย', b: 'ทองที่เหลือตอนกด READY ทุก 10 ทอง รอบหน้าได้เพิ่มอีก 1', d: 'ดูช่องสีเหลือง เต็มกี่ช่องคือได้เพิ่มเท่านั้น', at: H.GOLD, book: 'gold' },
      { look: 1, t: 'เลเวลและ XP', b: 'เลเวลคือจำนวนยูนิตที่วางได้ ได้ XP ฟรีทุกรอบ', d: 'อยากวางเพิ่มเร็วขึ้นให้ซื้อ XP', at: H.LV, face: 'calm' },
      { t: 'กด BUY XP', b: 'จ่าย 4 ทองได้ 4 XP พอเลเวลขึ้นจะวางได้เพิ่มอีก 1 ตัว', at: H.XP, ok: ['xp'], done: (S, t) => t.done.xp },
      { t: 'กด REFRESH', b: 'จ่าย 2 ทองเพื่อสุ่มการ์ดชุดใหม่ทั้ง 5 ใบ', at: H.ROLL, ok: ['roll'], done: (S, t) => t.done.roll },
      { t: 'กดรูปกุญแจ LOCK', b: 'เก็บการ์ดชุดนี้ไว้ถึงรอบหน้า ใช้ตอนอยากได้แต่ทองไม่พอ ไม่เสียทอง', at: H.LOCK, ok: [], done: S => S.lock },
      { t: 'กด COMBO', b: 'ตัวที่ควรตามหาตามแผน ตัวสว่างคือมีแล้ว ตัวมืดคือยังขาด', at: H.COMBO, ok: ['combo'], done: (S, t) => t.M.comboOn, book: 'combo' },
      { t: 'ซื้อช่างหมุด 2 ใบ', b: 'รวมกับตัวบนสนามครบ 3 ใบ ตัวนั้นจะอัปเป็น 2 ดาวทันที', at: H.SHOP, ok: ['buy'], done: S => star(S, 'CI-12', 2), only: ['CI-12'], n: S => [star(S, 'CI-12', 2) ? 2 : cp(S, 'CI-12') - 1, 2] },
      { t: 'ซื้อต้นเสียง 1 ใบ', b: 'ซัพพอร์ตอีกตัว ช่วยฟื้นเลือดและเติมมานาให้แครี่', at: H.SHOP, ok: ['buy'], done: S => cp(S, 'CI-15') >= 1, only: ['CI-15'] },
      { t: 'กด RIDE ขึ้นเกรด 2', b: 'เกรดสูงขึ้น บุกป้อมแรงขึ้น และวางยูนิตเกรด 2 ได้', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed },
      { t: 'ลากต้นเสียงลงสนาม', b: 'ยืนกลางทีม ห่างเพื่อนไม่เกิน 3 ช่องจึงจะช่วยถึง', at: box('seat', 'CI-15'), ok: ['place'], done: S => S.rears.length >= 4, book: 'miss' },
      { look: 1, t: 'โบนัสทีม', b: 'บทบาทเดียวกันครบ 2 หรือ 4 ตัวได้โบนัสทั้งทีม ตัวที่สว่างคือเปิดแล้ว', d: 'คลิกที่ไอคอนได้ทุกเมื่อเพื่ออ่านโบนัส', at: () => [0, 84, 120, 168], book: 'roles' },
      { t: 'สั่งช่างหมุดให้ ALL IN', b: 'คลิกขวาที่ช่างหมุด แล้วเลือก ALL IN เขาจะพุ่งไปเปิดทางก่อน ไม่ถอยจนกว่าจะล้ม', at: box('unit', 'T'), ok: ['order', 'place'], done: S => has(S, 'die'), out: () => FV.UI.zoom(null) },
      { t: 'กด HAND', b: 'เปิดดูการ์ดในมือ รอบนี้ได้มา 3 ใบ', at: H.HAND, ok: [], done: (S, t) => t.M.handOpen },
      { look: 1, t: 'การ์ดในมือ', b: 'ใช้กันตอนป้อมโดนบุก รวมเลขโล่ให้ถึงพลังที่บุกมา โซลกับ CB ใช้จ่ายค่าสกิล', d: 'เก็บไว้ให้พอกัน รอบนี้ Mira จะบุกแรง', at: box('hand'), out: M => { M.handOpen = false; M.dirty.ride = M.dirty.hand = true }, face: 'angry' },
      { look: 1, t: 'ถังน้ำมัน', b: 'แตกแล้วระเบิดใส่ทุกอย่างรอบตัว ทั้งฝั่งเราและศัตรู', d: 'อย่าให้ทีมเรายืนใกล้', at: box('land', 'oil') },
      { t: 'กด BUILD อีกครั้ง', b: 'รอบนี้ได้แต้มเพิ่ม 5 มาดูของอีกสามชิ้น', at: H.BUILD, ok: ['build'], done: (S, t) => t.M.bOn },
      { look: 1, tray: 1, t: 'กองยาง', b: 'ใช้ 2 แต้ม โดนยิงไกลเสียหายแค่ครึ่งเดียว', d: 'ใช้บังทางตรงหน้าตัวยิงของศัตรู', at: H.dev(1) },
      { look: 1, tray: 1, t: 'กระสอบทราย', b: 'ใช้ 2 แต้ม เพื่อนที่อยู่ติดกันโดนยิงเบาลง 30%', d: 'วางติดหน้าแทงก์หรือแครี่', at: H.dev(2) },
      { look: 1, tray: 1, t: 'ถังน้ำมันของเรา', b: 'ใช้ 2 แต้ม แตกแล้วระเบิดรอบตัว 2 ช่อง', d: 'วางขวางทางศัตรู ใครมาพังก็โดนระเบิดเอง ให้ห่างทีมเรา', at: H.dev(3), face: 'angry' },
      { tray: 1, t: 'วางเพิ่ม 1 ชิ้น', b: 'เลือกชิ้นที่เข้ากับทีม วางผิดให้ลากลงแถบล่างเพื่อเก็บคืน', at: () => [462, 736, 820, 340], ok: ['build', 'place'], done: (S, t) => built(S, t) > 0 },
      { t: 'ลากธงไปทางที่จะบุก', b: 'เส้นฟ้าคือทางบุกของเรา ตัวที่เดินอิสระจะผ่านธงก่อน แตะธงเพื่อยกเลิก', at: box('flag'), ok: ['flag', 'build', 'place'], done: S => !!S.way },
      { t: 'กด READY', b: 'รอบนี้ Mira แรงกว่า เตรียมใช้การ์ดในมือกันป้อม', at: H.READY, ok: ['ready', 'place', 'order'] },
    ],
    3: [
      { t: 'กด RIDE เป็น Rook', b: 'เกรด 3 เปิด Drive ได้ 2 ใบ และใช้สกิลประจำเด็คได้', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed },
      { look: 1, t: 'สกิล IGNITION', b: 'สกิลของ Rook จ่าย CB 1 เรียกเพื่อนที่ล้มกลับมาสู้ ใช้ได้รอบละครั้ง', d: 'ตอนสู้ พอเพื่อนล้มแล้วกด R', at: H.VG },
      { look: 1, t: 'น้ำขังและโคลน', b: 'ใครเดินผ่านจะช้าลงเกือบครึ่ง', d: 'ลากไปขวางทางศัตรู ให้แครี่ยิงได้นานขึ้น', at: box('land', 'W'), face: 'calm' },
      { look: 1, t: 'รางไฟฟ้า', b: 'เตือนก่อน 1 วินาที แล้วทำดาเมจทุกตัวที่ยืนอยู่', d: 'อย่าวางทีมบนราง ลากไปไว้หน้าศัตรูแทน', at: box('land', 'E'), face: 'angry' },
      { t: 'ซื้อการ์ด 1 ใบ', b: 'เลือกใบไหนก็ได้ ป้าย COMBO คือตัวในแผน', at: H.SHOP, ok: ['buy'], done: (S, t) => t.done.buy },
      { t: 'ขายยูนิต 1 ตัว', b: 'ลากไปปล่อยที่แถบร้าน หรือชี้ที่ตัวแล้วกด E ได้ทองคืน', at: H.BENCH, ok: ['sell'], done: (S, t) => t.done.sell },
      { t: 'จัดทีมเอง แล้วกด READY', b: 'ใช้ได้ทุกอย่างที่เรียนมา ลองเปลี่ยนคำสั่งยูนิตดูด้วย', at: H.READY, ok: ['all'] },
    ],
  };
  // แถบบาง ๆ ตอนสู้ [เริ่มวินาทีที่, หัวข้อ, คำอธิบาย] ทีละเรื่อง ไม่หยุดเกม
  const FIGHT = {
    1: [[.5, 'ยูนิตสู้เองแล้ว', 'หมุนล้อเมาส์เพื่อซูม ลากพื้นว่างเพื่อเลื่อนมุม'], [8, 'หลอดเขียวคือเลือด หลอดฟ้าคือมานา', 'มานาเต็มแล้วยูนิตใช้สกิลเอง'], [15, 'แถบกลางบนคือเลือดรวมของสองทีม', 'ยูนิตหมดสนามเมื่อไร แวนการ์ดจะออกมาสู้เอง'], [22]],
    2: [[.5, 'ช่างหมุดพุ่งออกไปก่อนตามคำสั่ง', 'คลิกขวาที่ตัวไหนก็ได้เพื่อดูข้อมูลระหว่างสู้'], [7, 'มีของตกบนสนาม', 'ตัวที่ว่างจะวิ่งไปเก็บเอง เหรียญได้ทอง กล่องได้การ์ด ตัวที่สั่ง HOLD จะไม่ไป'], [15]],
  };
  // ทีมของ Mira ในแต่ละรอบ [การ์ด, ดาว, คอลัมน์, แถว] ถ้าช่องนั้นไม่ว่างจะขยับไปช่องใกล้สุด
  const FOE = { 1: [['TI-01', 1, 6, 4]], 2: [['TI-12', 3, 6, 3], ['TI-26', 3, 6, 5], ['TI-23', 3, 7, 6], ['TI-09', 3, 3, 4], ['TI-30', 2, 4, 2]], 3: [['TI-12', 2, 6, 3], ['TI-26', 2, 6, 5], ['TI-23', 1, 7, 6], ['TI-09', 1, 3, 4]] };

  FV.Tutor = class {
    constructor(M) {
      this.M = M; this.done = {}; this.i = 0; const E = this.E = M.E, [me, op] = E.sides; this.me = me; this.op = op; this.seen = {}; M.mode = 'intro'; M.next = () => { const s = this.step(), k = s && s.ok && s.ok[0] || ''; if (k !== 'buy') return { k: k === 'all' ? 'ready' : k }; return { k, i: me.shop.findIndex(id => id && FV.CARDS[id].cost <= me.gold && (!s.only || s.only.includes(id))) } };
      me.dmg.push({ id: 'CI-18', up: true }); op.dmg.push({ id: 'TI-18', up: false }, { id: 'TI-19', up: false }); op.deck = op.deck.filter(id => !FV.CARDS[id].trig); op.hand = [];
      const wrap = (o, k, f) => { const g = o[k].bind(o); o[k] = (...a) => f(g, ...a) }, no = 'ทำตามขั้นที่กรอบเหลืองบอกก่อนนะ', deny = () => { M.err(no); return false };
      wrap(E, 'startPrep', g => { g(); this.setup(E.round) });
      wrap(E, 'buy', (g, S, i) => { if (S !== me) return g(S, i); const s = this.step(), w = s && s.only; if (!this.can('buy') || w && S.shop[i] && !w.includes(S.shop[i])) return no; const r = g(S, i); if (!r) this.done.buy = 1; return r });
      wrap(E, 'ride', (g, S) => S !== me || this.can('ride') ? g(S) : deny()); wrap(E, 'sell', (g, S, u) => { if (S !== me) return g(S, u); if (!this.can('sell')) return deny(); const r = g(S, u); if (r !== false) { this.done.sell = 1; M.dirty.coach = true } return r }); wrap(E, 'order', (g, S, u, k) => S !== me || this.can('order') ? g(S, u, k) : no); wrap(M, 'turnB', (g, ...a) => { const r = g(...a); this.done.turn = 1; M.dirty.coach = true; return r }); M.looked = () => { this.done.look = 1; M.dirty.coach = true };
      wrap(E, 'place', (g, S, u, w) => S !== me || this.can(w.vg ? 'ridewith' : 'place') ? g(S, u, w) : no);
      wrap(M, 'hitF', (g, ...a) => this.can('flag') ? g(...a) : false); wrap(M, 'keyR', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'grabB', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'openBuild', (g, on, ...a) => on && !this.force && !this.can('build') ? deny() : g(on, ...a)); wrap(M, 'xp', g => { if (!this.can('xp')) return deny(); const n = me.gold; g(); if (me.gold < n) this.done.xp = 1 }); wrap(M, 'reroll', g => { if (!this.can('roll')) return deny(); const n = me.gold; g(); if (me.gold < n) { this.done.roll = 1; if (E.round === 2) this.stock(['CI-12', 'CI-15', 'CI-12', 'CI-08', 'CI-03']) } });
      wrap(M, 'ready', g => { if (M.mode === 'prep' && !M.hold && !this.can('ready')) return deny(); if (M.mode === 'prep' && !M.hold && me.rears.length < (E.round < 3 ? 3 : 1)) { M.err('วางยูนิตลงสนามก่อนนะ'); return } return g() });
      wrap(M, 'prep', g => { g(); this.free(); const r = E.round; this.open(r) });
      wrap(M, 'battle', (g, s) => { g(s); if (E.round >= 3) me.dmg[0].up = true });
      // รอบ 3 ให้มีเพื่อนล้มแน่ ๆ หนึ่งตัว จะได้ลองใช้ IGNITION
      wrap(E, 'wound', (g, S, a, t, v, ...z) => g(S, a, t, S === op && E.round >= 3 && !this.fell && !me.ignited ? v * 2.5 : v, ...z));
      M.coach = () => this.draw(); M.bcoach = () => this.fight(); wrap(M, 'frame', (g, d) => { g(d); if (!M.dead && this.can('zoom') && this.step().done && this.step().done(me, this)) M.dirty.coach = true });
      wrap(M, 'on', (g, t, d) => { g(t, d); this.on(t, d) });
      wrap(M, 'stage', async (g, n, x) => { if (n === 'windup') this.rig(x); if (n === 'windup' && !this.seen[x.S === me ? 'siege' : 'def']) { this.seen[x.S === me ? 'siege' : 'def'] = 1; const p = x.S === me ? ['แวนการ์ดเรากำลังบุกป้อม Mira', 'การ์ด Drive ที่เปิดจะเข้ามือเรา ถ้าเจอทริกเกอร์จะแรงขึ้นอีก'] : ['ยูนิตเราหมดสนามแล้ว', 'แวนการ์ดของ Mira กำลังบุกป้อมเรา เตรียมใช้การ์ดในมือกัน']; M.coachL.innerHTML = ''; M.tip(M.coachL, ...p) } return g(n, x) });
      wrap(M, 'guard', async (g, S, x) => { if (S !== me) return g(S, x); const p = g(S, x), o = D.layer(M.over, 'in-f'); this.box(o, 1268, 348, 'เลือกการ์ดให้โล่ถึง ' + x.need(), 'การ์ดที่ใช้จะหมดไป หรือกด NO GUARD ยอมเสียเลือด 1', 580); const r = await p; o.remove(); return r });
    }
    list() { return STEPS[Math.min(3, this.E.round)] || [] }
    step() { return this.list()[this.i] }
    can(k) { const s = this.step(); return !!s && !!s.ok && (s.ok.includes(k) || s.ok.includes('all')) }
    // รอบสอนไม่จับเวลา
    free() { this.M.free = true }
    stock(a) { this.me.shop = a.slice(); this.M.redraw() }
    setup(r) {
      const { me, op, E } = this; this.i = 0; this.fast = false; this.done = {}; me.lock = false; this.mv0 = this.M.moved || 0; this.thaw(); op.hand = []; op.field.fill(null); op.bench.fill(null); for (const [id, st, c, l] of FOE[Math.min(3, r)]) { const u = E.unit(op, id, st), at = [...op.field.keys()].filter(i => !op.field[i] && !E.slotWhy(op, u, i) && E.terrOf(op, i % 10, i / 10 | 0) !== 'E').sort((a, b) => Math.hypot(a % 10 - c, (a / 10 | 0) - l) - Math.hypot(b % 10 - c, (b / 10 | 0) - l))[0]; u.placed = true; op.field[at] = u }
      if (r === 1) { me.gold = 8; this.stock(['CI-01', 'CI-01', 'CI-01', 'CI-12', 'CI-09']) } if (r === 2) { me.gold = Math.max(me.gold, 14); this.stock(['CI-03', 'CI-16', 'CI-08', 'CI-03', 'CI-16']); me.hand.push('CI-35', 'CI-07', 'CI-10') }
      if (r >= 3) { me.gold = Math.max(me.gold, 10); this.stock(['CI-05', 'CI-15', 'CI-23', 'CI-09', 'CI-29']); while (me.dmg.length > 2) me.dmg.pop() }
    }
    rig(x) { const { me, op } = this; if (x.S === me && !this.seen.siege) me.deck.push('CI-35'); if (x.S === op) me.deck.push('CI-18') }
    async open(r) { await this.talk(TALK[r] || TALK.more) }
    // เปิดสมุดภาพ เกมหยุดรอจนปิด
    async book(k) { const { M } = this; this.seen[k] = 1; M.paused = true; await FV.Screens.guide('CI', [k]); if (!M.dead) M.redraw() }
    async talk(lines) { this.M.o.mid = lines; await this.M.mateScene(null); this.M.o.mid = null; this.M.redraw() }
    // เพื่อนล้มแล้ว: เวลาเดินช้าลงให้มีจังหวะกดสกิล การสู้ไม่หยุด
    freeze() { this.ice = true; this.M.slow = .25; this.M.coachL.innerHTML = ''; this.iceL = this.M.tip(this.M.coachL, 'เพื่อนล้มแล้ว กด R ใช้ IGNITION', 'จ่าย CB 1 เรียกตัวที่แข็งที่สุดกลับมาสู้ ใช้ได้รอบละครั้ง', { at: [130, 982, 242, 58], pt: [378, 1011, 'l'] }) }
    thaw() { this.M.slow = 0; if (!this.ice) return; this.ice = false; if (this.iceL) this.iceL.remove() }
    on(t, d) {
      const { E, me, op } = this; if (E.phase !== 'battle' || E.round < 3) return;
      if (t === 'retire' && d.u.S === me) this.fell = 1;
      if (t === 'retire' && d.u.S === me && me.live.length && op.live.length && !me.ignited && !this.ice && E.canAct(me)) this.freeze();
      if (t === 'ignite' && d.S === me) { this.thaw(); for (const u of op.live) u.hurt = Math.max(u.hurt, E.max(u) * .55); for (const u of me.live) E.buff(u, 3000) }
    }
    box(o, x, y, a, b, w = 640) { poly(o, [x + 16, y, x + w, y, x + w - 16, y + 92, x, y + 92], 'yellow'); T(o, a, { f: 'TH', s: 26, c: 'ink', x: x + 34, y: y + 7 }); T(o, b, { f: 'BB', s: 20, lh: 28, c: 'ink', x: x + 32, y: y + 50, w: w - 50 }) }
    // กรอบของสิ่งที่อยู่บนสนาม: รถ พื้นพิเศษ ธง ยูนิต ที่นั่ง และการ์ดในมือ ไม่มีของนั้นคืนค่า null
    at(k, x) {
      const { M, me } = this, st = M.st, pr = st.props, B = (a, b, m = 0) => [Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m, Math.abs(b.x - a.x) + m * 2, Math.abs(b.y - a.y) + m * 2];
      if (k === 'hand') { const n = me.hand.length, w = Math.max(430, 150 + Math.min(112, 760 / Math.max(1, n - 1)) * Math.max(0, n - 1)); return [1702 - w, 306, w + 14, 236] }
      if (k === 'flag') { const O = M.pathO, b = O && O.flag.box(); return b ? [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0] : null }
      if (k === 'seat') { const u = me.bench.find(u => u && u.id === x), e = u && M.benchEl(u); return e ? [e.offsetLeft - 6, 796, 124, 106] : FV.HUD.BENCH[0] }
      if (k === 'unit') { const u = me.rears.find(u => u.role === x), a = u && st.actor(u); if (!a) return FV.HUD.BENCH[0]; const p = st.head(a), q = st.project(a.pos); return [q.x - 62, p.y - 8, 124, q.y - p.y + 26] }
      const L = me.blocks.filter(b => b.hp > 0 && (k === 'car' ? b.k === 'car' || b.k === 'house' : x === 'oil' ? b.k === 'oil' && b.city : FV.KIND[b.k].land === x)).map(b => pr && pr.of(b)).filter(Boolean).sort((a, b) => (b.b.k === 'car') - (a.b.k === 'car') || b.b.w * b.b.h - a.b.w * a.b.h || Math.abs(a.z) - Math.abs(b.z)), o = L[0]; if (!o) return null;
      return B(st.project(FV.V(o.x - o.b.w * .75, k === 'car' || x === 'oil' ? 1.4 : .2, o.z - o.b.h * .75)), st.project(FV.V(o.x + o.b.w * .75, .05, o.z + o.b.h * .75)), 8);
    }
    aim(q) { const { M } = this, f = q.at, a = !f ? null : typeof f === 'function' ? [f(M, this)] : f; return a && a[0] ? a : null }
    // ไปขั้นถัดไป ทำสำเร็จเองจะขึ้นแถบเหลืองสั้น ๆ ก่อน
    next(q, ok) { const { M } = this; this.i++; if (q.out) q.out(M); for (const k of ['ride', 'bench', 'shop', 'econ', 'build', 'left', 'coach']) M.dirty[k] = true; if (!ok) return; FV.Sfx.buy(); this.wait = true; M.coachL.style.display = ''; M.coachL.innerHTML = ''; M.good(M.coachL, 'เรียบร้อย'); setTimeout(() => { this.wait = false; if (!M.dead) M.dirty.coach = true }, 750) }
    draw() {
      const { M, me } = this, s = M.coachL; if (M.mode !== 'prep' || this.spot || this.wait) return; if (M.hold) { s.innerHTML = ''; return } let q = this.step(); while (q && q.look && (this.fast || !this.aim(q))) { this.next(q); q = this.step() } s.innerHTML = ''; if (!q) return;
      if (q.done && q.done(me, this)) return this.next(q, 1); if (M.paused) return;
      if (q.book && !this.seen[q.book]) { if (!this.fast) return void this.book(q.book); this.seen[q.book] = 1 }
      if (q.tray ? !M.bOn : M.bOn && !(q.ok || []).includes('build') && !(q.ok || []).includes('ready') && !(q.ok || []).includes('all')) { this.force = q.tray; M.openBuild(!!q.tray); this.force = false }
      const a = this.aim(q), n = this.list().length; if (q.look) return this.show(q, a[0], n); M.tip(s, q.t, q.b, { step: `${this.i + 1}/${n}`, at: a && a[0], pt: a && a[1], cnt: q.n && q.n(me, this) });
    }
    // ขั้นแบบส่องดู เกมหยุดรับคำสั่งจนกด NEXT
    show(q, at, n) {
      const { M } = this; FV.UI.zoom(null); FV.UI.peek(null); M.hold++; const end = skip => { if (!this.spot) return; M.keys = null; this.spot.remove(); this.spot = null; M.hold--; if (skip) this.fast = true; this.next(q); if (skip) M.toast('ข้ามคำอธิบายของรอบนี้แล้ว ทำตามกรอบเหลืองได้เลย', 2600) };
      this.spot = M.spotOn(M.over, { at, a: q.t, b: q.b, d: q.d, face: q.face, i: this.i + 1, n, go: () => end(), skip: () => end(1) }); FV.Sfx.ui(1); M.keys = e => { if (e.code === 'Space' || e.code === 'Enter') end(); else if (e.code === 'Escape') end(1) };
    }
    // แถบบอกระหว่างสู้ เปลี่ยนตามเวลาในรอบ
    fight() { const { M, E } = this, L = E.phase === 'battle' && !M.hold && FIGHT[E.round]; if (!L) return; const i = L.filter(q => q[0] <= E.clock).length - 1, k = E.round + ':' + i; if (k === this.fk) return; this.fk = k; if (i < 0) return; M.coachL.innerHTML = ''; const [, a, b] = L[i]; if (a) M.tip(M.coachL, a, b) }
  };
})();
