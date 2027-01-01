// เครื่องมือวาด UI ตามพิกัดเดียวกับไฟล์ Figma (จอ 1920 × 1080)
(function () {
  const FV = window.FV, NS = 'http://www.w3.org/2000/svg';
  const D = FV.D = {}; const col = c => /^(#|rgb|none|url)/.test(c) ? c : `var(--${c})`;
  D.col = col;
  D.layer = (par, cls) => { const d = document.createElement('div'); d.className = 'ly ' + (cls || ''); par.appendChild(d); return d };
  D.svg = (par, w, h, inner, x = 0, y = 0, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = inner; s.style.left = x + 'px'; s.style.top = y + 'px'; if (cls) s.setAttribute('class', cls); par.appendChild(s); return s };
  const pg = (p, f, o = {}) => `<polygon points="${p.join(' ')}" fill="${col(f)}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}${o.st ? ` stroke="${col(o.st)}" stroke-width="${o.sw || 3}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}/>`;
  D.pg = pg;
  D.poly = (par, p, f, o = {}) => D.svg(par, 1920, 1080, pg(p, f, o), 0, 0, o.k);
  D.T = (par, s, o) => { const t = document.createElement('div'); t.className = 't ' + (o.f || 'L') + (o.k ? ' ' + o.k : ''); t.textContent = o.w ? String(s).replace(/แทงก์/g, 'แทง\u2060ก์').replace(/แวนการ์ด/g, 'แวน\u2060การ์ด').replace(/มานา/g, 'มา\u2060นา').replace(/สกิล/g, 'สกิ\u2060ล').replace(/รอบ/g, 'ร\u2060อบ') : s; let c = `left:${o.cx !== undefined ? o.cx : o.x}px;top:${o.y}px;font-size:${o.s}px;color:${col(o.c || 'white')};`; if (o.op) c += `opacity:${o.op};`; if (o.ls) c += `letter-spacing:${o.ls / 100}em;`; if (o.lh) c += `line-height:${o.lh}px;`; if (o.w) c += `width:${o.w}px;white-space:pre-line;`; if (o.a) c += `text-align:${o.a};`; const tr = (o.cx !== undefined ? 'translateX(-50%) ' : '') + (o.r ? `rotate(${-o.r}deg)` : ''); if (tr) c += `transform:${tr};`; t.style.cssText = c; par.appendChild(t); return t };
  D.halfPath = (w, h, st, r0, rev) => { let d = ''; for (let y = 0, j = 0; y < h; y += st, j++) for (let x = (j % 2) * st / 2; x < w; x += st) { const r = r0 * (rev ? 1 - y / h : y / h); if (r > .7) d += `M${(x - r).toFixed(1)} ${y}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z` } return d };
  D.half = (par, w, h, st, r0, x, y, c, op, rev) => D.svg(par, w, h, `<path d="${D.halfPath(w, h, st, r0, rev)}" fill="${col(c)}" fill-opacity="${op}"/>`, x, y);
  // ปุ่มมีสามแบบ: on = งานหลักสีเหลือง, bare = แถวเมนูไม่มีพื้น, ปกติ = พื้นดำขอบบาง ทุกแบบชี้แล้วพื้นเป็นขาวตัวดำ
  D.btn = (par, x, y, w, h, txt, o = {}) => {
    const k = Math.round(h * .22), b = document.createElement('button'), on = !!o.on, s = o.s || h * .62; b.className = 'bt ' + (on ? o.on === 'w' ? 'onw' : 'on' : '') + (o.bare ? ' bare' : ''); b.style.cssText = `left:${x}px;top:${y}px;width:${w + k}px;height:${h}px`; b.setAttribute('aria-label', txt + (o.sub ? ' ' + o.sub : ''));
    D.svg(b, w + k, h, `<polygon class="bg" points="${k} 0 ${w + k} 0 ${w} ${h} 0 ${h}" fill="${col(on ? o.on === 'w' ? 'pick' : 'yellow' : 'btn')}" fill-opacity="${on ? 1 : o.bare ? 0 : .92}" ${on || o.bare ? '' : 'stroke="#fff" stroke-opacity=".26" stroke-width="1.5"'}/>` + (on || o.bare ? '' : `<polygon class="sw" points="${k} 0 ${w + k} 0 ${w} ${h} 0 ${h}"/>`));
    const r = document.createElement('div'); r.className = 'row'; r.style.cssText = `position:absolute;left:${k / 2 + (o.pad || 0)}px;width:${w - (o.pad || 0)}px;top:0;height:${h}px;display:flex;align-items:center;justify-content:${o.pad ? 'flex-start' : 'center'};gap:${o.gap || 10}px;pointer-events:none`; b.appendChild(r);
    const mk = (t, f, z, op) => { const e = document.createElement('div'); e.className = 't ' + f; e.style.cssText = `position:static;font-size:${z}px;color:${col(on ? 'ink' : 'white')};opacity:${op}`; e.textContent = t; r.appendChild(e); return e };
    b.main = mk(txt, 'L', s, 1); if (o.sub !== undefined) b.sub = mk(o.sub, 'TH', o.ss || 20, on ? .88 : .78); if (o.key) mk(o.key, 'BB key', 17, .8);
    b.dis = v => { b.classList.toggle('dis', !!v); b.disabled = !!v; return b };
    b.onclick = e => { e.stopPropagation(); FV.Sfx.ui(on ? 1 : 0); b.blur(); o.go && o.go(b) }; b.onpointerenter = () => !b.disabled && FV.Sfx.tick(); par.appendChild(b); return b;
  };
  // แถบหัวจอ: ชื่อหน้าบนกระดาษขาวตัดเฉียง คำอธิบายต่อท้ายบนแถบดำ
  D.bar = (par, title, sub, o = {}) => { const bg = D.poly(par, [0, 0, o.w || 1920, 0, o.w || 1920, 72, 0, 72], 'ink'), t = D.T(par, title, { s: 68, x: 64, y: 1 }), w = 64 + t.offsetWidth; bg.after(D.poly(par, [0, 0, w + 48, 0, w + 24, 88, 0, 88], 'plate')); if (sub) D.T(par, sub, { f: 'TH', s: 24, c: 'mute', x: w + 76, y: 17 }); return w + 76 };
  D.tone = t => FV.mix(t.dk, '#17161B', .4);
  // แผงสีเด็ค: เนื้อแผงเข้มลง เหลือสีสดเฉพาะขอบขวา มุมเรียง ซ้ายบน ขวาบน ขวาล่าง ซ้ายล่าง
  D.slab = (par, p, t, w = 12) => { D.poly(par, p, D.tone(t)); return D.poly(par, [p[2] - w, p[3], p[2], p[3], p[4], p[5], p[4] - w, p[5]], t.hex) };
  D.foot = par => D.poly(par, [0, 1000, 1920, 1000, 1920, 1080, 0, 1080], 'ink');

  // ไอคอนบทบาท: โล่ ดาบ เป้าเล็ง กากบาท วาดในช่อง 40 × 40
  const RI = { T: '<path d="M20 7L32 11V20C32 27 27 31 20 34C13 31 8 27 8 20V11Z"/>', F: '<path d="M31 6L34 9L20 25L15 20ZM11 19L21 29L18 32L8 22ZM12 26L14 28L9 34L6 31Z"/>', R: '<path fill-rule="evenodd" d="M18 5H22V10A10.5 10.5 0 0 1 30 18H35V22H30A10.5 10.5 0 0 1 22 30V35H18V30A10.5 10.5 0 0 1 10 22H5V18H10A10.5 10.5 0 0 1 18 10ZM20 14A6 6 0 1 0 20 26A6 6 0 1 0 20 14ZM20 17.5A2.5 2.5 0 1 1 20 22.5A2.5 2.5 0 1 1 20 17.5Z"/>', S: '<path d="M16 8H24V16H32V24H24V32H16V24H8V16H16Z"/>', P: '<path d="M20 34V20C10 20 8 12 8 8C16 8 20 12 20 18C20 12 24 8 32 8C32 14 28 20 20 20Z"/>', V: '<path d="M7 13L14 19L20 8L26 19L33 13L30 31H10Z"/>' };
  const IC = { fight: 'M5 5H11L25 21L21 25L5 11ZM35 5H29L15 21L19 25L35 11ZM9 22L18 31L15 34L12 31L7 36L4 33L9 28L6 25ZM31 22L22 31L25 34L28 31L33 36L36 33L31 28L34 25Z', supply: 'M20 3L36 11V29L20 37L4 29V11ZM20 8L11 12.5L20 17L29 12.5ZM8 16V27L18 32V21ZM32 16V27L22 32V21Z', card: 'M9 3H31V37H9ZM20 11L15 20L20 29L25 20Z', event: 'M24 2L7 23H18L14 38L33 16H22Z', market: 'M12 13V11A8 8 0 0 1 28 11V13H33L36 37H4L7 13ZM16 13H24V11A4 4 0 0 0 16 11Z', boss: 'M3 4C6 11 9 13 12 13C17 9 23 9 28 13C31 13 34 11 37 4C40 14 36 19 32 21C32 26 30 28 27 30V36H13V30C10 28 8 26 8 21C4 19 0 14 3 4ZM12 20L18 23L17 26L13 25ZM28 20L22 23L23 26L27 25Z', loot: 'M5 17C5 9 10 6 14 6H26C30 6 35 9 35 17ZM5 20H16V25H24V20H35V35H5ZM18 17H22V23H18Z', gold: 'M20 3A17 17 0 1 0 20 37A17 17 0 1 0 20 3ZM20 8A12 12 0 1 1 20 32A12 12 0 1 1 20 8ZM17 13H23V27H17Z', star: 'M20 2L25.5 14L38 15.500L28.500 24L31 37L20 30.500L9 37L11.500 24L2 15.500L14.500 14Z', cards: 'M4 9L21 4L28 31L11 36ZM24 5L36 8L31 34L30 34Z', repair: 'M31 4A10 10 0 0 0 20 17L5 31L10 36L24 21A10 10 0 0 0 36 10L30 15L25 10Z', heart: 'M4 5H11V11H16V5H24V11H29V5H36V18L32 22V36H24V28H16V36H8V22L4 18Z', xp: 'M20 4L36 19H28L20 12L12 19H4ZM20 19L36 34H28L20 27L12 34H4Z', crown: 'M5 11L13 18L20 6L27 18L35 11L32 33H8Z', turn: 'M20 5A15 15 0 1 0 35 20H29A9 9 0 1 1 20 11V17L31 8L20 0Z' };
  // ไอคอนเฉพาะของการ์ดพลังแต่ละใบ ชื่อตรงกับ FV.PERK ใช้ช่อง 40 × 40 เหมือนกัน
  Object.assign(IC, {
    iron: 'M8 4L15 7Q20 11 25 7L32 4L37 15L31 18V33L20 38L9 33V18L3 15ZM18.500 15V33H21.500V15Z', edge: 'M36 3L37 4L34 15L18 30L11 23L26 7ZM8 22L19 33L16 36L12.500 32.500L7 38L2 33L7.500 27.500L5 25Z',
    bastion: 'M6 3H12V7H17V3H23V7H28V3H34V15H30V28H10V15H6ZM17 17V25H23V17ZM11 30A4.500 4.500 0 1 0 11 39A4.500 4.500 0 1 0 11 30ZM29 30A4.500 4.500 0 1 0 29 39A4.500 4.500 0 1 0 29 30Z', sniper: 'M2 20L24 8L30 19L8 31ZM26 6L32 3L39 16L33 19ZM17 28L22 25.500L31 38H25ZM15 29L17 32L12 38H6Z',
    vamp: 'M2 7Q20 15 38 7L35 19Q20 25 5 19ZM8 22L16 25L13 37ZM32 22L24 25L27 37Z', choir: 'M14 6L35 2V27A5.500 5 0 1 1 30 22.500V11L19 13V32A5.500 5 0 1 1 14 27.500Z',
    battery: 'M14 2H26V6H32V38H8V6H14ZM22 10L12 24H19L17 34L28 20H21Z', crowd: 'M2 9H38V16A4 4 0 0 0 38 24V31H2V24A4 4 0 0 0 2 16ZM17.500 13V17.500H13V22.500H17.500V27H22.500V22.500H27V17.500H22.500V13Z',
    rich: 'M20 2L38 12V16H2V12ZM6 18H12V30H6ZM17 18H23V30H17ZM28 18H34V30H28ZM2 32H38V37H2Z', builder: 'M16 6H24V17H27V8A15 15 0 0 1 35 24H5A15 15 0 0 1 13 8V17H16ZM2 27H38V34H2Z',
    breaker: 'M13 3H27L37 12L31 18L26 14L22 18L38 33L33 38L18 22L13 27L3 17L14 8Z', champion: 'M11 3H29V7H37V13A9 9 0 0 1 28 21Q26 24 23 25V31H30V37H10V31H17V25Q14 24 12 21A9 9 0 0 1 3 13V7H11ZM7 11V13Q7 16 11 17V11ZM33 11H29V17Q33 16 33 13Z',
    runner: 'M14 11L23 19L34 23Q39 25 38 31H12V21Q9 21 7 18H12V16Q6 16 3 11H11ZM12 33H38V37H12ZM2 24H9V27H2ZM4 30H9V33H4Z', warder: 'M20 2L36 8V20C36 29 28 35 20 38C12 35 4 29 4 20V8ZM20 9L22.500 16L30 16.300L24 21L26.200 28.300L20 24L13.800 28.300L16 21L10 16.300L17.500 16Z',
    phoenix: 'M20 38L14 28Q3 26 2 8Q8 14 12 14Q10 8 12 2Q15 12 20 16Q25 12 28 2Q30 8 28 14Q32 14 38 8Q37 26 26 28Z', scholar: 'M2 7Q12 4 19 9V35Q12 30 2 33ZM38 7Q28 4 21 9V35Q28 30 38 33Z',
    veteran: 'M8 2H17L20 9L23 2H32L26 14H14ZM20 15A11.500 11.500 0 1 0 20 38A11.500 11.500 0 1 0 20 15ZM20 19L22 24L27.500 24.300L23.200 27.700L24.700 33L20 30L15.300 33L16.800 27.700L12.500 24.300L18 24Z' });
  D.icon = (k, x, y, z, c = '#fff', op = 1) => `<path transform="translate(${x} ${y}) scale(${z / 40})" d="${IC[k]}" fill="${c}" fill-rule="evenodd" fill-opacity="${op}"/>`;
  D.role = (r, x, y, z, c) => `<g transform="translate(${x} ${y}) scale(${z / 40})"><polygon points="20 0 38 10 38 30 20 40 2 30 2 10" fill="${c || FV.ROLE[r].col}" stroke="#17161B" stroke-width="3"/><g fill="#17161B">${RI[r]}</g></g>`;

  // ไอคอนคำสั่งยูนิต วาดในช่อง 24 × 24
  const OI = { hold: 'M9 1H15V9H20L12 18L4 9H9ZM2 20H22V23.500H2Z', roam: 'M12 .5L16.500 6H13.700V10.300H18V7.500L23.500 12L18 16.500V13.700H13.700V18H16.500L12 23.500L7.500 18H10.300V13.700H6V16.500L.5 12L6 7.500V10.300H10.300V6H7.500Z', die: 'M12 1C6 1 2 5 2 10.500C2 14 3.500 16.200 6 17.500V23H18V17.500C20.500 16.200 22 14 22 10.500C22 5 18 1 12 1ZM8 8.500A2.600 2.600 0 1 0 8 13.700A2.600 2.600 0 1 0 8 8.500ZM16 8.500A2.600 2.600 0 1 0 16 13.700A2.600 2.600 0 1 0 16 8.500Z' };
  D.ord = (k, x, y, z, c, edge) => `<path transform="translate(${x} ${y}) scale(${z / 24})" d="${OI[k]}" fill="${c || FV.ORD[k].col}" fill-rule="evenodd"${edge ? ' stroke="#17161B" stroke-width="5" stroke-linejoin="round" paint-order="stroke"' : ''}/>`;

  // ดาวห้าแฉก ตัวการ์ดอยู่ใน card.js
  const star = (x, y, r, f) => { let p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; p.push((x + Math.cos(a) * q).toFixed(1), (y + Math.sin(a) * q).toFixed(1)) } return `<polygon points="${p.join(' ')}" fill="${f}"/>` };
  D.star = star;
})();
