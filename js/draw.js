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
  D.T = (par, s, o) => { const t = document.createElement('div'); t.className = 't ' + (o.f || 'L') + (o.k ? ' ' + o.k : ''); t.textContent = s; let c = `left:${o.cx !== undefined ? o.cx : o.x}px;top:${o.y}px;font-size:${o.s}px;color:${col(o.c || 'white')};`; if (o.op) c += `opacity:${o.op};`; if (o.ls) c += `letter-spacing:${o.ls / 100}em;`; if (o.lh) c += `line-height:${o.lh}px;`; if (o.w) c += `width:${o.w}px;white-space:pre-line;`; if (o.a) c += `text-align:${o.a};`; const tr = (o.cx !== undefined ? 'translateX(-50%) ' : '') + (o.r ? `rotate(${-o.r}deg)` : ''); if (tr) c += `transform:${tr};`; t.style.cssText = c; par.appendChild(t); return t };
  D.halfPath = (w, h, st, r0, rev) => { let d = ''; for (let y = 0, j = 0; y < h; y += st, j++) for (let x = (j % 2) * st / 2; x < w; x += st) { const r = r0 * (rev ? 1 - y / h : y / h); if (r > .7) d += `M${(x - r).toFixed(1)} ${y}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z` } return d };
  D.half = (par, w, h, st, r0, x, y, c, op, rev) => D.svg(par, w, h, `<path d="${D.halfPath(w, h, st, r0, rev)}" fill="${col(c)}" fill-opacity="${op}"/>`, x, y);
  // ปุ่มมีสามแบบ: on = งานหลักสีเหลือง, bare = แถวเมนูไม่มีพื้น, ปกติ = พื้นดำขอบบาง ทุกแบบชี้แล้วพื้นเป็นขาวตัวดำ
  D.btn = (par, x, y, w, h, txt, o = {}) => {
    const k = Math.round(h * .22), b = document.createElement('button'), on = !!o.on, s = o.s || h * .62; b.className = (on ? 'on' : '') + (o.bare ? ' bare' : ''); b.style.cssText = `left:${x}px;top:${y}px;width:${w + k}px;height:${h}px`; b.setAttribute('aria-label', txt + (o.sub ? ' ' + o.sub : ''));
    D.svg(b, w + k, h, `<polygon class="bg" points="${k} 0 ${w + k} 0 ${w} ${h} 0 ${h}" fill="${col(on ? 'yellow' : 'ink')}" fill-opacity="${on ? 1 : o.bare ? 0 : .92}" ${on || o.bare ? '' : 'stroke="#fff" stroke-opacity=".42" stroke-width="1.5"'}/>`);
    const r = document.createElement('div'); r.className = 'row'; r.style.cssText = `position:absolute;left:${k / 2 + (o.pad || 0)}px;width:${w - (o.pad || 0)}px;top:0;height:${h}px;display:flex;align-items:center;justify-content:${o.pad ? 'flex-start' : 'center'};gap:${o.gap || 10}px;pointer-events:none`; b.appendChild(r);
    const mk = (t, f, z, op) => { const e = document.createElement('div'); e.className = 't ' + f; e.style.cssText = `position:static;font-size:${z}px;color:${col(on ? 'ink' : 'white')};opacity:${op}`; e.textContent = t; r.appendChild(e); return e };
    b.main = mk(txt, 'L', s, 1); if (o.sub !== undefined) b.sub = mk(o.sub, 'TH', o.ss || 20, .88); if (o.key) mk(o.key, 'BB key', 17, .8);
    b.dis = v => { b.classList.toggle('dis', !!v); b.disabled = !!v; return b };
    b.onclick = e => { e.stopPropagation(); FV.Sfx.ui(on ? 1 : 0); b.blur(); o.go && o.go(b) }; b.onpointerenter = () => !b.disabled && FV.Sfx.tick(); par.appendChild(b); return b;
  };
  // แถบหัวจอ: ชื่อหน้าบนกระดาษขาวตัดเฉียง คำอธิบายต่อท้ายบนแถบดำ
  D.bar = (par, title, sub, o = {}) => { const bg = D.poly(par, [0, 0, o.w || 1920, 0, o.w || 1920, 72, 0, 72], 'ink'), t = D.T(par, title, { s: 68, c: 'ink', x: 64, y: 1 }), w = 64 + t.offsetWidth; bg.after(D.poly(par, [0, 0, w + 48, 0, w + 24, 88, 0, 88], 'white')); if (sub) D.T(par, sub, { f: 'TH', s: 24, x: w + 76, y: 17 }); return w + 76 };
  D.foot = par => D.poly(par, [0, 1000, 1920, 1000, 1920, 1080, 0, 1080], 'ink');

  // ไอคอนบทบาท: โล่ ดาบ เป้าเล็ง กากบาท วาดในช่อง 40 × 40
  const RI = { T: '<path d="M20 7L32 11V20C32 27 27 31 20 34C13 31 8 27 8 20V11Z"/>', F: '<path d="M31 6L34 9L20 25L15 20ZM11 19L21 29L18 32L8 22ZM12 26L14 28L9 34L6 31Z"/>', R: '<path fill-rule="evenodd" d="M18 5H22V10A10.5 10.5 0 0 1 30 18H35V22H30A10.5 10.5 0 0 1 22 30V35H18V30A10.5 10.5 0 0 1 10 22H5V18H10A10.5 10.5 0 0 1 18 10ZM20 14A6 6 0 1 0 20 26A6 6 0 1 0 20 14ZM20 17.5A2.5 2.5 0 1 1 20 22.5A2.5 2.5 0 1 1 20 17.5Z"/>', S: '<path d="M16 8H24V16H32V24H24V32H16V24H8V16H16Z"/>', P: '<path d="M20 34V20C10 20 8 12 8 8C16 8 20 12 20 18C20 12 24 8 32 8C32 14 28 20 20 20Z"/>', V: '<path d="M7 13L14 19L20 8L26 19L33 13L30 31H10Z"/>' };
  D.role = (r, x, y, z, c) => `<g transform="translate(${x} ${y}) scale(${z / 40})"><polygon points="20 0 38 10 38 30 20 40 2 30 2 10" fill="${c || FV.ROLE[r].col}" stroke="#0C0D11" stroke-width="3"/><g fill="#0C0D11">${RI[r]}</g></g>`;

  // ---------- การ์ดตั๋วรถไฟ
  const star = (x, y, r, f) => { let p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; p.push((x + Math.cos(a) * q).toFixed(1), (y + Math.sin(a) * q).toFixed(1)) } return `<polygon points="${p.join(' ')}" fill="${f}"/>` };
  D.star = star;
  const motif = (t, k, big) => { let s = ''; const z = big ? 1 : .5;
    if (k === 'GR') { [[60, 40, -20], [250, -30, 25], [330, 190, 60], [90, 230, -45], [210, 120, 8]].forEach(([x, y, r], i) => { s += `<path transform="translate(${x * z} ${y * z}) scale(${z}) rotate(${r})" d="M75 0C150 70 150 160 75 230C0 160 0 70 75 0Z" fill="${i % 2 ? t.dk : t.lt}" fill-opacity="${i % 2 ? .75 : .5}"/>` }); return s }
    if (k === 'EC') return `<g transform="scale(${z})"><circle cx="310" cy="190" r="214" fill="${t.lt}" fill-opacity=".35"/><circle cx="310" cy="190" r="180" fill="${t.lt}" fill-opacity=".95"/><circle cx="322" cy="184" r="166" fill="#12021F"/></g>`;
    if (k === 'CI') { const cx = big ? 330 : 165, cy = big ? 250 : 140, R = big ? 620 : 320; for (let i = 0; i < 9; i++) { const g = (i * 20 - 85) * Math.PI / 180 + Math.PI, h = g + .16; s += `<polygon points="${cx} ${cy} ${(cx + Math.cos(g) * R).toFixed(0)} ${(cy + Math.sin(g) * R).toFixed(0)} ${(cx + Math.cos(h) * R).toFixed(0)} ${(cy + Math.sin(h) * R).toFixed(0)}" fill="${t.lt}" fill-opacity=".55"/>` } } else for (let i = 0; i < 4; i++) { const m = big ? 1 : .5; s += `<path transform="translate(${(-30 - i * 18) * m} ${(big ? 120 : 124) * (big ? 1 : .5) + i * (big ? 84 : 46)}) scale(${m})" d="M0 50C70 0 120 0 180 45S300 95 360 45S480 0 580 50V${big ? 400 : 420}H0Z" fill="${i % 2 ? t.dk : t.lt}" fill-opacity="${i % 2 ? .7 : .55}"/>` } return s };
  D.defs = () => {
    let teeth = ''; for (let i = 0; i < 20; i++) teeth += `L${480 - i * 24 - 5} 720 a7 7 0 0 1 -14 0 `;
    const TK = 'M0 0H208L236 28V256a10 10 0 0 0 0 20V330H0V276a10 10 0 0 0 0 -20Z', TF = `M0 0H432L480 48V452a17 17 0 0 0 0 34V720 ${teeth}L0 720V486a17 17 0 0 0 0 -34Z`;
    let s = '<clipPath id="k1"><polygon points="4 4 206 4 232 30 232 266 4 266"/></clipPath><clipPath id="k2"><polygon points="0 0 432 0 480 48 480 470 0 470"/></clipPath>';
    for (const k of ['CI', 'TI', 'GR', 'EC']) { const t = FV.TEAM[k];
      s += `<g id="c-${k}"><path d="${TK}" transform="translate(7 9)" fill="#0C0D11" fill-opacity=".5"/><path d="${TK}" fill="#0C0D11"/><g clip-path="url(#k1)"><rect width="236" height="266" fill="${t.hex}"/>${motif(t, k)}<polygon points="0 266 0 180 236 232 236 266" fill="${t.dk}" fill-opacity=".85"/><path transform="translate(0 150)" d="${D.halfPath(236, 100, 10, 5)}" fill="#0C0D11" fill-opacity=".5"/></g></g>`;
      s += `<g id="f-${k}"><path d="${TF}" transform="translate(14 18)" fill="#0C0D11" fill-opacity=".5"/><path d="${TF}" fill="#F7F1DF"/><g clip-path="url(#k2)"><rect width="480" height="470" fill="${t.hex}"/>${motif(t, k, 1)}<polygon points="0 470 0 300 480 410 480 470" fill="${t.dk}" fill-opacity=".85"/><path transform="translate(0 270)" d="${D.halfPath(480, 200, 15, 7.5)}" fill="#0C0D11" fill-opacity=".55"/></g></g>` }
    s += `<g id="c-back"><path d="${TK}" transform="translate(7 9)" fill="#0C0D11" fill-opacity=".5"/><path d="${TK}" fill="#fff"/><polygon points="7 7 205 7 229 31 229 323 7 323" fill="#0F37A8"/><polygon points="7 323 7 210 229 60 229 150" fill="#12E0FF" fill-opacity=".9"/><circle cx="118" cy="160" r="78" fill="#0C0D11" stroke="#fff" stroke-width="5"/><circle cx="118" cy="160" r="62" fill="none" stroke="#12E0FF" stroke-width="2"/><path transform="translate(80 118)" d="M14 0H62Q74 0 74 14V58Q74 70 62 70H14Q2 70 2 58V14Q2 0 14 0ZM12 12V36H64V12ZM12 48V58H26V48ZM50 48V58H64V48ZM16 74H28L20 88H6ZM48 74H60L70 88H56Z" fill="#fff" fill-rule="evenodd"/><text x="22" y="308" font-size="27" class="L" fill="#fff">FURRY VANGUARD</text></g>`;
    const h = document.createElementNS(NS, 'svg'); h.style.cssText = 'position:absolute;width:0;height:0'; h.innerHTML = `<defs>${s}</defs>`; document.body.appendChild(h);
  };
  const pwr = (c, st) => c.trig ? c.pow : c.pow + ((st || 1) - 1) * FV.CFG.starPow;
  // การ์ดย่อ 236 × 330
  D.card = (par, id, x, y, k = 1, st = 1, r = 0, o = {}) => {
    const c = FV.CARDS[id], e = document.createElement('div'); e.className = 'card ' + (o.k || ''); e.style.cssText = `left:${x}px;top:${y}px;width:${236 * k}px;height:${330 * k}px;${r ? `transform:rotate(${-r}deg);` : ''}`; if (!o.nozoom) e.dataset.card = id; e.dataset.star = st;
    let s = `<use href="#c-${c.team}"/><image href="${FV.URL[id]}" x="-4" y="44" width="250" height="196" preserveAspectRatio="xMidYMid meet"/><polygon points="-6 -8 66 -8 52 54 -6 54" fill="#FFE92E"/><text class="L" x="14" y="45" font-size="72" fill="#0C0D11">${c.g}</text><polygon points="-6 232 222 226 212 272 -14 276" fill="#fff"/>`;
    if (c.pool) s += D.role(c.role, 2, 60, 46);
    s += c.latin ? `<text class="L" x="10" y="267" font-size="46" fill="#0C0D11" transform="rotate(-1.5 10 267)">${c.name.toUpperCase()}</text>` : `<text class="TH" x="12" y="262" font-size="${c.name.length > 13 ? 22 : 27}" fill="#0C0D11" transform="rotate(-1.5 12 262)">${c.name}</text>`;
    s += `<text class="L" x="12" y="319" font-size="54" fill="#FFE92E">${pwr(c, st)}</text>`;
    if (c.trig) s += `<polygon points="138 288 230 288 222 316 130 316" fill="${{ CRITICAL: '#FFE92E', HEAL: '#41E08A', DRAW: '#FF5A2A', FRONT: '#12E0FF' }[c.trig]}"/><text class="L" x="146" y="311" font-size="28" fill="#0C0D11">${{ CRITICAL: 'CRITICAL', HEAL: 'HEAL', DRAW: 'DRAW', FRONT: 'FRONT' }[c.trig]}</text>`;
    else for (let i = 0; i < 3; i++) if (i < st) s += star(157 + i * 25, 303, 12, '#FFE92E');
    const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 236 330'); v.setAttribute('width', 236 * k); v.setAttribute('height', 330 * k); v.innerHTML = s; e.appendChild(v); par.appendChild(e); return e;
  };
  D.back = (par, x, y, k = 1, r = 0) => { const e = document.createElement('div'); e.className = 'card'; e.style.cssText = `left:${x}px;top:${y}px;width:${236 * k}px;height:${330 * k}px;${r ? `transform:rotate(${-r}deg)` : ''}`; e.innerHTML = `<svg viewBox="0 0 236 330" width="${236 * k}" height="${330 * k}"><use href="#c-back"/></svg>`; par.appendChild(e); return e };
  // การ์ดเต็ม 480 × 720
  D.full = (par, id, x, y, k = 1, st = 1, r = 0) => {
    const c = FV.CARDS[id], t = FV.TEAM[c.team], e = document.createElement('div'); e.className = 'card'; e.style.cssText = `left:${x}px;top:${y}px;width:480px;height:720px;transform:scale(${k}) rotate(${-r}deg)`;
    let s = `<use href="#f-${c.team}"/><polygon points="0 96 58 96 58 470 0 470" fill="#0C0D11"/><rect x="27" y="130" width="4" height="262" fill="#fff" fill-opacity=".35"/>`;
    for (let g = 0; g < 4; g++) { const on = g === c.g; s += `<circle cx="29" cy="${368 - g * 62}" r="${on ? 15 : 8}" fill="${on ? '#FFE92E' : '#0C0D11'}" stroke="#fff" stroke-width="${on ? 4 : 3}"/>` }
    s += `<image href="${FV.URL[id]}" x="48" y="50" width="490" height="380" preserveAspectRatio="xMidYMax meet"/><polygon points="-10 -14 134 -14 104 104 -10 104" fill="#FFE92E"/><text class="L" x="28" y="88" font-size="136" fill="#0C0D11">${c.g}</text><text class="LB" x="0" y="0" font-size="17" fill="#0C0D11" transform="translate(20 92) rotate(-90)">GRADE</text>`;
    s += `<polygon points="8 410 452 392 434 470 -10 480" fill="#0C0D11"/><polygon points="-6 400 440 382 424 458 -22 470" fill="#fff"/>` + (c.latin ? `<text class="L" x="20" y="455" font-size="82" fill="#0C0D11" transform="rotate(-2 20 455)">${c.name.toUpperCase()}</text>` : `<text class="TH" x="18" y="446" font-size="${c.name.length > 13 ? 36 : 44}" fill="#0C0D11" transform="rotate(-2 18 446)">${c.name}</text>`) + `<text class="L" x="352" y="428" font-size="28" fill="${t.hex}" transform="rotate(-2 352 428)">${c.id}</text>`;
    s += `<line x1="22" y1="490" x2="458" y2="490" stroke="#0C0D11" stroke-opacity=".4" stroke-width="2" stroke-dasharray="7 7"/><polygon points="24 502 234 502 226 530 16 530" fill="${t.hex}"/><polygon points="0 596 480 586 480 648 0 648" fill="${t.hex}"/><polygon points="12 602 112 600 104 636 4 638" fill="#FFE92E"/><text class="L" x="16" y="628" font-size="25" fill="#0C0D11">${c.trig || c.token ? 'BONUS' : t.name + ' ×' + t.need}</text><rect y="648" width="480" height="64" fill="#0C0D11"/><text class="LB" x="22" y="688" font-size="20" fill="#fff" fill-opacity=".75">POWER</text><text class="L" x="78" y="704" font-size="74" fill="#FFE92E">${pwr(c, st)}</text><text class="LB" x="244" y="688" font-size="20" fill="#fff" fill-opacity=".75">SHIELD</text><text class="L" x="296" y="694" font-size="38" fill="#fff">${c.shield}</text>`;
    if (!c.trig) for (let i = 0; i < 3; i++) s += star(388 + i * 36, 681, 16, i < st ? '#FFE92E' : 'rgba(255,255,255,.18)');
    D.svg(e, 480, 720, s); D.T(e, c.type, { f: 'TH', s: 16, x: 32, y: 504 }); D.T(e, c.a, { f: 'BB', s: c.a.length > 78 ? 16.5 : 18, lh: c.a.length > 78 ? 21 : 25, c: 'ink', x: 24, y: c.a.length > 78 ? 533 : 537, w: 436 }); D.T(e, c.b, { f: 'BB', s: 15, lh: 19, x: 124, y: 603, w: 348 });
    if (c.token) { D.svg(e, 480, 40, D.pg([14, 0, 470, 0, 460, 36, 4, 36], 'ink'), 0, 732); D.T(e, 'โทเคน ไม่นับชื่อในโบนัสทีม', { f: 'TH', s: 18, c: 'yellow', x: 26, y: 736 }) }
    else if (c.pool) { const R = FV.ROLE[c.role]; D.svg(e, 480, 84, D.pg([14, 0, 470, 0, 456, 78, 0, 78], 'ink') + D.role(c.role, 16, 13, 52), 0, 730); D.T(e, `${R.name}  มานาเต็ม ${R.mp}`, { f: 'TH', s: 21, c: R.col, x: 80, y: 737 }); D.T(e, R.skill, { f: 'BB', s: 17, x: 80, y: 770 }) }
    else if (!c.pool && !c.trig) { D.svg(e, 480, 40, D.pg([14, 0, 470, 0, 460, 36, 4, 36], 'ink'), 0, 732); D.T(e, c.gc ? 'ใช้ Guard จากมือในแมตช์นี้' : 'แมตช์นี้ใช้จากมือ: Guard หรือจ่ายค่าสกิล', { f: 'TH', s: 18, c: 'yellow', x: 26, y: 736 }) }
    par.appendChild(e); return e;
  };
})();
