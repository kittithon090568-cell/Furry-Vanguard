// การ์ดทุกใบ: ใบเล็กบอกตัวไหน บทบาทอะไร แรงเท่าไร ใบใหญ่บอกต่อว่าสกิลทำอะไร ทำตอนไหน จ่ายอะไร
(function () {
  const FV = window.FV, D = FV.D, NS = 'http://www.w3.org/2000/svg', K = '#17161B', PAPER = '#F7F5EF', LINE = '#DCD8CF', star = D.star; let uid = 0;
  const pwr = (c, st) => c.trig ? c.pow : c.pow + ((st || 1) - 1) * FV.CFG.starPow;
  FV.ROLE.T.sum = 'รับดาเมจแทนเพื่อน'; FV.ROLE.F.sum = 'ตีแรงระยะประชิด'; FV.ROLE.R.sum = 'ยิงไกล ดาเมจหลัก'; FV.ROLE.S.sum = 'ฟื้นเลือดเพื่อน'; FV.ROLE.P.sum = 'ยืนกันทาง';
  // ทริกเกอร์: ไม่ลงสนาม เปิดเจอตอนบุกแล้วได้ผลทันที
  const TRIG = { CRITICAL: ['บุกแรง', '#FFC63D', 'M20 2L25 14L38 9L30 20L38 31L25 26L20 38L15 26L2 31L10 20L2 9L15 14Z'], HEAL: ['ฟื้นป้อม', '#41E08A', 'M15 5H25V15H35V25H25V35H15V25H5V15H15Z'], DRAW: ['จั่วเพิ่ม', '#FF7A3C', 'M5 8L22 4L29 32L12 36ZM26 7L36 10L31 34L30 34Z'], FRONT: ['หนุนแนวหน้า', '#5FD0FF', 'M20 3L36 19H28L20 11L12 19H4ZM20 18L36 34H28L20 26L12 34H4Z'] };
  // ไอคอนค่าพลัง วาดในช่อง 40 × 40
  const GL = { pow: 'M34 4L36 6L32 17L19 27L13 21L23 8ZM9 20L20 31L17 34L13.500 30.500L8 36L4 32L9.500 26.500L6 23Z', shd: 'M20 3L35 8V20C35 29 28 34 20 37C12 34 5 29 5 20V8Z', coin: 'M20 3A17 17 0 1 0 20 37A17 17 0 1 0 20 3ZM20 9A11 11 0 1 1 20 31A11 11 0 1 1 20 9ZM17 14H23V26H17Z', mana: 'M20 2C27 12 33 18 33 25A13 13 0 0 1 7 25C7 18 13 12 20 2Z', hand: 'M8 9L22 5L30 32L16 36ZM25 6L36 10L32 33L31 33Z', team: 'M12 6A6 6 0 1 0 12 18A6 6 0 1 0 12 6ZM28 6A6 6 0 1 0 28 18A6 6 0 1 0 28 6ZM2 34C2 25 7 21 12 21S22 25 22 34ZM25 34C25 28 23 24 21 22C23 21 26 21 28 21C33 21 38 25 38 34Z' };
  const gl = (k, x, y, z, c = K, op = 1) => `<path transform="translate(${x} ${y}) scale(${z / 40})" d="${GL[k] || k}" fill="${c}" fill-rule="evenodd" fill-opacity="${op}"/>`; D.glyph = gl;
  const TK = 'M0 0H208L236 28V230a9 9 0 0 0 0 18V330H0V248a9 9 0 0 0 0 -18Z', FH = 854, TF = `M0 0H436L480 44V332a13 13 0 0 0 0 26V${FH}H0V358a13 13 0 0 0 0 -26Z`;
  // ฉากหลังตัวละคร: สีประจำตัวไล่ลงมืด มีเศษแสงเฉียงหนึ่งชิ้นกับจุดฮาล์ฟโทนที่พื้น
  const scene = (id, c, w, h, n) => { const sg = c.pool && !c.token ? FV.sig(id) : FV.TEAM[c.team].hex, a = FV.mix(sg, '#ffffff', .16), b = FV.mix(sg, K, .66), k = w / 236; return `<linearGradient id="${n}" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; };
  const shard = (w, h) => `<polygon points="${w * .5} 0 ${w * .93} 0 ${w * .52} ${h} ${w * .09} ${h}" fill="#fff" fill-opacity=".15"/><polygon points="${w * .97} 0 ${w} 0 ${w} ${h * .05} ${w * .6} ${h} ${w * .56} ${h}" fill="#fff" fill-opacity=".15"/>`;
  // กรอบตามดาว: 2 ดาวขอบเงิน 3 ดาวขอบทอง
  const rim = (d, st, w) => st > 1 ? `<path d="${d}" fill="none" stroke="${st > 2 ? '#FFC63D' : '#C3CFE4'}" stroke-width="${w}"/>` : '';
  const nameZ = (c, en, th) => c.latin ? en : c.name.length > 13 ? th * .78 : th;

  // การ์ดย่อ 236 × 330
  D.card = (par, id, x, y, k = 1, st = 1, r = 0, o = {}) => {
    const c = FV.CARDS[id], e = document.createElement('div'), n = 'cg' + uid++; e.className = 'card ' + (o.k || ''); e.style.cssText = `left:${x}px;top:${y}px;width:${236 * k}px;height:${330 * k}px;${r ? `transform:rotate(${-r}deg);` : ''}`; if (!o.nozoom) e.dataset.card = id; e.dataset.star = st;
    const R = FV.ROLE[c.role], T = c.trig && TRIG[c.trig], tag = T ? T[0] : c.pool ? R.name : c.gc ? 'การ์ดกัน' : 'ใช้จากมือ', tw = 58 + tag.length * 12.500 - (tag.match(/[ัิ-ฺ็-๎]/g) || []).length * 12.500, tc = FV.TEAM[c.team].hex;
    let s = `<defs>${scene(id, c, 236, 238, n)}</defs><path d="${TK}" transform="translate(5 7)" fill="${K}" fill-opacity=".45"/><path d="${TK}" fill="${PAPER}"/><g clip-path="url(#k1)"><rect width="236" height="238" fill="url(#${n})"/>${shard(236, 238)}<path transform="translate(0 150)" d="${D.halfPath(236, 90, 10, 4.5)}" fill="${K}" fill-opacity=".45"/></g>`;
    s += `<image href="${FV.URL[id]}" x="-6" y="22" width="252" height="208" preserveAspectRatio="xMidYMid meet"/><polygon points="0 0 62 0 48 74 0 74" fill="${K}"/><text class="TH" x="9" y="20" font-size="16" fill="#fff" fill-opacity=".8">เกรด</text><text class="L" x="14" y="68" font-size="58" fill="#fff">${c.g}</text>`;
    // ป้ายบทบาทคร่อมรอยต่อ ดาวอยู่ปลายเดียวกัน
    s += `<rect y="234" width="236" height="5" fill="${tc}"/><polygon points="0 210 ${tw + 10} 210 ${tw} 248 0 248" fill="${K}"/>` + (T ? gl(T[2], 9, 215, 28, T[1]) : c.pool ? D.role(c.role, 5, 211, 36) : gl(c.gc ? 'shd' : 'hand', 9, 215, 28, '#fff')) + `<text class="TH" x="46" y="237" font-size="23" fill="#fff">${tag}</text>`;
    if (!c.trig && c.pool && !c.token && st > 1) { const w = st * 25 + 14; s += `<polygon points="${236 - w} 214 236 214 236 244 ${228 - w} 244" fill="${K}"/>`; for (let i = 0; i < st; i++) s += star(236 - 17 - i * 25, 229, 12, '#FFC63D') }
    const z = nameZ(c, 40, 25); s += c.latin ? `<text class="L" x="11" y="283" font-size="${z}" fill="${K}">${c.name.toUpperCase()}</text>` : `<text class="TH" x="11" y="279" font-size="${z}" fill="${K}">${c.name}</text>`;
    s += gl('pow', 10, 293, 26) + `<text class="L" x="42" y="321" font-size="42" fill="${K}">${pwr(c, st)}</text>` + (c.shield > 9999 ? gl('shd', 140, 296, 21, '#6B6875') + `<text class="L" x="164" y="317" font-size="29" fill="#55525F">${c.shield}</text>` : gl('shd', 143, 295, 23, '#6B6875') + `<text class="L" x="172" y="318" font-size="32" fill="#55525F">${c.shield}</text>`) + rim(TK, c.trig ? 1 : st, 6);
    const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 236 330'); v.setAttribute('width', 236 * k); v.setAttribute('height', 330 * k); v.innerHTML = s; e.appendChild(v); par.appendChild(e); return e;
  };
  D.back = (par, x, y, k = 1, r = 0) => { const e = document.createElement('div'); e.className = 'card'; e.style.cssText = `left:${x}px;top:${y}px;width:${236 * k}px;height:${330 * k}px;${r ? `transform:rotate(${-r}deg)` : ''}`; e.innerHTML = `<svg viewBox="0 0 236 330" width="${236 * k}" height="${330 * k}"><use href="#c-back"/></svg>`; par.appendChild(e); return e };

  // อ่านจากข้อความสกิลว่าทำงานตอนไหน และต้องจ่ายอะไร
  const WHEN = [[/^(IGNITION|BLOOM|BLACKOUT)/, 'กด R ตอนเป็นแวนการ์ด'], [/^ใช้ Guard/, 'ใช้จากมือตอนกัน'], [/^ใช้จากมือ|^ไม่มีโล่/, 'ใช้จากมือ'], [/^เปิดตอน/, 'เปิดเจอตอนบุก'], [/^เมื่อเป็นแวนการ์ด/, 'ตอนเป็นแวนการ์ด'], [/^เริ่มช่วงเตรียม/, 'ตอนเตรียมทีม'], [/^เมื่อ(วาง)?ลงสนาม/, 'ตอนลงสนาม'], [/^เมื่อเริ่มสู้/, 'ตอนเริ่มสู้'], [/^เมื่อเข้าปะทะ/, 'ตอนเข้าปะทะ'], [/^เมื่อบูสต์|^บูสต์/, 'ตอนบูสต์'], [/^เมื่อใช้ IGNITION/, 'ตอนกด R'], [/^เมื่อล็อก/, 'ตอนล็อกศัตรู'], [/^เมื่อ(ชนะ|ทีมล้ม|ทีมชนะ)/, 'ตอนชนะศัตรู'], [/^เมื่อแพ้/, 'ตอนตัวนี้ล้ม'], [/^เมื่อ(ย้าย|เพื่อนย้าย)/, 'ตอนย้ายจุด'], [/^เมื่อพืช/, 'ตอนเรียกพืช'], [/^เรียก/, 'ทำงานเอง']];
  const when = s => (WHEN.find(q => q[0].test(s)) || [0, 'ทำงานเอง'])[1], cost = s => { const m = s.match(/จ่าย (CB|SB)(\d)/); return m ? `จ่าย${m[1] === 'CB' ? ' CB' : 'โซล'} ${m[2]}` : '' };

  // การ์ดเต็ม 480 × 846
  D.full = (par, id, x, y, k = 1, st = 1, r = 0) => {
    const c = FV.CARDS[id], t = FV.TEAM[c.team], e = document.createElement('div'), n = 'cg' + uid++, R = FV.ROLE[c.role], tr = c.trig && TRIG[c.trig], u = c.pool && !c.token; e.className = 'card'; e.style.cssText = `left:${x}px;top:${y}px;width:480px;height:${FH}px;transform:scale(${k}) rotate(${-r}deg)`; par.appendChild(e);
    let s = `<defs>${scene(id, c, 480, 350, n)}</defs><path d="${TF}" transform="translate(10 13)" fill="${K}" fill-opacity=".5"/><path d="${TF}" fill="${PAPER}"/><g clip-path="url(#k2)"><rect width="480" height="346" fill="url(#${n})"/>${shard(480, 346)}<path transform="translate(0 226)" d="${D.halfPath(480, 120, 15, 7)}" fill="${K}" fill-opacity=".4"/></g><image href="${FV.URL[id]}" x="40" y="14" width="430" height="326" preserveAspectRatio="xMidYMax meet"/>`;
    s += `<polygon points="0 0 116 0 92 124 0 124" fill="${K}"/><text class="TH" x="18" y="32" font-size="23" fill="#fff" fill-opacity=".85">เกรด</text><text class="L" x="26" y="114" font-size="100" fill="#fff">${c.g}</text>`;
    if (u) { s += `<polygon points="352 288 480 288 480 330 344 330" fill="${K}"/>`; for (let i = 0; i < 3; i++) s += star(378 + i * 38, 309, 16, i < st ? '#FFC63D' : 'rgba(255,255,255,.2)') }
    // ชื่อ บทบาท ค่าพลัง
    s += `<polygon points="0 338 480 338 480 346 0 346" fill="${t.hex}"/>` + (c.latin ? `<text class="L" x="22" y="411" font-size="74" fill="${K}">${c.name.toUpperCase()}</text>` : `<text class="TH" x="22" y="400" font-size="${nameZ(c, 0, 42)}" fill="${K}">${c.name}</text>`);
    s += (tr ? `<rect x="22" y="424" width="42" height="42" rx="21" fill="${K}"/>` + gl(tr[2], 30, 432, 26, tr[1]) : u || c.token ? D.role(c.role, 20, 422, 46) : `<rect x="22" y="424" width="42" height="42" rx="21" fill="${K}"/>` + gl(c.gc ? 'shd' : 'hand', 30, 432, 26, '#fff'));
    s += `<polygon points="14 482 480 482 480 552 0 552" fill="${K}"/>` + [['pow', 'พลัง', pwr(c, st), 26, 66], ['shd', 'โล่', c.shield, 230, c.shield > 9999 ? 44 : 50], u && ['coin', 'ราคา', c.cost, 400, 50]].filter(Boolean).map(([g, a, v, X, z]) => gl(g, X + 2, 491, 25, '#fff') + `<text class="TH" x="${X + 15}" y="540" text-anchor="middle" font-size="16" fill="#fff" fill-opacity=".85">${a}</text><text class="L" x="${X + 40}" y="${517 + z * .36}" font-size="${z}" fill="#fff">${v}</text>`).join('');
    s += `<rect x="22" y="643" width="436" height="2" fill="${LINE}"/><rect x="22" y="755" width="436" height="2" fill="${LINE}"/>` + rim(TF, c.trig ? 1 : st, 8); D.svg(e, 480, FH, s);
    const T = D.T, body = (tx, y, h, z = 19) => { const b = T(e, tx, { f: 'BB', s: z, lh: Math.round(z * 1.32), c: 'pen', x: 22, y, w: 438 }); while (b.offsetHeight > h && z > 14) { z -= .5; b.style.fontSize = z + 'px'; b.style.lineHeight = Math.round(z * 1.3) + 'px' } return b };
    // หัวข้อของแต่ละช่อง: ชื่อซ้าย ป้ายบอกจังหวะและค่าใช้จ่ายขวา
    const head = (g, tt, y, chips) => { D.svg(e, 26, 26, gl(g, 0, 0, 24), 22, y + 3); T(e, tt, { f: 'TH', s: 20, c: 'pen', x: 54, y: y - 1 }); let x = 458; chips.filter(Boolean).reverse().forEach(([a, bg, ic]) => { const q = T(e, a, { f: 'TH', s: 16.500, c: bg ? '#fff' : 'pen', x: 0, y: y + 2 }), w = q.offsetWidth + (ic ? 42 : 22); x -= w; q.style.left = x + (ic ? 31 : 11) + 'px'; q.before(D.svg(e, w, 28, `<polygon points="6 0 ${w} 0 ${w - 6} 28 0 28" fill="${bg || '#E4E0D7'}"/>` + (ic ? gl(ic, 9, 5, 18, '#fff') : ''), x, y)); x -= 8 }) };
    T(e, t.name, { s: 32, c: t.hex, x: 0, y: 366 }).style.cssText += ';left:auto;right:20px'; T(e, tr ? `ทริกเกอร์ ${c.trig}` : u || c.token ? R.name : c.gc ? 'การ์ดกัน' : 'การ์ดในมือ', { f: 'TH', s: 23, c: 'pen', x: 76, y: 416 }); T(e, tr ? 'ไม่ลงสนาม รอเปิดตอนบุก หรือใช้เป็นโล่' : u || c.token ? R.tip : 'ไม่ลงสนาม ทิ้งจากมือเพื่อใช้', { f: 'BB', s: 17, c: 'pen', op: .85, x: 76, y: 446 });
    if (u) { head('mana', 'สกิลประจำบทบาท', 564, [[`มานาเต็ม ${R.mp} ใช้เอง`, '#1F6FE0']]); body(R.skill, 597, 46) }
    else if (tr) { head(tr[2], 'เมื่อเปิดเจอ', 564, [['ได้ผลทันที']]); body(c.a.replace(/^เปิดตอนบุกป้อม /, ''), 597, 46) }
    else { head(c.token ? 'team' : 'hand', c.token ? 'มาจากไหน' : 'ใช้ยังไง', 564, []); body(c.token ? 'เรียกลงสนามด้วยสกิลเท่านั้น ซื้อจากร้านไม่ได้' : c.gc ? 'ทิ้งจากมือตอนป้อมโดนบุก ได้โล่และผลข้างล่าง' : 'ทิ้งจากมือเพื่อจ่ายเป็นค่าสกิล', 597, 46) }
    if (tr || !u && !c.token && !c.gc && c.shield) { head('shd', 'ใช้เป็นโล่ได้ด้วย', 654, [['ใช้จากมือตอนกัน']]); body(`ทิ้งใบนี้ตอนป้อมโดนบุก ได้โล่ ${c.shield}`, 687, 66) } else { const m = cost(c.a); head('hand', 'ความสามารถ', 654, [[when(c.a)], m && [m, K]]); body(c.a.replace(/^ใช้ Guard จากมือ: /, '').replace(/^เรียกลงสนามด้วยสกิลเท่านั้น /, ''), 687, 66) }
    // โบนัส: ค่าของดาวปัจจุบันอยู่ในประโยค อีกสองดาวอยู่ในช่องขวา
    const v = c.b.match(/([\d]+) \/ ([\d]+) \/ ([\d]+)/), si = Math.max(1, Math.min(3, st)); if (u || tr) { head('team', tr ? 'แวนการ์ดมีดาว' : 'โบนัสทีม', 766, [!tr && [`มี ${t.name} ${t.need} ชื่อบนสนาม`]]); const w = v ? 236 : 438, b = body(v ? c.b.replace(v[0], v[si]) : c.b, 798, 44, 17); b.style.width = w + 'px'; let z = 17; while (b.offsetHeight > 44 && z > 12.500) { z -= .5; b.style.fontSize = z + 'px'; b.style.lineHeight = Math.round(z * 1.25) + 'px' }
      if (v) for (let i = 1; i < 4; i++) { const X = 268 + (i - 1) * 65, on = i === si; let q = `<polygon points="6 0 62 0 56 42 0 42" fill="${on ? K : '#E4E0D7'}"/>`; for (let j = 0; j < i; j++) q += star(31 + (j - (i - 1) / 2) * 13, 10, 6, on ? '#FFC63D' : '#8D8A97'); D.svg(e, 62, 42, q, X, 798); T(e, v[i], { s: 25, c: on ? '#fff' : 'pen', op: on ? 1 : .7, cx: X + 30, y: 811 }) } }
    else { head('team', 'หมายเหตุ', 766, []); body(c.b, 798, 40, 18) }
    return e;
  };
  FV.CARDH = FH;

  D.defs = () => {
    const h = document.createElementNS(NS, 'svg'); h.style.cssText = 'position:absolute;width:0;height:0';
    h.innerHTML = `<defs><clipPath id="k1"><path d="M0 0H208L236 28V230a9 9 0 0 0 0 8H0V238a9 9 0 0 0 0 -8Z"/></clipPath><clipPath id="k2"><path d="M0 0H436L480 44V332a13 13 0 0 0 -8 14H8A13 13 0 0 0 0 332Z"/></clipPath>` +
      `<g id="c-back"><path d="${TK}" transform="translate(5 7)" fill="${K}" fill-opacity=".45"/><path d="${TK}" fill="#fff"/><path d="M8 8H205L228 31V222Q212 239 228 256V322H8V256Q24 239 8 222Z" fill="${K}"/><polygon points="8 300 8 214 228 74 228 160" fill="#fff" fill-opacity=".1"/><path transform="translate(80 104)" d="M14 0H62Q74 0 74 14V58Q74 70 62 70H14Q2 70 2 58V14Q2 0 14 0ZM12 12V36H64V12ZM12 48V58H26V48ZM50 48V58H64V48ZM16 74H28L20 88H6ZM48 74H60L70 88H56Z" fill="#fff" fill-rule="evenodd"/><text x="25" y="304" font-size="33" class="L" fill="#fff">FURRY VANGUARD</text></g></defs>`; document.body.appendChild(h);
  };
})();
