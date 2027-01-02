// จอเมนู เลือกเด็ค กติกา ตั้งค่า และผลการแข่ง ตรงกับไฟล์ออกแบบใน figma-ui
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens = {};
  const { poly, T, half, btn, card } = D;
  const img = (par, id, x, y, w, h, fit = 'cover') => { const i = document.createElement('img'); i.src = FV.URL[id]; i.alt = ''; i.draggable = false; i.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:${fit}`; par.appendChild(i); return i };
  S.img = img;
  const clipImg = (par, id, x, y, w, h, clip, pos = '50% 50%') => { const i = img(par, id, x, y, w, h); i.style.clipPath = `polygon(${clip})`; i.style.objectPosition = pos; return i };
  S.clipImg = clipImg;
  // ปุ่มที่เป็นแผง: กดด้วยเมาส์ แป้น Enter หรือ Space ได้
  const hit = (par, x, y, w, h, label, go, cls = '') => { const e = document.createElement('div'); e.className = 'hit ' + cls; e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', label); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`; par.appendChild(e); e.onclick = go; e.onpointerenter = () => FV.Sfx.tick(); e.onkeydown = q => { if (q.code === 'Enter' || q.code === 'Space') { q.preventDefault(); q.stopPropagation(); go() } }; return e };
  S.hit = hit;

  // ---------- เลือกเด็ค: รายชื่อซ้าย ตัวเอกกลาง รายละเอียดและยูนิตในเด็คขวา
  const PANEL = ['CI', 'TI', 'GR', 'EC'];
  S.deck = (cur, go, line) => {
    const s = D.world(FV.UI.screen(), cur), a = D.layer(s), m = D.layer(s), l = D.layer(s, 'in-l'), r = D.layer(s, 'in-r'), t = D.layer(s); D.field(a); D.bar(t, 'DECK SELECT', line || 'เลือกขบวนที่จะพาไปเจอ Mira', { ghost: 0 }); D.path(t, D.perf(0, 992, 1920, 110, { e: 't' }), 'ink');
    s.classList.add('deck-select');
    T(t, '← →  เลือกเด็ค', { f: 'TH', s: 28, x: 266, y: 1019 });
    let sel = cur, hero = null; const next = () => { S.keys = null; S.combo(sel, { ok: () => go.ok(sel), back: () => S.deck(sel, go, line) }) }; btn(t, 1490, 1010, 360, 56, 'NEXT', { on: 1, s: 42, sub: 'เลือกคอมโบ', ss: 25, go: next }); btn(t, 64, 1014, 160, 52, 'BACK', { s: 34, key: 'Esc', go: go.back });
    // เส้นทางเดินรถ: เด็คแต่ละเด็คคือสถานีหนึ่ง ป้ายดำใบเดียวเลื่อนไปหาสถานีที่เลือก
    const Y = i => 148 + i * 208, path = (x, y, w, h, q) => `<path d="${D.rr(x, y, w, h, q)}"`; D.svg(l, 1920, 1080, path(116, 130, 20, 830, 10) + ' fill="var(--bk)"/>' + path(122, 136, 8, 818, 4) + ' fill="#fff"/>');
    PANEL.forEach((k, i) => D.svg(l, 1920, 1080, path(126, Y(i) + 22, 308, 116, 34) + ' fill="var(--ink)" stroke="var(--bk)" stroke-width="5"/>')); const pl = D.layer(l, 'selp'); D.svg(pl, 1920, 1080, path(126, Y(0) + 22, 322, 116, 34) + ' fill="var(--edge)" transform="translate(6 9)"/>' + path(126, Y(0) + 22, 322, 116, 34) + ' fill="var(--sel)"/>');
    const rows = PANEL.map((k, i) => { const q = FV.TEAM[k], e = hit(l, 44, Y(i), 400, 160, `เด็ค ${q.name} ${q.how}`, event => !event && sel === k ? next() : pick(k), 'deckp'); D.svg(e, 160, 160, `<circle cx="82" cy="80" r="70" fill="${q.lt}" stroke="var(--bk)" stroke-width="7"/><circle cx="82" cy="80" r="63" fill="none" stroke="#fff" stroke-width="5"/>`); const p = img(e, k + '-06', 6, 12, 152, 130, 'contain'); p.className = 'dkimg'; T(e, q.name, { s: 54, x: 172, y: 32 }); T(e, q.how, { f: 'TH', s: 28, x: 173, y: 87 }); return e });
    const slab = D.layer(m), hl = D.layer(m);
    const ticket = D.perf(1148, 112, 716, 856, { e: 'b', r: 32, R: 8 });
    D.path(r, ticket, 'edge').style.translate = '8px 10px';
    D.path(r, ticket, 'ink', { st: 'bk', sw: 6 });
    const body = D.layer(r);
    const summary = {
      CI: 'เลือกเพื่อนที่เก่งที่สุดจากกลุ่มที่ล้มไป\nชุบชีวิต 1 ตัวให้กลับมาสู้ด้วยเลือด 60%',
      TI: 'ล้มศัตรูครบ 4 ตัวในรอบเดียว จั่วการ์ด 1 ใบ\nแล้วโจมตีศัตรูที่เลือดมากที่สุด',
      GR: 'เรียกพืช 3 ตัวไปขวางศัตรูที่บุกลึกที่สุด\nพืชแต่ละตัวลดโล่ที่ต้องใช้ 1,000 สูงสุด 5 ตัว',
      EC: 'ล็อกศัตรูที่อยู่ใกล้กันสูงสุด 3 ตัว นาน 2.5 วินาที\nขยับและตีไม่ได้ แต่รับดาเมจจากยูนิตทั่วไปครึ่งเดียว'
    };
    const draw = first => {
      const d = FV.TEAM[sel], at = PANEL.indexOf(sel); D.world(s, sel); rows.forEach((e, i) => { e.classList.toggle('on', i === at); e.setAttribute('aria-pressed', i === at) }); pl.style.transform = `translateY(${at * 208}px)`; slab.innerHTML = body.innerHTML = ''; D.slab(slab, 492, 112, 604, 856, d); T(slab, d.name, { s: 124, c: '#fff', cx: 794, y: 130, k: 'inked' });
      if (hero) { const o = hero; o.className = 'hero hout'; setTimeout(() => o.remove(), 360) } hero = D.hero(hl, sel + '-06', 484, 283, 620, 572); const r = D.layer(body, first === 1 ? '' : 'swap');
      T(slab, d.ace.toUpperCase(), { s: 54, cx: 794, y: 884, c: '#fff', k: 'inked' });
      T(r, d.act || 'ล้มครบ 4 ตัว', { f: d.act ? 'L' : 'TH', s: d.act ? 68 : 46, x: 1186, y: 128 });
      D.path(r, D.rr(1522, 143, 306, 50, 25), 'royal');
      T(r, d.act ? 'กด R  ·  1 CB  ·  รอบละครั้ง' : 'ทำงานอัตโนมัติ', { f: 'TH', s: 24, cx: 1675, y: 151 });
      T(r, summary[sel], { f: 'B', s: 28, lh: 41, x: 1188, y: 216 });
      T(r, 'แวนการ์ด', { f: 'TH', s: 25, x: 1188, y: 312, c: 'mute' });
      T(r, d.ace, { f: 'TH', s: 29, x: 1340, y: 308 });
      T(r, 'โบนัสทีม', { f: 'TH', s: 25, x: 1188, y: 355, c: 'mute' });
      T(r, `ลง ${d.need} ชื่อไม่ซ้ำกัน รวมแวนการ์ด`, { f: 'TH', s: 27, x: 1340, y: 352 });
      D.svg(r, 716, 32, '<path d="M18 16H698" stroke="#1C0630" stroke-width="4" stroke-dasharray="3 14" stroke-linecap="round"/><path d="M-3 0a16 16 0 0 1 0 32M719 0a16 16 0 0 0 0 32" fill="var(--w1)" stroke="var(--bk)" stroke-width="5"/>', 1148, 397);
      T(r, 'ยูนิตในเด็ค', { f: 'TH', s: 32, x: 1186, y: 430 });
      const hint = 'แตะหรือคลิกตัวละครเพื่อดูการ์ด';
      const caption = T(r, hint, { f: 'B', s: 25, x: 1826, y: 438, c: 'mute' });
      caption.style.transform = 'translateX(-100%)';
      ['T', 'F', 'R', 'S'].forEach((q, i) => {
        const y = 493 + i * 111, role = FV.ROLE[q].name;
        D.path(r, D.rr(1170, y + 14, 160, 70, 22), FV.mix(FV.ROLE[q].col, '#FFFFFF', .74));
        D.svg(r, 40, 40, D.role(q, 0, 0, 40), 1178, y + 29);
        T(r, role, { f: 'TH', s: 26, x: 1226, y: y + 30 });
        FV.POOL.map(n => FV.id(sel, n)).filter(id => FV.CARDS[id].role === q).forEach((id, j) => {
          const label = FV.CARDS[id].name + ' · ' + role;
          const e = hit(r, 1342 + j * 124, y, 112, 98, label, event => {
            if (event && FV.UI.zoomed()) return;
            FV.UI.look({ x: 1400 }, e);
          }, 'dku');
          e.dataset.card = id; e.dataset.star = 1;
          e.style.animationDelay = (.05 + (i + j) * .035).toFixed(3) + 's';
          e.onfocus = e.onpointerenter = () => { caption.textContent = label };
          e.onblur = e.onpointerleave = () => { caption.textContent = hint };
          img(e, id, 5, 3, 102, 92, 'contain');
        });
      });

    }, pick = k => { if (sel === k) return; FV.UI.zoom(null); sel = k; FV.Sfx.ui(1); draw() }; draw(1);
    s.tabIndex = -1; S.keys = e => { const i = PANEL.indexOf(sel), v = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 3, ArrowLeft: 3 }[e.code]; if (v) { const j = (i + v) % 4, on = rows.includes(document.activeElement) || e.target.classList?.contains('dku'); pick(PANEL[j]); if (on) rows[j].focus({ preventScroll: true }) } else if (e.code === 'Enter' && e.target === document.body) next(); else if (e.code === 'Escape') go.back() };
  };

  // หน้าต่างซ้อน: เห็นเกมข้างหลัง แผงกว้างเท่าที่เนื้อหาใช้
  const sheet = (title, x, y, w, h, f = 88) => { const o = D.world(FV.UI.modal(), 'HQ'), a = D.layer(o, 'in-f'), b = D.layer(o, 'in-u'), p = poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'bk', { op: .82 }); p.classList.add('hit'); p.style.cursor = 'default'; const P = D.perf(x, y, w, h, { e: 'lr', r: 40, R: 11, st: 42 }); D.path(b, P, 'edge').style.transform = 'translate(0,14px)'; D.path(b, P, 'navy'); const fx = D.layer(b); fx.style.clipPath = `path("${P}")`; D.field(fx).remove(); o.classList.add('sheet'); D.poly(fx, [x, y + h - f, x + w, y + h - f, x + w, y + h, x, y + h], 'w1', { raw: 1 }); D.poly(fx, [x, y + h - f - 5, x + w, y + h - f - 5, x + w, y + h - f, x, y + h - f], 'bk', { raw: 1 }); D.path(b, P, 'none', { st: 'bk', sw: 7 }); const g = D.layer(b), t = T(g, title, { s: 66, c: 'pen', x: x + 126, y: y - 46 }), W = t.offsetWidth + 114, r = D.rr(x + 42, y - 50, W, 90, 28); g.prepend(D.svg(g, 1920, 1080, `<path d="${r}" fill="#fff" stroke="var(--bk)" stroke-width="6"/><circle cx="${x + 84}" cy="${y - 5}" r="27" fill="var(--bk)" stroke="var(--bk)" stroke-width="5"/><g transform="translate(${x + 66} ${y - 24}) scale(.36)">${D.pawG('#FDD741')}</g>`)); g.classList.add('plate'); return [o, b] };
  S.sheet = sheet;
  S.rules = () => {
    const X = 210, Y = 112, [o, b] = sheet('RULES', X, Y, 1500, 872), R = [
      ['เป้าหมาย', 'โหมดแข่งมีป้อมเลือด 13 เนื้อเรื่องมี 6\nแพ้หนึ่งรอบป้อมเสีย 1 ป้อมแตกคือตกรอบ\nโหมดแข่งมี 6 คน ย้ายไปแมปใหม่ทุกสเตจ จับคู่ใหม่ทุกรอบ\nคนสุดท้ายที่เหลือชนะ'],
      ['ทองและร้านค้า', 'ได้ทองรอบละ 5 บวกดอกเบี้ย ดูที่วงแหวนรอบทอง\nดอกเบี้ย: ทองที่เหลือข้ามรอบทุก 10 ได้เพิ่ม 1\nเพดานสเตจ 1 คือ +3 แล้วเพิ่มสเตจละ 1 จนถึง +6 ตั้งแต่สเตจ 4\nBUY XP จ่าย 4 ทอง เลเวลคือจำนวนยูนิตที่วางได้\nREFRESH จ่าย 2 ทอง สุ่มการ์ดชุดใหม่ 5 ใบ\nปุ่มแม่กุญแจใต้ REFRESH เก็บการ์ดชุดนี้ไว้ถึงรอบหน้า'],
      ['เตรียมทีม', 'ซื้อการ์ดจากร้าน แล้วลากจากที่นั่งสำรองลงช่องฝั่งเรา 10 × 10\nการ์ดชื่อเดียวกันครบ 3 ใบรวมดาวเอง\nกด RIDE เพิ่มเกรดแวนการ์ด ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด\nหมดเวลาแล้วทีมจะล็อก วางเพิ่มไม่ได้'],
      ['วางของกั้นทาง', 'กด BUILD แล้วลากของลงช่องฝั่งเรา ใช้แต้มก่อสร้าง ไม่ใช้ทอง\nเริ่มมี 8 แต้ม ได้เพิ่มรอบละ 5 ของที่แข็งแรงใช้แต้มมากกว่า\nแตะชิ้นไหนจะมีลูกศร 4 ทิศ กดเพื่อหันหน้า หลัง ซ้าย ขวา หรือกด Q\nของ 5 ชิ้นสุ่มใหม่ทุกรอบ ไม่ถูกใจกด NEW จ่าย 1 แต้ม\nลากของที่เราวางลงมุมขวาล่างเพื่อเก็บคืนเป็นแต้ม\nศัตรูต้องเดินอ้อมหรือพังก่อน พังแล้วหายไปจนจบสเตจ\nเริ่มสู้แล้วทุกอย่างล็อก ย้ายไม่ได้'],
      ['แมปและเส้นทาง', 'ทุกชิ้นฝั่งเราลากย้ายได้ไม่จำกัด ทั้งอาคาร รถ ราง น้ำ และแท่นสูง\nคู่แข่งก็ย้ายของฝั่งตัวเองได้เหมือนกัน แต่ย้ายของเราไม่ได้\nเส้นแดงคือทางที่ศัตรูจะเดินมา ลากของค้างไว้จะเห็นผลก่อนปล่อย\nเส้นฟ้าคือทางบุกของเรา ลากธงไปวางเพื่อเลือกทาง แตะธงเพื่อยกเลิก\nยิ่งศัตรูเดินนานและโดนยิงนาน เรายิ่งได้เปรียบ\nขึ้นสเตจใหม่ได้แมปและผังใหม่ ของที่วางไว้คืนเป็นแต้มก่อสร้าง'],
      ['สเตจและบอส', 'แต่ละสเตจมีหลายรอบ ดูไอคอนด้านบน\nPOWER CARD: เลือกการ์ดพลัง 1 ใบ มีผลทั้งแมตช์\nEVENT: รอบนั้นมีเหตุการณ์พิเศษกับทั้งสองฝั่ง\nMARKET: หยิบของฟรี 1 ชิ้น\nBOSS: ทุกคนสู้บอสในสนามตัวเอง ชนะได้ของพิเศษ แพ้ป้อมเสียเลือด 1\nตั้งแต่สเตจ 4 บุกป้อมสำเร็จแล้วบุกซ้ำได้อีกครั้ง'],
      ['พื้นที่พิเศษ', 'แท่นสูง: แครี่กับซัพพอร์ตขึ้นได้ ยิงไกลและแรงขึ้น\nถังน้ำมัน: แตกแล้วระเบิดรอบตัว โดนทั้งสองฝั่ง\nน้ำขังหรือโคลน: เดินช้าลง\nรางไฟฟ้าหรือท่อไอน้ำ: เตือนก่อนแล้วปล่อยเป็นจังหวะ\nอาคาร รถ และสิ่งของ: ยูนิตพังเฉพาะของฝั่งตรงข้าม ของฝั่งตัวเองจะเดินอ้อม'],
      ['ต่อสู้', 'ยูนิตเดินหาศัตรูและสู้เอง ตัวที่ล้มไม่กลับมาในรอบนั้น\nยูนิตหมดแล้วแวนการ์ดออกมาสู้เอง ถ้าล้มอีกจึงแพ้รอบ\nหมดเวลาแล้วฝั่งที่เลือดรวมมากกว่าชนะ'],
      ['คำสั่งยูนิต', 'คลิกขวาที่ยูนิตของเราก่อนเริ่มสู้ แล้วเลือกคำสั่งข้างการ์ด\nหรือชี้ที่ตัวแล้วกด T เพื่อสลับ คำสั่งอยู่ต่อทุกรอบจนกว่าจะเปลี่ยน\n\nROAM เดินอิสระ: หาศัตรูเอง เดินตามธง ถอยเมื่อโดนประชิด\nHOLD อยู่กับที่: เฝ้าจุดที่วาง ให้ศัตรูเดินเข้ามาหา แต่ตีเบาลง ไม่เก็บของ\nALL IN สู้จนตาย: พุ่งใส่ทันที ไม่ถอย ใกล้ล้มแล้วตีแรงขึ้น\n\nเหลือแต่ตัวที่ HOLD กับซัพพอร์ตที่เดินตามทั้งสองฝั่ง ทุกตัวจะออกเดินทันที\n20 วินาทีสุดท้ายก็เช่นกัน'],
      ['บทบาท', null],
      ['Guard', 'ตอนป้อมโดนบุก ทิ้งการ์ดจากมือให้โล่รวมถึงพลังที่บุกมา ป้อมจะไม่เสียเลือด\nฝั่งบุกยังเปิด Drive เพิ่มพลังได้อีก กันเผื่อไว้ 10000'],
      ['แวนการ์ด', 'เฝ้าป้อมจนกว่ายูนิตจะหมด แล้วจะออกมาสู้เอง\nล้มศัตรูได้หมดจะบุกไปตีป้อมคู่แข่ง\nยูนิตที่รอดช่วยเพิ่มพลังตัวละ 1000\nเปิด Drive ได้การ์ดเข้ามือ ถ้าเจอทริกเกอร์ได้พลังเพิ่ม 10000'],
      ['ห้องและบอต', 'เลือกเด็คและคอมโบก่อน แล้วสร้างห้องหรือใส่รหัสที่ JOIN\nที่ว่างเติมบอตได้จนครบ 6 คน อยากเล่นคนเดียวก็เติมบอตให้เต็ม\nใครหลุดระหว่างแข่ง ระบบเล่นแทนให้'],
      ['คีย์ลัด', [['W A S D', 'เลื่อนกล้อง'], ['Space', 'เปิดหรือซ่อนร้านค้า'], ['X', 'รีเฟรชร้าน'], ['F', 'ซื้อ XP'], ['R', 'ไรด์ หรือใช้สกิลแวนการ์ดตอนสู้'], ['คลิกขวา', 'ดูข้อมูลยูนิต การ์ด หรือของบนสนาม จอสัมผัสใช้กดค้าง'], ['T', 'เปลี่ยนคำสั่งของยูนิตที่ชี้อยู่'], ['E', 'ขายยูนิต หรือเก็บของที่ชี้อยู่'], ['B', 'วางของ เลือกชิ้นด้วย 1-5'], ['Q', 'หันของที่เลือกทีละทิศ'], ['Enter', 'พร้อมสู้'], ['1-9', 'เลือกการ์ดตอน Guard'], ['N', 'ไม่ Guard'], ['+ -', 'ซูม หรือหมุนล้อเมาส์ กด 0 กลับมุมเดิม'], ['P', 'พัก']]],
    ];
    D.path(b, D.rr(X + 346, Y + 32, 1110, 728, 28), 'ink', { st: 'bk', sw: 4 });
    let at = 0;
    const l = D.layer(b), c = D.layer(b);
    const tabs = R.map(([name], i) => {
      const e = hit(l, X + 42, Y + 52 + i * 51, 282, 45, name, () => { at = i; FV.Sfx.ui(1); draw() }, 'trow');
      T(e, name, { f: 'TH', s: 26, x: 24, y: 3 });
      return e;
    });
    const draw = () => {
      c.replaceChildren();
      tabs.forEach((e, i) => e.setAttribute('aria-pressed', i === at));
      c.setAttribute('aria-live', 'polite');
      const x = X + 388, y = Y + 56, q = R[at][1]; T(c, R[at][0], { f: 'TH', s: 44, c: 'acc', x, y: y - 8 });
      if (typeof q === 'string') T(c, q, { f: 'B', s: 30, lh: 47, x, y: y + 76, w: 1030 });
      else if (q) q.forEach(([k, t], i) => {
        const Q = y + 70 + i * 42;
        if (i % 2 === 0) D.path(c, D.rr(x - 14, Q - 2, 1054, 41, 12), 'royal');
        D.path(c, D.rr(x, Q + 1, 118, 35, 10), 'bk');
        T(c, k, { f: 'BB', s: 23, c: 'white', cx: x + 59, y: Q + 2 });
        T(c, t, { f: 'B', s: 27, x: x + 144, y: Q });
      });
      else { ['T', 'F', 'R', 'S'].forEach((k, i) => { const V = FV.ROLE[k], Q = y + 78 + i * 104; D.svg(c, 56, 56, D.role(k, 0, 0, 56), x, Q + 6); T(c, V.name, { f: 'TH', s: 28, c: 'acc', x: x + 80, y: Q - 4 }); T(c, V.tip, { f: 'BB', s: 22, x: x + 210, y: Q + 1 }); T(c, `ครบ 2 ตัว ${V.team[0]}   ครบ 4 ตัว ${V.team[1]}`, { f: 'BB', s: 20, op: .8, x: x + 80, y: Q + 38 }) }); T(c, 'มานาเต็มแล้วยูนิตใช้สกิลเอง', { f: 'BB', s: 22, x, y: y + 500 }) }
    }; draw(); btn(b, X + 1296, Y + 798, 150, 54, 'BACK', { s: 38, key: 'Esc', go: () => FV.UI.closeModal(o) }); btn(b, X + 1036, Y + 798, 230, 54, 'PICTURES', { s: 36, sub: 'ภาพสอน', go: () => S.guide(FV.M ? FV.M.t.key : FV.opt.deck) });
  };
  // ตั้งค่า: แท็บบนสุดคือหมวด ในแท็บแบ่งเป็นกลุ่มมีหัวข้อ ชี้แถวไหนช่องขวาอธิบายแถวนั้น กดแล้วมีผลทันที
  // STORY = จังหวะการเล่น ใช้ได้เฉพาะเล่นคนเดียว ห้องแข่งใช้ค่ามาตรฐานเท่ากันทุกคน
  S.settings = (m, tab) => {
    const lock = !!(m && m.party), X = 150, Y = 112, H = 880, W = 1620, PX = X + 1096, PW = 476, [o, b] = sheet(m ? 'PAUSE' : 'SETTINGS', X, Y, W, H), O = FV.opt, G = O.g, tb = D.layer(b), body = D.layer(b), info = D.layer(b); if (tab === undefined) tab = lock ? 1 : 0;
    const opt = k => [() => O[k], v => { O[k] = v; FV.saveOpt() }], gfx = k => [() => G[k], v => { G[k] = v; if (k === 'res' || k === 'sh' || k === 'fx') G.man = true; FV.applyG() }], onoff = (a, b) => [['เปิด', true, a], ['ปิด', false, b]], pre = () => Object.keys(FV.GPRE).find(k => ['res', 'sh', 'fx'].every(i => FV.GPRE[k][i] === G[i]));
    const TRY = { all: () => FV.Sfx.boom(), music: () => FV.Music.tick(), sfx: () => FV.Sfx.skill([-.3, .3][tr % 2], 'FRTS'[tr % 4], ['CI', 'TI', 'GR', 'EC'][(tr >> 2) + tr++ & 3]), ui: () => [() => FV.Sfx.ui(1), () => FV.Sfx.flip(), () => FV.Sfx.buy(), () => FV.Sfx.merge()][tr++ % 4](), alert: () => FV.Sfx.warn() }, vol = k => [() => O.vol[k], v => { O.vol[k] = v; if (v && !O.sound) O.sound = true; FV.saveOpt() }, k]; let tr = 0;
    // [ชื่อ, คำอธิบาย, [ปุ่ม, ค่า, ความหมาย], อ่านค่า, ตั้งค่า], ชื่อช่องเสียงถ้าเป็นแถบเลื่อน
    const TABS = [
      ['STORY', 'โหมดเนื้อเรื่อง', [['จังหวะการเล่น', [
        ['เวลาตัดสินใจ Guard', 'เวลาเลือกการ์ดกันตอนป้อมโดนบุก ครั้งแรกของแมตช์ไม่จับเวลา', [['เร็ว', 6, '60% ของเวลาปกติ'], ['ปกติ', 12, '18 ถึง 30 วินาที การ์ดในมือเยอะได้เวลาเพิ่ม'], ['ไม่จำกัด', 0, 'คิดได้นานเท่าที่ต้องการ']], ...opt('guard')],
        ['ความเร็วช่วงต่อสู้', 'เร็วขึ้นทั้งยูนิตและภาพ ผลการสู้เหมือนเดิม', [['1X', 1, 'ความเร็วปกติ'], ['1.5X', 1.5, 'เร็วขึ้นครึ่งหนึ่ง'], ['2X', 2, 'เร็วขึ้นเท่าตัว']], ...opt('speed')]]]]],
      ['GRAPHICS', 'ภาพและจอ', [
        ['ภาพ', [
          ['คุณภาพรวม', 'ปรับความละเอียด เงา เอฟเฟกต์ในครั้งเดียว', [['ต่ำ', 'low', 'เครื่องเก่าหรือโน้ตบุ๊กทั่วไป'], ['กลาง', 'mid', 'การ์ดจอในตัว'], ['สูง', 'high', 'การ์ดจอแยก'], ['สูงสุด', 'ultra', 'การ์ดจอแยกแรง ๆ']], pre, FV.preset],
          ['ความละเอียด', 'มีผลกับความลื่นมากที่สุด ภาพกระตุกให้ลดข้อนี้ก่อน', [['70%', .7, 'ลื่นสุด ภาพนุ่มลง'], ['100%', 1, 'เท่าจอ'], ['125%', 1.25, 'ขอบคมขึ้น'], ['160%', 1.6, 'คมสุด ใช้การ์ดจอหนัก']], ...gfx('res')],
          ['เงา', 'เงาของยูนิต อาคาร และบอส', [['ปิด', 0, 'ไม่มีเงา'], ['ต่ำ', 1, 'เงาหยาบ'], ['กลาง', 2, 'เงาบอสขยับตามตัว'], ['สูง', 3, 'ขอบเงาคม']], ...gfx('sh')],
          ['เอฟเฟกต์', 'ประกายไฟ ควัน และแสงตอนสู้', [['น้อย', 0, 'เห็นยูนิตชัดสุด'], ['กลาง', 1, 'ลดจำนวนลงเล็กน้อย'], ['เต็ม', 2, 'ครบทุกอย่าง']], ...gfx('fx')]]],
        ['จอ', [
          ['จำกัด FPS', 'จำนวนภาพต่อวินาทีสูงสุด', [['30', 30, 'ประหยัดแบตเตอรี่'], ['60', 60, 'พอดีกับจอทั่วไป'], ['ไม่จำกัด', 0, 'ตามความเร็วของจอ']], ...gfx('fps')],
          ['ปรับอัตโนมัติ', 'เกมลดความละเอียดให้เองเมื่อภาพกระตุก', onoff('ลื่นก่อน ภาพอาจนุ่มลงชั่วคราว', 'คงความละเอียดที่เลือกไว้'), ...gfx('auto')],
          ['เต็มจอ', 'ซ่อนแถบของเบราว์เซอร์ กด Esc เพื่อออก', onoff('ใช้ทั้งจอ', 'อยู่ในหน้าต่าง'), () => !!document.fullscreenElement, v => { FV.full(v); setTimeout(() => body.isConnected && draw(), 400) }],
          ['แสดงตัวเลข FPS', 'ตัวเลขมุมขวาล่างระหว่างเล่น', onoff('แสดง', 'ซ่อน'), ...gfx('meter')]]]]],
      ['SOUND', 'เสียงและเพลง', [
        ['ระดับเสียง', [
          ['เสียงรวม', 'คุมทุกเสียงในเกมพร้อมกัน ลากแถบ กดปุ่ม หรือใช้ลูกศรซ้ายขวา', [['ทุกช่อง', 1, 'เบาหรือดังขึ้นพร้อมกัน'], ['สัดส่วน', 1, 'ระหว่างช่องยังเหมือนเดิม']], ...vol('all')],
          ['เพลง', 'เพลงเปลี่ยนตามจอที่เล่นอยู่', Object.entries({ menu: 'เมนู', story: 'เนื้อเรื่อง', prep: 'จัดทีม', battle: 'ต่อสู้', boss: 'บอส', win: 'ชนะ' }).map(([k, t]) => [t, k, `${FV.Music.SONG[k][1]}\n${FV.Music.SONG[k][2]}`]), ...vol('music')],
          ['การต่อสู้และสนาม', 'ทุกเสียงที่เกิดบนสนาม', [['อาวุธ', 1, 'ฟัน ยิง และเสียงกระทบ'], ['ธาตุ', 1, 'ไฟ น้ำ ใบไม้ คริสตัล'], ['สนาม', 1, 'ระเบิด อาคารพัง วางของ'], ['ฉากใหญ่', 1, 'ไรด์ ไดรฟ์ทริกเกอร์ การ์ดกัน']], ...vol('sfx')],
          ['ปุ่มและเมนู', 'เสียงตอนชี้ กด ซื้อขาย และพลิกการ์ด', [['ปุ่ม', 1, 'ชี้และกดในทุกหน้า'], ['ร้านค้า', 1, 'ซื้อ ขาย และเงินไม่พอ'], ['การ์ด', 1, 'เปิดข้อมูลและพลิกการ์ด']], ...vol('ui')],
          ['สัญญาณเตือน', 'นับถอยหลัง เวลาใกล้หมด และบอสกำลังจะโจมตี', [['เวลา', 1, 'นับถอยหลังก่อนเริ่มสู้'], ['ป้อม', 1, 'ป้อมโดนบุก'], ['บอส', 1, 'ท่าใหญ่กำลังจะลง']], ...vol('alert')]]],
        ['การเล่นเสียง', [
          ['เสียงในเกม', 'ปิดทุกเสียงโดยระดับที่ตั้งไว้ยังอยู่', onoff('มีเสียงตามระดับที่ตั้ง', 'เงียบทั้งเกม'), ...opt('sound')],
          ['เบาเพลงตอนฉากใหญ่', 'ลดเพลงชั่วครู่ตอนระเบิดหรือไรด์ เสียงสำคัญจะได้ชัด', onoff('เพลงเบาลงแล้วกลับมาเอง', 'เพลงดังเท่าเดิมตลอด'), () => O.duck !== false, v => { O.duck = v; FV.saveOpt() }],
          ['เพลงตอนสลับแท็บ', 'เล่นเพลงต่อเมื่อไปเปิดหน้าอื่น', onoff('เล่นต่อ', 'หยุดไว้จนกว่าจะกลับมา'), () => !!O.bgm, v => { O.bgm = v; FV.saveOpt() }]]]]],
    ]; let at = 0, R = [];
    // ช่องขวา: ข้อที่ชี้อยู่หมายถึงอะไร แต่ละตัวเลือกต่างกันยังไง
    const show = i => {
      at = i; R.forEach((r, j) => r.bg.style.opacity = j === i ? 1 : 0); info.innerHTML = ''; const y = Y + 156, r = R[i].r, hh = tab ? 470 : 620, cur = r[5] === 'music' ? FV.Music.now : r[5] ? null : r[3](); poly(info, [PX + 18, y, PX + PW, y, PX + PW - 18, y + hh, PX, y + hh], 'ink', { st: 'bk', sw: 4 }); T(info, r[0], { f: 'TH', s: 32, x: PX + 44, y: y + 18 }); const d = T(info, r[1], { f: 'BB', s: 22, lh: 34, c: 'mute', x: PX + 42, y: y + 72, w: PW - 84 }); let q = y + 92 + d.offsetHeight; const rh = r[2].length > 5 ? 58 : 74, m = (74 - rh) / 2;
      r[2].forEach(([t, v, tip]) => { const on = cur === v; if (on) poly(info, [PX + 38, q, PX + PW - 26, q, PX + PW - 34, q + rh - 8, PX + 30, q + rh - 8], 'sel'); T(info, t, { f: /[ก-๙]/.test(t) ? 'TH' : 'L', s: /[ก-๙]/.test(t) ? 24 : 32, c: on ? 'selt' : 'acc', x: PX + 52, y: q - m + (/[ก-๙]/.test(t) ? 13 : 12) }); const e = T(info, tip, { f: 'BB', s: 19, lh: rh > 60 ? 26 : 22, c: on ? 'selt' : 'fg', x: PX + (r[5] ? 178 : 162), y: q, w: PW - (r[5] ? 224 : 208) }); e.style.top = q - m + 33 - e.offsetHeight / 2 + 'px'; q += rh });
      bar = null; if (tab === 2) { const z = y + hh + 18, bx = PX + 34, bw = PW - 80; poly(info, [PX + 10, z, PX + PW - 8, z, PX + PW - 14, z + 130, PX, z + 130], 'royal'); T(info, 'เสียงที่ออกตอนนี้', { f: 'TH', s: 22, x: bx, y: z + 10 }); poly(info, [bx + 4, z + 46, bx + bw, z + 46, bx + bw - 4, z + 60, bx, z + 60], 'fg', { op: .2 }); bar = poly(info, [bx + 4, z + 46, bx + bw, z + 46, bx + bw - 4, z + 60, bx, z + 60], '#1E9E57'); bar.style.transformOrigin = bx + 'px 0'; bar.style.transform = 'scaleX(0)'; btn(info, bx, z + 74, 190, 44, 'ลองฟัง', { s: 24, go: () => TRY[r[5] || 'all']() }); btn(info, bx + 204, z + 74, 190, 44, 'ค่าเริ่มต้น', { s: 24, go: () => { O.vol = { ...FV.Sfx.DEF }; O.sound = true; O.duck = true; O.bgm = false; FV.saveOpt(); draw() } }) }
      if (tab === 1) { const z = y + hh + 18; poly(info, [PX + 10, z, PX + PW - 8, z, PX + PW - 14, z + 130, PX, z + 130], 'royal'); T(info, 'เครื่องนี้', { f: 'TH', s: 22, x: PX + 34, y: z + 10 }); T(info, FV.gpu || 'ไม่ทราบชื่อการ์ดจอ', { f: 'BB', s: 20, x: PX + 34, y: z + 46, w: PW - 80 }); fps = T(info, `${rate || '-'} FPS`, { s: 38, x: PX + 34, y: z + 76 }); const c = FV.st && FV.st.r.domElement; if (c) T(info, `${c.width} × ${c.height}`, { s: 30, op: .8, x: PX + 190, y: z + 82 }) }
    };
    let fps = null, bar = null, lv = 0, rate = 0, cnt = 0, t0 = performance.now(); const tick = n => { if (!b.isConnected) return; cnt++; if (bar) { lv = Math.max(FV.Sfx.level(), lv * .93); bar.style.transform = `scaleX(${Math.min(1, Math.sqrt(lv)).toFixed(3)})` } if (n - t0 > 700) { rate = Math.round(cnt * 1000 / (n - t0)); cnt = 0; t0 = n; if (fps && fps.isConnected) fps.textContent = rate + ' FPS' } requestAnimationFrame(tick) }; requestAnimationFrame(tick);
    // แถบเลื่อน: ลากหรือคลิกบนแถบ ปุ่มลบบวกทีละ 5 ลูกศรบนคีย์บอร์ดก็ได้
    const slide = (e, r, H) => {
      const A = 506, Z = 850, c = H / 2, t = document.createElement('div'); t.className = 'hit vtrk'; t.tabIndex = 0; t.setAttribute('role', 'slider'); t.setAttribute('aria-label', r[0]); t.setAttribute('aria-valuemin', 0); t.setAttribute('aria-valuemax', 100); t.style.cssText = `position:absolute;left:${A - 14}px;top:0;width:${Z - A + 28}px;height:${H}px`; e.appendChild(t);
      const W = Z - A, y = c - 8, s = D.svg(t, W + 28, H, D.pg([18, y, 14 + W, y, 10 + W, y + 16, 14, y + 16], '#E6DBF1', { st: 'bk', sw: 3 }) + '<g>' + D.pg([18, y, 14 + W, y, 10 + W, y + 16, 14, y + 16], 'bk') + '</g><g>' + D.pg([-7, c - 19, 13, c - 19, 7, c + 19, -13, c + 19], 'bk') + D.pg([-3, c - 13, 7, c - 13, 3, c + 13, -7, c + 13], '#fff') + '</g>'), [f, k] = s.querySelectorAll('g'), n = T(e, '', { s: 34, x: 918, y: c - 18, w: 64 }); n.style.textAlign = 'right'; f.style.transformOrigin = '14px 0';
      const paint = () => { const v = r[3](); f.style.transform = `scaleX(${v})`; k.style.transform = `translateX(${14 + v * W}px)`; n.textContent = Math.round(v * 100); t.setAttribute('aria-valuenow', Math.round(v * 100)) }, set = (v, go) => { v = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100; if (v !== r[3]()) { r[4](v); paint(); for (const q of R) if (q.fill) q.fill() } if (go && v && r[5] !== 'music') TRY[r[5]]() }, by = d => set(Math.round((r[3]() + d) * 20) / 20, 1); let drag = null; const at = q => { const b = t.getBoundingClientRect(); return ((q.clientX - b.left) / b.width * (W + 28) - 14) / W };
      t.onpointerdown = q => { if (q.button || drag !== null) return; drag = q.pointerId; t.setPointerCapture(q.pointerId); set(at(q)) }; t.onpointermove = q => { if (drag === q.pointerId) set(at(q)) }; t.onpointerup = q => { if (drag === q.pointerId) { drag = null; set(at(q), 1) } }; t.onpointercancel = t.onlostpointercapture = q => { if (drag === q.pointerId) drag = null };
      t.onkeydown = q => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[q.code]; if (d) { q.preventDefault(); q.stopPropagation(); by(d) } };
      for (const [x, s, d, w] of [[446, '−', -.05, 'ลด'], [868, '+', .05, 'เพิ่ม']]) btn(e, x, c - 21, 42, 42, s, { s: 30, go: () => by(d) }).setAttribute('aria-label', w + r[0]); paint();
    };
    const draw = () => {
      body.innerHTML = tb.innerHTML = ''; R = []; TABS.forEach(([t, sub], i) => btn(tb, X + 52 + i * 392, Y + 72, 370, 56, t, { on: tab === i && 'w', s: 42, sub, ss: 21, go: () => { tab = i; at = 0; draw() } }));
      const off = !tab && lock; let y = Y + 156; const h = [92, 55, 66][tab], w0 = 994; if (!tab) { const t = off ? 'กำลังแข่งในห้อง ทุกคนใช้ 1X และเวลา Guard ปกติเท่ากัน' : 'ใช้ในเนื้อเรื่องเท่านั้น โหมดแข่งใช้ 1X และเวลา Guard ปกติเท่ากันทุกคน'; T(body, t, { f: 'BB', s: 22, c: off ? 'warn' : 'mute', x: X + 58, y: y + 262 }) }
      for (const [head, L] of TABS[tab][2]) {
        const t = T(body, head, { f: 'TH', s: 22, c: 'selt', x: X + 70, y: y + 1 }), w = t.offsetWidth + 40; t.before(poly(body, [X + 58, y, X + 52 + w, y, X + 44 + w, y + 34, X + 50, y + 34], 'plate')); poly(body, [X + 52 + w, y + 16, X + 48 + w0, y + 16, X + 48 + w0, y + 18, X + 52 + w, y + 18], 'fg', { op: .28 }); y += 43;
        for (const r of L) {
          const i = R.length, e = document.createElement('div'); e.className = 'hit srow' + (off ? ' off1' : ''); e.style.cssText = `position:absolute;left:${X + 48}px;top:${y}px;width:${w0}px;height:${h - 3}px`; body.appendChild(e); const bg = D.svg(e, w0, h - 3, D.pg([10, 0, w0, 0, w0 - 10, h - 3, 0, h - 3], 'ink') + `<path d="${D.rr(0, 7, 9, h - 17, 4)}" fill="var(--sel)"/>`); T(e, r[0], { f: 'TH', s: tab ? 24 : 28, x: 34, y: Math.round((h - 3) / 2 - (tab ? 18 : 22)) }); const Q = tab ? 42 : 52, w = 520 / r[2].length - 8, by = (h - 3 - Q) / 2;
          let fill = null; if (r[5]) slide(e, r, h - 3); else {   // ตัวเลือกอยู่บนรางเดียว แผ่นพลัมเลื่อนไปหาค่าที่เลือก
            const n = r[2].length, W = 520 / n, pg = c => D.pg([12, 0, W + 12, 0, W, Q, 0, Q], c); D.svg(e, 540, Q, D.pg([12, 0, 532, 0, 520, Q, 0, Q], '#E6DBF1', { cls: 'segt' }), 446, by); const p = document.createElement('div'); p.className = 'segp'; p.style.cssText = `left:446px;top:${by}px;width:${W + 12}px;height:${Q}px`; D.svg(p, W + 12, Q, pg('sel')); e.appendChild(p);
            const Z = r[2].map(([t, v]) => { const z = btn(e, 446 + r[2].findIndex(q => q[1] === v) * W, by, W, Q, t, { bare: 1, kf: 1, s: /[ก-๙]/.test(t) ? 23 : 30, go: () => { r[4](v); at = i; for (const q of R) if (q.fill) q.fill(); show(i) } }); z.classList.add('seg'); z.firstChild.remove(); if (off) z.dis(1); return z });
            fill = () => { const k = r[2].findIndex(q => q[1] === r[3]()); p.style.opacity = k < 0 ? 0 : 1; if (k >= 0) p.style.transform = `translateX(${k * W}px)`; Z.forEach((z, j) => { z.classList.toggle('cur', j === k); z.setAttribute('aria-pressed', j === k) }) }; fill() } e.onpointerenter = () => at !== i && show(i); e.addEventListener('focusin', () => at !== i && show(i)); R.push({ r, bg, fill }); y += h;
        } y += 8;
      } show(Math.min(at, R.length - 1));
    }; draw();
    const y = Y + H - 72; if (m) { btn(b, X + 40, y, 180, 54, 'LEAVE', { s: 36, sub: 'ออก', go: () => { FV.UI.closeModal(o); m.leave() } }); btn(b, X + 240, y, 150, 54, 'RULES', { s: 36, go: S.rules }); btn(b, X + W - 316, y, 260, 54, 'RESUME', { on: 1, s: 42, key: 'Esc', go: () => FV.UI.closeModal(o) }) }
    else btn(b, X + W - 226, y, 170, 54, 'BACK', { s: 40, key: 'Esc', go: () => FV.UI.closeModal(o) });
  };

  // จอชนะ: แผ่นกลมสีสดเด้งออกจากหลังตัวเอกทีละชั้นแล้วค้างเป็นฉากหลัง
  const discs = (par, win) => (win ? [[1390, 480, 620, '#FFE680'], [1390, 480, 500, '#1C0630'], [1390, 480, 430, '#A66BFF'], [1750, 850, 210, '#FAC240']] : [[1390, 480, 560, '#8E1710'], [1390, 480, 440, '#E23B22'], [1780, 860, 190, '#1C0630']]).forEach(([x, y, r, c], i) => { const e = D.svg(par, r * 2, r * 2, `<path d="${D.seal(24, r, .02)}" fill="${c}" class="brk"/>`, x - r, y - r); e.firstChild.style.setProperty('--dx', '0px'); e.firstChild.style.setProperty('--dy', '0px'); e.firstChild.style.animationDelay = .06 + i * .07 + 's' });
  S.result = (E, win, go, o) => {
    const me = E.sides[0], L = win ? E.sides[1] : me, s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'in-l'), c = D.layer(s, 'in-l'), d = D.layer(s, 'in-u'), q = win ? 'fame' : 'cinder', ink = win ? 'pen' : '#fff'; c.style.animationDelay = '.2s'; D.world(s, win ? 'SUN' : 'HQ');
    D.field(a); const v = D.layer(a), V = D.perf(880, -40, 1100, 1010, { e: 'l', r: 44, R: 13, st: 46 }); D.path(a, V, 'bk').style.transform = 'translate(-14px,14px)'; a.appendChild(v); v.style.clipPath = `path("${V}")`; poly(v, [860, 0, 1920, 0, 1920, 1000, 860, 1000], win ? 'w1' : 'bk'); discs(v, win); S.img(v, win ? 'win' : o.loseImg || o.lose, 900, win ? 0 : 40, 1020, win ? 1080 : 930, win ? 'cover' : 'contain').style.cssText += ';object-position:50% 0;filter:drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(16px 12px 0 #1C0630)'; D.path(a, V, 'none', { st: 'bk', sw: 8 }); D.foot(a);
    const B0 = D.rr(-60, 92, 900, 226, 54); D.path(b, B0, 'edge').style.transform = 'translate(8px,14px)'; D.path(b, B0, win ? 'bk' : '#C42A14'); FV.Music.won = win ? s : null; T(b, win ? 'VICTORY' : 'DEFEAT', { s: 210, c: win ? '#FDD741' : '#fff', x: 74, y: 92 }); T(b, win ? o.won : o.lost, { f: 'TH', s: 34, x: 78, y: 352 });
    D.path(c, D.rr(48, 434, 776, L.dmg.length ? 474 : 270, 34), 'ink', { st: 'bk', sw: 5 }); [[E.round, 'รอบ'], [me.stats.hit, 'ตีป้อมสำเร็จ'], [me.stats.retire, 'ชนะศัตรู'], [me.stats.guard, 'ใช้การ์ดกัน']].forEach(([n, t], i) => { T(c, n, { s: 84, x: 78 + i * 182, y: 452 }); T(c, t, { f: 'BB', s: 22, c: 'mute', x: 80 + i * 182, y: 552 }) });
    T(c, `การ์ดดาเมจของ ${L.name}  ${L.dmg.length}/${E.life}`, { f: 'TH', s: 26, c: 'mute', x: 78, y: 646 }); L.dmg.forEach((q, i) => card(c, q.id, 78 + i * Math.min(136, 600 / Math.max(1, L.dmg.length - 1)), 700, .54, 1, 0, { k: 'hit' }));
    const B = (list) => { let x = 64; list.forEach(([t, sub, f], i) => { if (!i) return btn(d, 1520, 1010, 326, 58, t, { on: 1, s: 42, sub, go: f }); const w = t.length > 7 ? 352 : 226; btn(d, x, 1012, w, 54, t, { s: 34, sub, go: f }); x += w + 24 }) };
    if (go.tut) return B([['MATCH', 'แข่ง 6 คน', go.tut.play], ['MENU', 'กลับเมนู', go.menu], ['STORY', 'เนื้อเรื่อง', go.tut.story]]);
    if (go.story) return B([['NEXT', 'เล่นเนื้อเรื่องต่อ', go.story], ['MENU', 'กลับเมนู', go.menu], ['REMATCH', 'แข่งใหม่', go.again]]);
    B([['REMATCH', 'เล่นอีกครั้ง', go.again], ['MENU', 'กลับเมนู', go.menu], ['CHANGE DECK', 'เลือกเด็คใหม่', go.deck]]);
  };
})();
