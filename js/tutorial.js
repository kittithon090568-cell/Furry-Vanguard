// โหมดสอนเล่นแบบจับมือ: แมตช์จริง 4 รอบกับ Mira มีมือทำให้ดูทุกขั้น เปิดปุ่มให้ใช้ทีละอย่างตามบทเรียน
// ครอบเมธอดของแมตช์ไว้ข้างนอก ตัวเกมหลักไม่ต้องรู้จักโหมดนี้
(function () {
  const FV = window.FV, D = FV.D, { poly, T } = D;
  FV.DUELS.tutorial = { tut: true, use: 'CI', en: 'MIRA', th: 'Mira', deck: 'TI', place: 'station', lose: 'mira-happy', won: 'จบบทเรียนแล้ว พร้อมลงแข่งจริง', lost: 'แพ้ก็เรียนต่อได้ ลองอีกครั้งนะ', rule: { life: 4, plain: 1 } };

  const TALK = {
    1: [['mira', 'happy', 'ยินดีต้อนรับขึ้นขบวน! วันนี้ฉันสอนเอง เล่นจริงกันเลยสี่รอบ'], ['mira', 'calm', 'เห็นมือสีขาวชี้ตรงไหน ทำตามตรงนั้นได้เลย ตัวไหนวางช่องไหนฉันบอกให้หมด'], ['hero', 'calm', 'แล้วชนะกันยังไงล่ะ'], ['mira', 'happy', 'ทีมที่ล้มหมดก่อนโดนบุกป้อม ป้อมใครเลือดหมดก่อนก็แพ้ รอบแรกมาวางทีมกับอ่านการ์ดให้เป็นกัน']],
    2: [['mira', 'happy', 'วางทีมเป็นแล้ว รอบนี้เรื่องคอมโบ ตัวที่เข้ากันอยู่ด้วยกันแล้วแข็งขึ้นทั้งทีม'], ['hero', 'calm', 'แปลว่าไม่ต้องหาตัวแพงที่สุด แต่หาตัวที่เข้ากัน'], ['mira', 'angry', 'ถูกต้อง! แต่รอบนี้ฉันเอาจริงนะ เตรียมการ์ดในมือไว้กันป้อมด้วยล่ะ']],
    3: [['hero', 'shocked', 'เมื่อกี้แรงมาก...'], ['mira', 'shy', 'ขอโทษที แต่จำไว้นะ ป้อมเสียเลือดหนึ่งครั้ง เราได้ CB หนึ่งไว้จ่ายค่าสกิล'], ['mira', 'happy', 'รอบนี้ไรด์เป็น Rook แล้วใช้สนามให้เป็นอาวุธ ของทุกชิ้นฝั่งเราย้ายได้หมดเลย']],
    4: [['mira', 'calm', 'บทสุดท้ายแล้ว คอมโบสกิลของ Cinder ชื่อ REIGNITE'], ['mira', 'happy', 'กดสกิลครั้งเดียว เพื่อนที่ล้มลุกขึ้นมา แล้วอีกสามตัวทำงานต่อกันเป็นโดมิโน']],
    more: [['mira', 'happy', 'ยังไม่จบ! ฉันซ่อมป้อมให้แล้ว ลองจัดทีมเองอีกรอบ']],
  };
  // หนึ่งขั้นสอนเรื่องเดียว มีสองแบบ
  // look: ส่องของชิ้นเดียว t = ชื่อ, b = คืออะไร, d = ต้องทำอะไร อ่านแล้วกด NEXT  card = การ์ดใบใหญ่ที่ส่องบางส่วน, fig = ตัวเลขประกอบ
  // ลงมือทำ: t = ต้องทำอะไร, b = ทำแล้วได้อะไร, ok = ปุ่มที่เปิดให้ใช้, done = เสร็จเมื่อ, only = การ์ดที่ซื้อได้, n = ทำไปแล้วกี่ส่วน, yes = คำบอกตอนทำสำเร็จ
  // put = จับมือวาง: การ์ดใบนี้ต้องลงช่องที่เกมเลือกให้, dev = ของชิ้นนี้ต้องลงช่องที่เกมเลือกให้, ord = คำสั่งที่ต้องกด, hand = ท่าของมือ
  // at = กรอบที่ชี้ [กรอบ, ลูกศร] หรือฟังก์ชัน, tray = ต้องเปิดแท่นวางของ, book = ภาพสอนที่เปิดก่อนขั้นนี้ครั้งเดียว, out = ทำตอนจบขั้น
  const star = (S, id, n) => S.all().some(u => u !== S.vg && u.id === id && u.star >= n), own = S => S.all().length - 1, cp = (S, id) => S.all().filter(u => u !== S.vg && u.id === id).reduce((n, u) => n + 3 ** (u.star - 1), 0), H = FV.HUD;
  const on = (S, id) => S.rears.some(u => u.id === id), who = (S, id) => S.rears.find(u => u.id === id) || S.bench.find(u => u && u.id === id), has = (S, id, k) => S.rears.some(u => u.id === id && u.ord === k), box = (k, x) => (M, t) => t.at(k, x), N = v => Math.round(v).toLocaleString('en-US');
  const PIP = 'CI-01', FLINT = 'CI-03', PIN = 'CI-12', SIG = 'CI-09', VOICE = 'CI-15', HORN = 'CI-23', KNIFE = 'CI-29';
  // ซื้อการ์ดใบที่ชี้, วางตัวที่ชี้ลงช่องที่ชี้, ส่องส่วนหนึ่งของการ์ด, สั่งยูนิต
  const buy = (id, t, b, o = {}) => ({ t, b, at: box('shop', id), ok: ['buy'], only: [id], done: S => cp(S, id) >= 1, ...o });
  const put = (id, t, b, o) => ({ t, b, at: box('seat', id), ok: ['place'], done: S => on(S, id), ...o, put: { id, ...o.put } });
  const card = (id, part, t, b, d, o = {}) => ({ look: 1, card: id, at: () => { const p = FV.Match.PART[part]; return [FV.Match.CARDX + p[0], FV.Match.CARDY + p[1], p[2], p[3]] }, t, b, d, ...o });
  const order = (id, k, t, b, o = {}) => ({ t, b, at: (M, q) => q.ordAt(id, k), ok: ['order'], ord: k, hand: M => FV.UI.zoomed() ? 'tap' : 'right', done: S => has(S, id, k), out: () => FV.UI.zoom(null), ...o });
  const num = (id, L) => (M, t) => { const u = who(t.me, id), E = M.E, R = FV.ROLE[u.role], p = E.power(u); return L({ u, R, p, hp: p * R.hp, hit: Math.round(p * R.atk / 100) * 100 }) };
  const STEPS = {
    // ---------- รอบ 1: วางทีมและอ่านการ์ด
    1: [
      { look: 1, t: 'ป้อมของเรา', b: 'ตัวเลขคือเลือดป้อม แพ้หนึ่งรอบเสียเลือด 1', d: 'อย่าให้เลขนี้หมดก่อนคู่แข่ง', at: H.FORT },
      { look: 1, t: 'ป้อมของ Mira', b: 'ชนะหนึ่งรอบ แวนการ์ดของเราจะบุกไปตีป้อมนี้', d: 'ตีให้หมดก่อนเรา แค่นี้ก็ชนะ', at: H.FOE },
      { look: 1, t: 'ทอง', b: 'ใช้ซื้อการ์ด ได้เพิ่มรอบละ 5 ทอง เลขบนการ์ดคือราคา', d: 'รอบนี้มี 8 ทอง มาซื้อทีมชุดแรกกัน', at: H.GOLD, face: 'calm' },
      buy(PIP, 'ซื้อ Pip', 'คลิกการ์ดที่มือชี้ ตัวที่ซื้อจะไปรอที่แถวที่นั่งด้านล่าง'),
      buy(PIP, 'ซื้อ Pip อีก 2 ใบ', 'ชื่อเดียวกันครบ 3 ใบจะรวมร่างเป็นตัวเดียวที่แข็งขึ้น', { done: S => cp(S, PIP) >= 3, n: S => [cp(S, PIP) - 1, 2], yes: 'รวมดาวแล้ว' }),
      { look: 1, t: 'Pip 2 ดาว', b: 'ได้คอมโบแรกแล้ว คือรวมดาว ยิ่งดาวเยอะ เลือดยิ่งเยอะและตียิ่งแรง', d: 'เห็นชื่อซ้ำในร้านให้เก็บไว้รวม', at: box('seat', PIP), fig: num(PIP, q => [['พลัง 1 ดาว', N(q.p - FV.CFG.starPow), '#6B6875'], ['พลัง 2 ดาว', N(q.p)]]) },
      buy(PIN, 'ซื้อช่างหมุด', 'ไอคอนรูปโล่คือแทงก์ เลือดเยอะ ไว้ยืนรับแทนเพื่อน'),
      buy(SIG, 'ซื้อผู้ให้สัญญาณ', 'ไอคอนเป้าเล็งคือแครี่ ยิงไกล เป็นตัวทำดาเมจหลัก'),
      { t: 'กด RIDE ขึ้นเกรด 1', b: 'แวนการ์ดคือหัวหน้าทีม ต้องเกรด 1 ก่อน ยูนิตเกรด 1 จึงลงสนามได้', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed },
      put(PIN, 'ลากช่างหมุดไปช่องเหลือง', 'แทงก์ยืนหน้าสุด ศัตรูจะเจอตัวนี้ก่อน เพื่อนข้างหลังจึงปลอดภัย', { put: { near: [7, 4] }, yes: 'แทงก์อยู่หน้าแล้ว' }),
      put(SIG, 'ลากผู้ให้สัญญาณขึ้นแท่นสูง', 'แครี่ยืนหลังแทงก์ บนแท่นสูงยิงไกลขึ้นและแรงขึ้น 15%', { put: { near: [4, 4], land: 'H' }, yes: 'แครี่ยิงได้จากข้างหลัง' }),
      put(PIP, 'ลาก Pip ไปตรงกลางทีม', 'ซัพพอร์ตช่วยเพื่อนได้ในระยะ 3 ช่อง ตรงนี้ถึงทั้งแทงก์และแครี่', { put: { mid: [PIN, SIG] }, yes: 'ช่วยถึงทั้งสองตัว' }),
      { look: 1, t: 'โบนัสเด็ค CINDER', b: 'คอมโบที่สอง มีตัวชื่อไม่ซ้ำกันบนสนามครบ 3 ชื่อ บรรทัดโบนัสบนการ์ดทุกใบเริ่มทำงาน', d: 'วางให้ครบ 3 ชื่อทุกรอบ', at: box('chip', 'ทีม') },
      { t: 'คลิกขวาที่ช่างหมุด', b: 'เปิดการ์ดใบใหญ่ ดูได้ทุกตัวทุกเวลา จอสัมผัสใช้กดค้าง', at: box('unit', 'T'), ok: [], hand: 'right', done: () => FV.UI.zoomed(), yes: 'มาอ่านทีละส่วนกัน' },
      card(PIN, 'grade', 'เกรด', 'ลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด เกรดสูงพลังมากกว่า', 'แวนการ์ดเราเกรด 1 จึงใช้ใบเกรด 0 และ 1 ได้'),
      card(PIN, 'power', 'พลัง', 'เลขสำคัญที่สุดบนการ์ด ใช้คิดทั้งเลือดและแรงตี ตัวนี้เป็นแทงก์ พลังจึงไปที่เลือดมากกว่า', 'เทียบสองตัวให้ดูเลขนี้ก่อน', { fig: num(PIN, q => [['พลัง', N(q.p), '#6B6875'], ['เลือด', N(q.hp), '#15804A'], ['ตีครั้งละ', N(q.hit), '#D0311A']]) }),
      card(PIN, 'role', 'สกิลประจำบทบาท', 'ตีหรือโดนตีจะได้มานา คือหลอดฟ้าใต้หลอดเลือด เต็มแล้วใช้สกิลนี้เอง', 'ไม่ต้องกด แค่วางให้ถูกที่', { book: 'power', after: 'skill' }),
      card(PIN, 'skill', 'ความสามารถเฉพาะใบ', 'บอกว่าใบนี้ทำอะไรได้ และทำเมื่อไร ป้ายทางขวาบอกว่าทำตอนไหนและต้องจ่ายอะไร', 'ใบชื่อเดียวกันมีข้อความเหมือนกันทุกใบ', { face: 'calm' }),
      card(PIN, 'bonus', 'บรรทัดโบนัส', 'ทำงานเมื่อโบนัสเด็คเปิด ตอนนี้ครบ 3 ชื่อแล้ว ช่องทางขวาคือค่าของ 1, 2 และ 3 ดาว', 'เลือกตัวที่บรรทัดนี้ช่วยกันได้'),
      { t: 'กด READY เริ่มสู้', b: 'ยูนิตจะสู้เองทั้งหมด เราดูว่าใครล้มก่อนแล้วค่อยแก้รอบหน้า', at: H.READY, ok: ['ready', 'order'] },
    ],
    // ---------- รอบ 2: คอมโบบทบาท ทอง และคำสั่ง
    2: [
      { look: 1, t: 'ดอกเบี้ย', b: 'ทองที่เหลือตอนกด READY ทุก 10 ทอง รอบหน้าได้เพิ่มอีก 1', d: 'ช่องเหลืองเต็มกี่ช่อง ได้เพิ่มเท่านั้น', at: H.GOLD, book: 'gold' },
      { look: 1, t: 'เลเวล', b: 'เลเวลคือจำนวนยูนิตที่วางได้ ได้ XP ฟรีทุกรอบ', d: 'อยากวางเพิ่มเร็วขึ้นให้ซื้อ XP', at: H.LV, face: 'calm' },
      { t: 'กด BUY XP', b: 'จ่าย 4 ทองได้ 4 XP เลเวลขึ้นแล้ววางเพิ่มได้อีก 1 ตัว', at: H.XP, ok: ['xp'], done: (S, t) => t.done.xp, yes: 'วางได้เพิ่มแล้ว' },
      { t: 'กด REFRESH', b: 'จ่าย 2 ทองเพื่อสุ่มการ์ดชุดใหม่ทั้ง 5 ใบ', at: H.ROLL, ok: ['roll'], done: (S, t) => t.done.roll },
      { t: 'กดรูปกุญแจ LOCK', b: 'เก็บการ์ดชุดนี้ไว้ถึงรอบหน้า ใช้ตอนอยากได้แต่ทองไม่พอ ไม่เสียทอง', at: H.LOCK, ok: [], done: S => S.lock },
      { t: 'กด COMBO', b: 'เปิดแผนว่าเด็คนี้ควรหาตัวไหนบ้าง', at: H.COMBO, ok: ['combo'], done: (S, t) => t.M.comboOn, book: 'sync' },
      { look: 1, t: 'ตัวในแผน', b: 'รูปสว่างคือมีแล้ว รูปมืดคือยังขาด กรอบขาวคืออยู่บนสนาม ในร้านจะติดป้าย COMBO ให้ด้วย', d: 'เห็นป้าย COMBO ในร้านให้ซื้อก่อน', at: () => [0, 446, 178, 114] },
      buy(PIN, 'ซื้อช่างหมุด 2 ใบ', 'รวมกับตัวบนสนามครบ 3 ใบ ตัวนั้นอัปเป็น 2 ดาวให้ทันที', { done: S => star(S, PIN, 2), n: S => [star(S, PIN, 2) ? 2 : cp(S, PIN) - 1, 2], yes: 'แทงก์อึดขึ้นแล้ว' }),
      buy(VOICE, 'ซื้อต้นเสียง', 'ไอคอนบวกคือซัพพอร์ต เรามี Pip เป็นซัพพอร์ตอยู่แล้วหนึ่งตัว'),
      { t: 'กด RIDE ขึ้นเกรด 2', b: 'บุกป้อมแรงขึ้น และวางยูนิตเกรด 2 ได้', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed },
      put(VOICE, 'ลากต้นเสียงไปช่องเหลือง', 'ยืนใกล้แครี่ จะได้เติมมานาให้แครี่ใช้สกิลบ่อยขึ้น', { put: { mid: [SIG, PIN] }, yes: 'ซัพพอร์ตครบ 2 ตัว' }),
      { look: 1, t: 'โบนัสบทบาท', b: 'คอมโบที่สาม ซัพพอร์ตครบ 2 ตัว ทั้งทีมเริ่มสู้พร้อมมานา 15 ใช้สกิลได้เร็วขึ้นทุกตัว', d: 'บทบาทเดียวกันครบ 2 หรือ 4 ตัว ไอคอนจะสว่าง', at: box('chip', 'ซัพพอร์ต'), book: 'roles' },
      order(SIG, 'hold', 'สั่งผู้ให้สัญญาณให้ HOLD', 'คลิกขวาที่ตัว แล้วกด HOLD เขาจะยิงจากแท่นสูง ไม่เดินลงมา แลกกับตีเบาลง 25%', { yes: 'เฝ้าแท่นสูงแล้ว' }),
      order(PIN, 'die', 'สั่งช่างหมุดให้ ALL IN', 'คลิกขวาที่ตัว แล้วกด ALL IN เขาจะพุ่งไปรับหน้าก่อน เลือดต่ำกว่าครึ่งแล้วตีแรงขึ้น', { yes: 'พร้อมพุ่งแล้ว' }),
      { t: 'หมุนล้อเมาส์ซูมสนาม', b: 'กด W A S D หรือลากพื้นว่างเพื่อเลื่อนกล้อง กด 0 กลับมุมเดิม จอสัมผัสใช้สองนิ้ว', ok: ['zoom'], hand: 'wheel', at: () => null, done: (S, t) => t.M.st.zt > 1.08 || t.M.st.zt < .95, out: M => M.st.zoomOff() },
      { t: 'กด HAND', b: 'เปิดดูการ์ดในมือ รอบนี้ได้มา 3 ใบ', at: H.HAND, ok: [], done: (S, t) => t.M.handOpen },
      { look: 1, t: 'การ์ดในมือ', b: 'ไว้กันตอนป้อมโดนบุก ใช้แล้วหมดไป โซลกับ CB ข้างบนไว้จ่ายค่าสกิล', d: 'อย่าใช้หมดในรอบเดียว', at: box('hand') },
      card('CI-07', 'shield', 'โล่', 'เลขนี้ใช้ตอนกันป้อม รวมโล่หลายใบให้ถึงพลังที่บุกมา ป้อมจึงไม่เสียเลือด', 'รอบนี้ Mira จะบุกแรง เตรียมใช้ได้เลย', { face: 'angry', fig: () => [['ถูกบุก', '15,000', '#D0311A'], ['ใช้โล่ 3 ใบ', '15,000', '#1A67DE'], ['ผล', 'กันได้', '#15804A']], out: M => { M.handOpen = false; M.syncShop(); M.dirty.ride = M.dirty.hand = true } }),
      { t: 'กด READY', b: 'ดูช่างหมุดพุ่งไปรับหน้า ส่วนผู้ให้สัญญาณยิงจากแท่นสูง', at: H.READY, ok: ['ready', 'order'] },
    ],
    // ---------- รอบ 3: สนาม ของวาง และสกิลแวนการ์ด
    3: [
      { t: 'กด RIDE เป็น Rook', b: 'เกรด 3 เปิด Drive ได้ 2 ใบ และใช้สกิลประจำเด็คได้', at: H.RIDE, ok: ['ride'], done: S => S.rideUsed, yes: 'Rook มาแล้ว' },
      { look: 1, t: 'สกิล IGNITION', b: 'จ่าย CB 1 เรียกเพื่อนที่ล้มกลับมาสู้ด้วยเลือด 60% ใช้ได้รอบละครั้ง', d: 'พอเพื่อนล้มแล้วกด R ฉันจะเตือนให้', at: H.VG },
      buy(HORN, 'ซื้อเขาทะลวง', 'แทงก์เกรด 2 อยู่ในแผน REIGNITE ด้วย'),
      put(HORN, 'ลากเขาทะลวงไปยืนคู่ช่างหมุด', 'แทงก์สองตัวแบ่งกันรับ ศัตรูแทรกเข้ามาถึงแครี่ยากขึ้น', { put: { beside: PIN }, yes: 'แทงก์ครบ 2 ตัว' }),
      { look: 1, t: 'แทงก์ครบ 2 ตัว', b: 'ทั้งทีมโดนตีเบาลง 8% ตอนนี้เปิดโบนัสบทบาทได้สองอย่างพร้อมกันแล้ว', d: 'คลิกไอคอนได้ทุกเมื่อเพื่ออ่านโบนัส', at: box('chip', 'แทงก์') },
      { look: 1, t: 'ถังน้ำมัน', b: 'แตกแล้วระเบิดใส่ทุกอย่างรอบตัว 2 ช่อง', d: 'อย่าวางทีมติดถัง', at: box('land', 'oil') },
      { look: 1, t: 'น้ำขังและโคลน', b: 'ใครเดินผ่านจะช้าลงเกือบครึ่ง', d: 'ลากไปขวางทางศัตรู แครี่จะยิงได้นานขึ้น', at: box('land', 'W'), face: 'calm' },
      { look: 1, t: 'รางไฟฟ้า', b: 'เตือนก่อน 1 วินาที แล้วทำดาเมจทุกตัวที่ยืนอยู่', d: 'อย่าวางทีมบนราง', at: box('land', 'E'), face: 'angry' },
      { t: 'กด BUILD', b: 'เปิดแท่นวางของ ใช้กั้นทางไม่ให้ศัตรูเดินตรงมาหาเรา', at: H.BUILD, ok: ['build'], done: (S, t) => t.M.bOn },
      { look: 1, tray: 1, t: 'แต้มก่อสร้าง', b: 'ใช้วางของ แยกจากทอง ได้เพิ่มรอบละ 5', d: 'ใช้ได้เต็มที่ ไม่กระทบทองซื้อการ์ด', at: H.BP, face: 'calm' },
      { look: 1, tray: 1, t: 'ลังไม้', b: 'ใช้ 1 แต้ม ทนน้อยที่สุด ถ่วงเวลาได้นิดเดียว', d: 'ใช้อุดช่องเล็ก ๆ ตอนแต้มเหลือน้อย', at: H.dev(0) },
      { look: 1, tray: 1, t: 'กองยาง', b: 'ใช้ 2 แต้ม โดนยิงไกลเสียหายแค่ครึ่งเดียว', d: 'ใช้บังทางตรงหน้าตัวยิงของศัตรู', at: H.dev(1) },
      { look: 1, tray: 1, t: 'กระสอบทราย', b: 'ใช้ 2 แต้ม เพื่อนที่อยู่ติดกันโดนยิงเบาลง 30%', d: 'วางติดหน้าแทงก์หรือแครี่', at: H.dev(2) },
      { look: 1, tray: 1, t: 'ถังน้ำมันของเรา', b: 'ใช้ 2 แต้ม ศัตรูมาพังแล้วระเบิดใส่ตัวเอง', d: 'วางขวางทางศัตรู ให้ห่างทีมเรา', at: H.dev(3), face: 'angry' },
      { look: 1, tray: 1, t: 'แบริเออร์คอนกรีต', b: 'ใช้ 3 แต้ม ทนที่สุดในห้าชิ้น', d: 'วางชิ้นนี้ด้วยกันในขั้นต่อไป', at: H.dev(4) },
      { tray: 1, t: 'ลากแบริเออร์ไปช่องเหลือง', b: 'กั้นหน้าแทงก์ไว้ ศัตรูต้องอ้อมหรือเสียเวลาพัง ส่วนทีมเราไม่ตีของตัวเอง', at: H.dev(4), ok: ['build'], dev: 'wall', done: (S, t) => t.done.built, yes: 'กั้นทางแล้ว' },
      { tray: 1, t: 'ลากรถไปช่องเหลือง', b: 'เส้นแดงคือทางที่ศัตรูจะเดินมา ของทุกชิ้นฝั่งเราย้ายได้ไม่จำกัด วางช่องอื่นก็ได้', at: box('car'), car: 1, ok: ['build'], done: (S, t) => t.M.moved > t.mv0, yes: 'ขวางทางศัตรูแล้ว' },
      { tray: 1, t: 'แตะรถ แล้วกดลูกศร', b: 'หันได้ 4 ทิศ หรือกด Q เพื่อหันทีละทิศ', at: box('car'), ok: ['build'], done: (S, t) => t.done.turn, out: M => M.pickR(null) },
      { t: 'ลากธงไปทางที่จะบุก', b: 'เส้นฟ้าคือทางบุกของเรา ตัวที่เดินอิสระจะผ่านธงก่อน แตะธงเพื่อยกเลิก', at: box('flag'), hand: 'flag', ok: ['flag', 'build'], done: S => !!S.way, yes: 'ทีมจะไปทางนี้' },
      { t: 'กด READY', b: 'ตอนสู้ พอเพื่อนล้มแล้วกด R ใช้ IGNITION', at: H.READY, ok: ['ready', 'place', 'order'] },
    ],
    // ---------- รอบ 4: คอมโบสกิล REIGNITE แล้วปล่อยให้จัดเอง
    4: [
      buy(KNIFE, 'ซื้อมีดคู่', 'ชิ้นสุดท้ายของคอมโบ นักสู้เกรด 3 ตีแรงที่สุดในทีม', { book: 'chain' }),
      put(KNIFE, 'ลากมีดคู่ไปข้างต้นเสียง', 'ต้นเสียงเพิ่มพลังให้เฉพาะเพื่อนรอบตัว ยืนติดกันจึงได้คอมโบ', { put: { beside: VOICE }, yes: 'คอมโบครบชุด' }),
      card(VOICE, 'bonus', 'โดมิโนตัวที่ 1: ต้นเสียง', 'พอใช้ IGNITION เพื่อนรอบตัวได้พลังเพิ่มทันที', 'วางเพื่อนไว้รอบตัวนี้'),
      card(HORN, 'bonus', 'โดมิโนตัวที่ 2: เขาทะลวง', 'จ่าย SB 1 คือใช้โซล 1 ใบ แล้วฟื้นเลือดเต็ม กลายเป็นแทงก์ใหม่ทั้งตัว', 'ให้ตัวนี้ยืนหน้า รับจนเกือบล้มแล้วค่อยกด R'),
      card(KNIFE, 'bonus', 'โดมิโนตัวที่ 3: มีดคู่', 'เพิ่มพลังให้แวนการ์ด ตอนบุกป้อมคู่แข่งต้องใช้โล่เยอะขึ้นถึงจะกันได้', 'ยิ่งดาวเยอะ ยิ่งบุกป้อมแรง'),
      { t: 'ซื้อการ์ด 1 ใบ', b: 'เลือกเองได้เลย ลองดูใบที่มีป้าย COMBO หรือชื่อซ้ำกับที่มี', at: H.SHOP, ok: ['buy'], done: (S, t) => t.done.buy },
      { t: 'ลากยูนิตมาขาย 1 ตัว', b: 'ลากไปปล่อยที่มุมขวาล่าง หรือชี้ที่ตัวแล้วกด E ได้ทองคืน ใช้ตอนที่นั่งเต็ม', at: box('any'), hand: 'sell', ok: ['sell'], done: (S, t) => t.done.sell, yes: 'ได้ทองคืนแล้ว' },
      { t: 'จัดทีมเอง แล้วกด READY', b: 'ใช้ได้ทุกอย่างที่เรียนมา ตอนสู้รอเพื่อนล้มแล้วกด R ดูคอมโบทำงาน', at: H.READY, ok: ['all'] },
    ],
    more: [{ t: 'จัดทีมเอง แล้วกด READY', b: 'ลองเติมตัวที่ยังขาดในแผน COMBO ให้ครบ', at: H.READY, ok: ['all'] }],
  };
  // แถบบาง ๆ ตอนสู้ [เริ่มวินาทีที่, หัวข้อ, คำอธิบาย] ทีละเรื่อง ไม่หยุดเกม
  const FIGHT = {
    1: [[.5, 'ยูนิตสู้เองแล้ว', 'เลขที่ลอยขึ้นคือดาเมจ มาจากพลังของตัวที่ตี'], [6, 'หลอดเขียวคือเลือด หลอดฟ้าคือมานา', 'ตี 1 ครั้งได้มานา 10 เต็มแล้วใช้สกิลเอง'], [13, 'แถบกลางบนคือเลือดรวมของสองทีม', 'ยูนิตหมดสนามเมื่อไร แวนการ์ดจะออกมาสู้เอง'], [20]],
    2: [[.5, 'ทุกตัวเริ่มสู้พร้อมมานาแล้ว', 'มาจากโบนัสซัพพอร์ตครบ 2 ตัว'], [6, 'มีของตกบนสนาม', 'ตัวที่ว่างจะวิ่งไปเก็บเอง เหรียญได้ทอง กล่องได้การ์ด ตัวที่สั่ง HOLD จะไม่ไป'], [14]],
    3: [[.5, 'รอจังหวะเพื่อนล้ม', 'ล้มแล้วกด R ใช้ IGNITION เรียกกลับมา'], [8]],
    4: [[.5, 'รอจุดชนวน REIGNITE', 'พอเพื่อนล้ม กด R แล้วดูสามตัวทำงานต่อกัน'], [8]],
  };
  // ทีมของ Mira ในแต่ละรอบ [การ์ด, ดาว, คอลัมน์, แถว] ถ้าช่องนั้นไม่ว่างจะขยับไปช่องใกล้สุด
  const FOE = { 1: [['TI-01', 1, 6, 4]], 2: [['TI-12', 3, 6, 3], ['TI-26', 3, 6, 5], ['TI-23', 3, 7, 6], ['TI-09', 3, 3, 4], ['TI-30', 2, 4, 2]], 3: [['TI-12', 2, 6, 3], ['TI-26', 2, 6, 5], ['TI-23', 1, 7, 6], ['TI-09', 1, 3, 4]], 4: [['TI-12', 2, 6, 3], ['TI-26', 2, 6, 5], ['TI-23', 2, 7, 6], ['TI-09', 1, 3, 4], ['TI-30', 1, 4, 2]] };

  FV.Tutor = class {
    constructor(M) {
      M.root.querySelectorAll('.lead').forEach(e => e.remove());
      this.M = M; this.done = {}; this.i = 0; const E = this.E = M.E, [me, op] = E.sides; this.me = me; this.op = op; this.seen = {}; M.mode = 'intro'; M.next = () => { const s = this.step(), k = s && s.ok && s.ok[0] || ''; if (k !== 'buy') return { k: k === 'all' ? 'ready' : k }; return { k, i: me.shop.findIndex(id => id && FV.CARDS[id].cost <= me.gold && (!s.only || s.only.includes(id))) } };
      me.dmg.push({ id: 'CI-18', up: true }); op.dmg.push({ id: 'TI-18', up: false }); op.deck = op.deck.filter(id => !FV.CARDS[id].trig); op.hand = [];
      const wrap = (o, k, f) => { const g = o[k].bind(o); o[k] = (...a) => f(g, ...a) }, no = 'ทำตามขั้นที่กรอบเหลืองบอกก่อนนะ', deny = () => { M.err(no); return false };
      wrap(E, 'startPrep', g => { g(); this.setup(E.round) });
      wrap(E, 'buy', (g, S, i) => { if (S !== me) return g(S, i); const s = this.step(), w = s && s.only; if (!this.can('buy') || w && S.shop[i] && !w.includes(S.shop[i])) return no; const r = g(S, i); if (!r) this.done.buy = 1; return r });
      wrap(E, 'ride', (g, S) => S !== me || this.can('ride') ? g(S) : deny()); wrap(E, 'sell', (g, S, u) => { if (S !== me) return g(S, u); if (!this.can('sell')) return deny(); const r = g(S, u); if (r !== false) { this.done.sell = 1; M.dirty.coach = true } return r }); wrap(E, 'order', (g, S, u, k) => S !== me || this.can('order') ? g(S, u, k) : no); wrap(M, 'turnB', (g, ...a) => { const r = g(...a); this.done.turn = 1; M.dirty.coach = true; return r }); M.looked = () => { this.done.look = 1; M.dirty.coach = true };
      wrap(E, 'place', (g, S, u, w) => { if (S !== me) return g(S, u, w); if (!this.can(w.vg ? 'ridewith' : 'place')) return no; const q = this.step(); return q.put && (u.id !== q.put.id || w.slot !== this.slot(q)) ? `วาง${FV.CARDS[q.put.id].name}ที่ช่องเหลืองที่มือชี้นะ` : g(S, u, w) });
      wrap(M, 'hitF', (g, ...a) => this.can('flag') ? g(...a) : false); wrap(M, 'keyR', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'grabB', (g, ...a) => this.can('build') ? g(...a) : false); wrap(M, 'openBuild', (g, on, ...a) => on && !this.force && !this.can('build') ? deny() : g(on, ...a)); wrap(M, 'xp', g => { if (!this.can('xp')) return deny(); const n = me.gold; g(); if (me.gold < n) this.done.xp = 1 }); wrap(M, 'reroll', g => { if (!this.can('roll')) return deny(); const n = me.gold; g(); if (me.gold < n) { this.done.roll = 1; if (E.round === 2) this.stock(['CI-12', 'CI-15', 'CI-12', 'CI-08', 'CI-03']) } });
      // จับมือวาง: ปล่อยใกล้ช่องที่ชี้ก็ลงให้ ปล่อยที่อื่นไม่รับ ช่องเป้าหมายสว่างตลอดขั้น
      const snap = (i, s, r = 1) => i !== null && i !== undefined && s !== null && Math.max(Math.abs(i % 10 - s % 10), Math.abs((i / 10 | 0) - (s / 10 | 0))) <= r;
      wrap(M, 'where', (g, p) => { const w = g(p), q = this.step(); if (q && q.put && w && w.slot !== undefined) { const s = this.slot(q); if (snap(w.slot, s, 2)) return { slot: s } } return w });
      wrap(M, 'cellAt', (g, p) => { const i = g(p), q = this.step(); if (q && q.dev && M.tool === q.dev) { const s = this.slot(q); if (snap(i, s)) return s } return i });
      wrap(M, 'autoBuild', g => this.step() && this.step().dev ? deny() : g());
      wrap(E, 'build', (g, S, k, c, l) => { const q = this.step(); if (S !== me || !q || !q.dev) return g(S, k, c, l); if (k !== q.dev || l * 10 + c !== this.slot(q)) return 'ลากแบริเออร์ไปที่ช่องเหลืองที่มือชี้นะ'; const r = g(S, k, c, l); if (!r) this.done.built = 1; return r });
      delete M.st.hiCells; wrap(M, 'dispose', g => { delete M.st.hiCells; g() });
      wrap(M.st, 'hiCells', (g, f) => { const q = this.step(), h = M.mode === 'prep' && !M.hold && !M.dead && this.hot; g(h && h.size ? i => h.has(i) ? [.75, '#FFC63D'] : f && q && !q.put ? f(i) : null : f) });
      wrap(M, 'ready', g => { if (M.mode === 'prep' && !M.hold && !this.can('ready')) return deny(); if (M.mode === 'prep' && !M.hold && me.rears.length < (E.round < 3 ? 3 : 1)) { M.err('วางยูนิตลงสนามก่อนนะ'); return } return g() });
      wrap(M, 'prep', g => { g(); this.free(); const r = E.round; this.open(r) });
      wrap(M, 'battle', (g, s) => { g(s); if (E.round >= 3) me.dmg[0].up = true });
      // รอบ 3 ให้มีเพื่อนล้มแน่ ๆ หนึ่งตัว จะได้ลองใช้ IGNITION
      wrap(E, 'wound', (g, S, a, t, v, ...z) => g(S, a, t, S === op && E.round >= 3 && !this.fell && !me.ignited ? v * 2.5 : v, ...z));
      M.coach = () => this.draw(); M.bcoach = () => this.fight(); wrap(M, 'frame', (g, d) => { g(d); if (!M.dead) this.stepLead(d); if (!M.dead && this.can('zoom') && this.step().done && this.step().done(me, this)) M.dirty.coach = true });
      wrap(M, 'on', (g, t, d) => { g(t, d); this.on(t, d) });
      wrap(M, 'stage', async (g, n, x) => { if (n === 'windup') this.rig(x); if (n === 'windup' && !this.seen[x.S === me ? 'siege' : 'def']) { this.seen[x.S === me ? 'siege' : 'def'] = 1; const p = x.S === me ? ['แวนการ์ดเรากำลังบุกป้อม Mira', 'การ์ด Drive ที่เปิดจะเข้ามือเรา ถ้าเจอทริกเกอร์จะแรงขึ้นอีก'] : ['ยูนิตเราหมดสนามแล้ว', 'แวนการ์ดของ Mira กำลังบุกป้อมเรา เตรียมใช้การ์ดในมือกัน']; M.coachL.innerHTML = ''; M.tip(M.coachL, ...p) } return g(n, x) });
      wrap(M, 'guard', async (g, S, x) => { if (S !== me) return g(S, x); const p = g(S, x), o = D.layer(M.over, 'in-f'); this.box(o, 1268, 348, 'เลือกการ์ดให้โล่ถึง ' + x.need(), 'การ์ดที่ใช้จะหมดไป หรือกด NO GUARD ยอมเสียเลือด 1', 580); const r = await p; o.remove(); return r });
    }
    list() { return STEPS[this.E.round] || (this.E.round > 4 ? STEPS.more : []) }
    step() { return this.list()[this.i] }
    can(k) { const s = this.step(); return !!s && !!s.ok && (s.ok.includes(k) || s.ok.includes('all')) }
    // รอบสอนไม่จับเวลา
    free() { this.M.free = true }
    stock(a) { this.me.shop = a.slice(); this.M.redraw() }
    setup(r) {
      const { me, op, E } = this; this.i = 0; this.fast = false; this.done = {}; this.fell = 0; this.hot = null; me.lv = Math.max(me.lv, [0, 3, 3, 5, 6][Math.min(4, r)]); me.lock = false; this.mv0 = this.M.moved || 0; this.thaw(); op.hand = []; op.field.fill(null); op.bench.fill(null); for (const [id, st, c, l] of FOE[Math.min(4, r)]) { const u = E.unit(op, id, st), at = [...op.field.keys()].filter(i => !op.field[i] && !E.slotWhy(op, u, i) && E.terrOf(op, i % 10, i / 10 | 0) !== 'E').sort((a, b) => Math.hypot(a % 10 - c, (a / 10 | 0) - l) - Math.hypot(b % 10 - c, (b / 10 | 0) - l))[0]; u.placed = true; op.field[at] = u }
      if (r === 1) { me.gold = 8; this.stock(['CI-01', 'CI-01', 'CI-01', 'CI-12', 'CI-09']) } if (r === 2) { me.gold = Math.max(me.gold, 14); this.stock(['CI-03', 'CI-16', 'CI-08', 'CI-03', 'CI-16']); me.hand.push('CI-35', 'CI-07', 'CI-10') }
      if (r === 3) { me.gold = Math.max(me.gold, 10); this.stock(['CI-08', 'CI-23', 'CI-17', 'CI-09', 'CI-16']) } if (r === 4) { me.gold = Math.max(me.gold, 14); this.stock(['CI-05', 'CI-03', 'CI-29', 'CI-09', 'CI-08']) }
      if (r >= 3) { while (me.dmg.length > 2) me.dmg.pop() }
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
      if (t === 'ignite' && d.S === this.me && this.E.round === 4) setTimeout(() => { const { M } = this; if (M.dead || M.mode !== 'battle') return; M.coachL.innerHTML = ''; const g = M.tip(M.coachL, 'REIGNITE ทำงานครบสามต่อ', 'ต้นเสียงเพิ่มพลังรอบตัว เขาทะลวงฟื้นเลือดเต็ม มีดคู่เพิ่มพลังแวนการ์ด'); setTimeout(() => g.remove(), 7000) }, 1900);
      const { E, me, op } = this; if (E.phase !== 'battle' || E.round < 3) return;
      if (t === 'retire' && d.u.S === me) this.fell = 1;
      if (t === 'retire' && d.u.S === me && me.live.length && op.live.length && !me.ignited && !this.ice && E.canAct(me)) this.freeze();
      if (t === 'ignite' && d.S === me) { this.thaw(); for (const u of op.live) u.hurt = Math.max(u.hurt, E.max(u) * .55); for (const u of me.live) E.buff(u, 3000) }
    }
    box(o, x, y, a, b, w = 640) { poly(o, [x + 16, y, x + w, y, x + w - 16, y + 92, x, y + 92], 'yellow'); T(o, a, { f: 'TH', s: 26, c: 'pen', x: x + 34, y: y + 7 }); T(o, b, { f: 'BB', s: 20, lh: 28, c: 'pen', x: x + 32, y: y + 50, w: w - 50 }) }
    // กรอบของสิ่งที่อยู่บนสนาม: รถ พื้นพิเศษ ธง ยูนิต ที่นั่ง และการ์ดในมือ ไม่มีของนั้นคืนค่า null
    at(k, x) {
      const { M, me } = this, st = M.st, pr = st.props, B = (a, b, m = 0) => [Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m, Math.abs(b.x - a.x) + m * 2, Math.abs(b.y - a.y) + m * 2];
      if (k === 'hand') { const n = me.hand.length, w = Math.max(430, 150 + Math.min(112, 760 / Math.max(1, n - 1)) * Math.max(0, n - 1)); return [1702 - w, 306, w + 14, 236] }
      if (k === 'flag') { const O = M.pathO, b = O && O.flag.box(); return b ? [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0] : null }
      if (k === 'shop') { const e = M.shop && [...M.shop.querySelectorAll('.shopc')].find(e => e.dataset.card === x); return e ? [e.offsetLeft - 6, e.offsetTop - 6, 226, 238] : FV.HUD.SHOP[0] }
      if (k === 'chip') { const e = M.left && [...M.left.querySelectorAll('.trait')].find(e => e.getAttribute('aria-label').startsWith(x)); return e ? [0, e.offsetTop - 5, 124, 50] : null }
      if (k === 'any') { const u = me.bench.find(Boolean), e = u && M.benchEl(u); return e ? [e.offsetLeft - 4, 920, 130, 152] : this.at('unit', 'S') }
      if (k === 'seat') { const u = me.bench.find(u => u && u.id === x), e = u && M.benchEl(u); return e ? [e.offsetLeft - 4, 920, 130, 152] : FV.HUD.BENCH[0] }
      if (k === 'unit') { const u = me.rears.find(u => u.role === x || u.id === x), a = u && st.actor(u); if (!a) return FV.HUD.BENCH[0]; const p = st.head(a), q = st.project(a.pos); return [q.x - 62, p.y - 8, 124, q.y - p.y + 26] }
      if (k === 'car' && this.carB && this.carB.hp > 0) { const o = pr && pr.of(this.carB); if (o) return this.bbox(o, 1.4) }
      const L = me.blocks.filter(b => b.hp > 0 && (k === 'car' ? b.k === 'car' || b.k === 'house' : x === 'oil' ? b.k === 'oil' && b.city : FV.KIND[b.k].land === x)).map(b => pr && pr.of(b)).filter(Boolean).sort((a, b) => (b.b.k === 'car') - (a.b.k === 'car') || b.b.w * b.b.h - a.b.w * a.b.h || Math.abs(a.z) - Math.abs(b.z)), o = L[0]; if (!o) return null; if (k === 'car') this.carB = o.b;
      return B(st.project(FV.V(o.x - o.b.w * .75, k === 'car' || x === 'oil' ? 1.4 : .2, o.z - o.b.h * .75)), st.project(FV.V(o.x + o.b.w * .75, .05, o.z + o.b.h * .75)), 8);
    }
    bbox(o, y) { const st = this.M.st, a = st.project(FV.V(o.x - o.b.w * .75, y, o.z - o.b.h * .75)), b = st.project(FV.V(o.x + o.b.w * .75, .05, o.z + o.b.h * .75)); return [Math.min(a.x, b.x) - 8, Math.min(a.y, b.y) - 8, Math.abs(b.x - a.x) + 16, Math.abs(b.y - a.y) + 16] }
    // ขั้นสั่งยูนิต: ชี้ที่ตัวก่อน พอการ์ดเปิดแล้วชี้ที่ปุ่มคำสั่ง
    ordAt(id, k) { const e = FV.UI.zoomed() && document.querySelectorAll('.zoomc .ordr')[Object.keys(FV.ORD).indexOf(k)]; return e ? [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight] : this.at('unit', id) }
    // เลือกช่องที่ควรวางให้: near = ใกล้จุดนี้, land = พื้นที่ต้องการ, mid = กลางระหว่างเพื่อน ห่างไม่เกิน 3, beside = ข้างเพื่อน
    slot(q) {
      const { me, E } = this, key = E.round + ':' + this.i, C = i => [i % 10, i / 10 | 0], F = id => { const u = me.rears.find(u => u.id === id); return u ? C(me.field.indexOf(u)) : null }, ds = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const u = q.put && [...me.bench, ...me.rears].find(w => w && w.id === q.put.id), ok = q.put ? i => u && (!me.field[i] || me.field[i] === u) && !E.slotWhy(me, u, i) : i => !E.buildWhy(me, q.dev, i % 10, i / 10 | 0); if (this.sk === key && this.sv !== null && (this.done.built || ok(this.sv))) return this.sv;
      const oil = me.blocks.filter(b => b.hp > 0 && b.k === 'oil'), p = q.put || {}, tk = F('CI-12') || [7, 4], P = (p.mid || []).map(F).filter(Boolean), nb = p.beside && F(p.beside); let best = null, bs = 1e9;
      for (let i = 0; i < 100; i++) { if (!ok(i)) continue; const c = C(i), t = E.terrOf(me, ...c); let v = 0; if (q.dev) v = ds(c, [Math.min(9, tk[0] + 1), tk[1]]) + (me.field[i] ? 50 : 0) + (t ? 4 : 0); else { v += t === 'E' ? 9 : t === 'W' ? 4 : p.land ? t === p.land ? 0 : 7 : 0; if (P.length) { const m = [P.reduce((a, b) => a + b[0], 0) / P.length, P.reduce((a, b) => a + b[1], 0) / P.length]; v += ds(c, m); for (const w of P) if (ds(c, w) > 3) v += 6 } else if (nb) v += Math.abs(c[0] - nb[0]) * 1.3 + Math.abs(Math.abs(c[1] - nb[1]) - 1); else v += ds(c, p.near); for (const b of oil) if (ds(c, [b.c, b.l]) < 2.4) v += 2.5 } if (v < bs) { bs = v; best = i } }
      this.sk = key; return this.sv = best;
    }
    // ช่องที่แนะนำให้ย้ายรถไป: ขวางหน้าแทงก์ ไม่ดันของชิ้นอื่น
    carTo() {
      const { me, E } = this, b = this.carB; if (!b) return null; if (this.cv && this.cv.k === E.round) return this.cv; const i = me.field.indexOf(me.rears.find(u => u.id === 'CI-12')), T0 = i < 0 ? [7, 4] : [i % 10, i / 10 | 0]; let best = null, bs = 1e9;
      for (let l = 0; l <= 10 - b.h; l++) for (let c = 0; c <= 10 - b.w; c++) { if (Math.abs(c - b.c) + Math.abs(l - b.l) < 2) continue; let hit = false; for (let y = l; y < l + b.h; y++) for (let x = c; x < c + b.w; x++) if (me.field[y * 10 + x]) hit = true; if (hit) continue; const p = E.plan(me, b, c, l); if (typeof p === 'string' || p.L.length > 1) continue; const v = Math.hypot(c + b.w / 2 - .5 - 8.6, l + (b.h - 1) / 2 - T0[1]) + (Math.hypot(c - b.c, l - b.l) > 6 ? 3 : 0); if (v < bs) { bs = v; best = { k: E.round, c, l, w: b.w, h: b.h } } }
      return this.cv = best;
    }
    // ---------- มือนำทางของขั้นนี้ กับช่องที่ต้องสว่าง
    lead(q, a) {
      const { M, me } = this, st = M.st, mid = r => r && [r[0] + r[2] / 2, r[1] + r[3] * .55], foot = i => { const p = st.project(st.foot(0, i)); return [p.x, p.y] }; this.unlead(); const live = () => { const r = this.aim(q); return r && r[0] }; let o = null, hot = null; const kd = typeof q.hand === 'function' ? q.hand(M, this) : q.hand;
      if (q.put) { const i = this.slot(q); if (i !== null) { hot = [i]; o = { k: 'drag', from: () => mid(live()), to: () => foot(i), ghost: q.put.id, tag: 'วางตรงนี้' } } }
      else if (q.dev) { const i = this.slot(q); if (i !== null) { hot = [i]; o = { k: 'drag', from: () => mid(a[0]), to: () => foot(i), tag: 'วางตรงนี้' } } }
      else if (q.car) { const c = this.carTo(); if (c) { hot = []; for (let y = c.l; y < c.l + c.h; y++) for (let x = c.c; x < c.c + c.w; x++) hot.push(y * 10 + x); const e = () => { const p = foot(c.l * 10 + c.c), r = foot((c.l + c.h - 1) * 10 + c.c + c.w - 1); return [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2] }; o = { k: 'drag', from: () => mid(live()), to: e, tag: 'ย้ายมาตรงนี้' } } }
      else if (kd === 'flag') { const s = a && mid(a[0]), y = s && (s[1] > 330 ? s[1] - 170 : s[1] + 170); if (s) o = { k: 'drag', from: () => mid(live()), to: () => [s[0] + 20, y] } }
      else if (kd === 'sell') o = { k: 'drag', from: () => mid(live()), to: () => [1700, 930], tag: null };
      else if (kd === 'wheel') o = { k: 'wheel', from: () => [820, 420] };
      else if (kd === 'right') o = { k: 'right', from: () => mid(live()) };
      else if (a && !(q.ok || []).includes('all')) { const r = a[0]; o = { k: 'tap', from: q.ord || q.tray ? () => { const r = live(), k = q.ord ? .84 : .62; return r && [r[0] + r[2] * k, r[1] + r[3] * k] } : () => [r[0] + r[2] * .62, r[1] + r[3] * .62] } }
      this.hot = hot && new Set(hot); st.hiCells(); if (o) { this.ld = M.lead(o); if (a) this.ring = M.point(this.ld.g, a[0], 0) } return !!o;
    }
    unlead() { if (this.ld) this.ld.g.remove(); this.ld = this.ring = null; if (this.hot) { this.hot = null; this.M.st.hiCells() } }
    stepLead(d) {
      const { M } = this, L = this.ld; if (!L) return; if (M.mode !== 'prep' || M.hold) return this.unlead(); const q = this.step(), busy = M.drag && M.drag.on || M.bd && M.bd.on; L.step(d, M.paused || FV.UI.modals.length ? 2 : busy || q && !q.ord && FV.UI.zoomed() || M.rot ? 1 : 0);
      if (this.hot) { const o = .5 + .32 * Math.sin((this.pt = (this.pt || 0) + d) * 5); for (const i of this.hot) M.st.hl[i].material.opacity = o }
    }
    aim(q) { const { M } = this, f = q.at, a = !f ? null : typeof f === 'function' ? [f(M, this)] : f; return a && a[0] ? a : null }
    // ไปขั้นถัดไป ทำสำเร็จเองจะขึ้นแถบเหลืองสั้น ๆ ก่อน
    next(q, ok) { const { M } = this; this.i++; this.done = {}; if (q.out) q.out(M); for (const k of ['ride', 'bench', 'shop', 'econ', 'build', 'left', 'coach']) M.dirty[k] = true; this.unlead(); if (q.after && !this.seen[q.after] && !this.fast) { this.wait = true; return void this.book(q.after).then(() => { this.wait = false; if (!M.dead) M.dirty.coach = true }) } if (!ok) return; FV.Sfx.buy(); this.wait = true; M.coachL.style.display = ''; M.coachL.innerHTML = ''; M.good(M.coachL, q.yes || 'เรียบร้อย'); setTimeout(() => { this.wait = false; if (!M.dead) M.dirty.coach = true }, q.yes ? 1150 : 750) }
    draw() {
      const { M, me } = this, s = M.coachL; if (M.mode !== 'prep' || this.spot || this.wait) return; if (M.hold) { s.innerHTML = ''; return } let q = this.step(); while (q && q.look && (this.fast || !this.aim(q))) { this.next(q); q = this.step() } s.innerHTML = ''; if (!q) return;
      if (q.done && q.done(me, this)) return this.next(q, 1); if (M.paused) return;
      if (q.book && !this.seen[q.book]) { if (!this.fast) return void this.book(q.book); this.seen[q.book] = 1 }
      if (q.tray ? !M.bOn : M.bOn && !(q.ok || []).includes('build') && !(q.ok || []).includes('ready') && !(q.ok || []).includes('all')) { this.force = q.tray; M.openBuild(!!q.tray); this.force = false }
      // ร้านเปิดเฉพาะขั้นที่ใช้ร้าน ขั้นอื่นซ่อนให้เห็นสนามเต็ม
      const ks = q.ok || [], H = FV.HUD, sv = ks.some(k => k === 'buy' || k === 'roll') || [H.SHOP, H.ROLL, H.LOCK].includes(q.at); if (!ks.includes('all') && !!M.shopOn !== sv) M.shopOpen(sv, 1);
      const a = this.aim(q), n = this.list().length; if (q.look) { this.unlead(); return this.show(q, a[0], n) } const led = this.lead(q, a); M.tip(s, q.t, q.b, { step: `${this.i + 1}/${n}`, at: led ? null : a && a[0], pt: a && a[1], cnt: q.n && q.n(me, this) });
    }
    // ขั้นแบบส่องดู เกมหยุดรับคำสั่งจนกด NEXT
    show(q, at, n) {
      const { M } = this; FV.UI.zoom(null); FV.UI.peek(null); M.hold++; const end = skip => { if (!this.spot) return; M.keys = null; this.spot.remove(); this.spot = null; M.hold--; if (skip) this.fast = true; this.next(q); if (skip) M.toast('ข้ามคำอธิบายของรอบนี้แล้ว ทำตามกรอบเหลืองได้เลย', 2600) };
      this.spot = M.spotOn(M.over, { at, a: q.t, b: q.b, d: q.d, face: q.face, card: q.card && { id: q.card, star: (who(this.me, q.card) || {}).star }, dl: q.card && 'จำไว้', fig: q.fig && q.fig(M, this), i: this.i + 1, n, go: () => end(), skip: () => end(1) }); FV.Sfx.ui(1); M.keys = e => { if (e.code === 'Space' || e.code === 'Enter') end(); else if (e.code === 'Escape') end(1) };
    }
    // แถบบอกระหว่างสู้ เปลี่ยนตามเวลาในรอบ
    fight() { const { M, E } = this, L = E.phase === 'battle' && !M.hold && FIGHT[E.round]; if (!L) return; const i = L.filter(q => q[0] <= E.clock).length - 1, k = E.round + ':' + i; if (k === this.fk) return; this.fk = k; if (i < 0) return; M.coachL.innerHTML = ''; const [, a, b] = L[i]; if (a) M.tip(M.coachL, a, b) }
  };
})();
