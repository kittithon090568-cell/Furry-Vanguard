// หน้าจัดทีม: ร้านค้าเลื่อนลงจากขอบบน ที่นั่งสำรองกลางล่าง ปุ่มกลมที่มุม และมุมขาย
// กติกาของหน้าจอ: สีเหลืองอำพันใช้กับสิ่งที่ควรทำต่อเพียงอย่างเดียว ที่เหลือเป็นสีเรียบ
(function () {
  const FV = window.FV, D = FV.D, { poly, T, btn } = D, Sfx = FV.Sfx, P = FV.Match.prototype;
  const L = FV.LAY, { BX, BW, SELL } = L, MINT = '#A8E62E', CORAL = '#FF6B5E', BLUE = '#FDD741';
  const nameOf = c => c.latin ? c.name.toUpperCase() : c.name;
  // ดาวสามดวง: ดวงที่ยังไม่ได้เป็นช่องจาง อ่านจากไกลได้ว่ากี่ดาว
  D.pips = (n, x, y, r, gap, max = 3, off = 'rgba(42,8,64,.18)') => { let q = ''; for (let i = 0; i < max; i++) q += D.star(x + i * gap, y, r, i < n ? FV.STARC[n] : off); return q };
  // ปุ่มกลม: วงแหวนรอบนอกเป็นหลอดบอกความคืบหน้า
  D.disc = (par, cx, cy, r, name, inner, go, o = {}) => { const b = document.createElement('button'); b.className = 'disc' + (o.cls ? ' ' + o.cls : ''); b.setAttribute('aria-label', name); b.style.cssText = `left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px`; D.svg(b, 2 * r, 2 * r, `<circle cx="${r + 5}" cy="${r + 6}" r="${r - 1}" fill="var(--edge)"/><circle cx="${r}" cy="${r}" r="${r - 2}" fill="${o.bg || '#FDD741'}" stroke="#1C0630" stroke-width="6"/>${inner}`); b.onclick = e => { e.stopPropagation(); b.blur(); go(b) }; b.onpointerenter = () => Sfx.tick(); par.appendChild(b); return b };
  D.arc = (c, r, a, b, col, w, op = 1) => { const p = t => [(c + Math.sin(t * Math.PI * 2) * r).toFixed(1), (c - Math.cos(t * Math.PI * 2) * r).toFixed(1)]; if (b - a > .999) return `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}"/>`; return `<path d="M${p(a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${p(b)}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}"/>` };
  const lockP = on => on ? 'M8 14V10A8 8 0 0 1 24 10V14H28V33H4V14ZM12.500 14H19.500V10A3.500 3.500 0 0 0 12.500 10ZM14 20V27H18V20Z' : 'M8 14V8A8 8 0 0 1 23.500 5.500L19.500 7.500A3.500 3.500 0 0 0 12.500 8V14H28V33H4V14ZM14 20V27H18V20Z';
  let gid = 0;

  Object.assign(P, {
    // ---------- ที่นั่งสำรอง: รูป บทบาท และดาวของทุกตัว
    drawBench() {
      const s = this.bench, me = this.me, n = me.rears.length, pl = this.nx && this.nx.k === 'place', lim = me.vg.c.g; s.innerHTML = '';
      const c = T(s, `ทีม ${n}/${me.cap}`, { f: 'TH', s: 24, c: pl ? 'pen' : 'fg', cx: 960, y: 873 }), w = c.offsetWidth / 2 + 22; c.before(D.svg(s, w * 2, 38, `<rect width="${w * 2}" height="38" rx="19" fill="${pl ? 'var(--yellow)' : 'var(--sf)'}" stroke="var(--bst)" stroke-width="2.5"/>`, 960 - w, 872));
      me.bench.forEach((u, i) => {
        const x = L.seat(i); D.svg(s, BW, 44, `<rect x="4" y="2" width="${BW - 8}" height="40" rx="6" fill="var(--sf)" fill-opacity="${u ? 1 : .66}" stroke="#fff" stroke-opacity="${u ? .9 : .4}" stroke-width="${u ? 2.5 : 2}"/>`, x, 1026); if (!u) return;
        const can = u.c.g <= lim, hot = this.sel === u || pl && can, e = document.createElement('div'); s.appendChild(e); e.style.cssText = `position:absolute;left:${x + 3}px;top:926px;width:122px;height:142px`; FV.Screens.img(e, u.id, 0, 0, 122, 98, 'contain'); e.className = 'hit bu'; e.dataset.uid = u.uid; e.dataset.card = u.id; e.dataset.star = u.star; e.setAttribute('aria-label', `${u.c.name} ${u.star} ดาว`);
        if (this.fresh === u.uid) { e.classList.add('pop'); this.fresh = 0 } if (this.drag && this.drag.on && this.drag.u === u || this.fly === u) e.classList.add('ghostw');
        let q = `<rect x="1" y="102" width="${BW - 8}" height="40" rx="6" fill="none" stroke="${hot ? 'var(--yellow)' : 'none'}" stroke-width="4"/><rect x="1" y="136" width="${BW - 8}" height="6" rx="3" fill="${FV.sig(u.id)}"/>` + D.role(u.role, 6, 103, 28) + D.pips(u.star, 55, 118, 12, 26, 3, 'rgba(255,255,255,.22)'); if (u.ord && u.ord !== 'roam') q += D.ord(u.ord, 98, 4, 22, 0, 1); D.svg(e, 122, 144, q);
      });
    },

    // ---------- ร้านค้า
    // เปิดเองทุกต้นรอบ หลบขึ้นไปตอนลากของหรือวางอุปกรณ์
    shopOpen(v, quiet) { if (this.mode !== 'prep' && v) return; if (v && this.handOpen) { this.handOpen = false; this.dirty.ride = true } if (v && this.bOn) this.openBuild(false); if (this.shopOn !== v && !quiet) Sfx.flip(); this.shopOn = v; this.dirty.shop = this.dirty.econ = this.dirty.coach = true; this.syncShop() },
    syncShop() { const s = this.shop; if (!s) return; const busy = this.drag && this.drag.on || this.bd && this.bd.on, on = !!this.shopOn && !this.bOn && !busy && !this.handOpen && !this.picking && this.mode === 'prep'; s.classList.toggle('up', !on); this.shopV = on; if (this.evL) this.evL.style.display = on ? 'none' : '' },
    drawShop() {
      const s = this.shop, me = this.me, E = this.E, combo = !(this.o.tut && E.round < 2) && FV.combo(this.t.key); s.innerHTML = '';
      const pan = D.svg(s, 1360, 258, `<path d="${D.perf(0, 0, 1360, 258, { e: 'lr', r: 26, R: 8, st: 32 })}" fill="var(--edge)" transform="translate(0 10)"/><path d="${D.perf(0, 0, 1360, 258, { e: 'lr', r: 26, R: 8, st: 32 })}" fill="#FDD741" stroke="#1C0630" stroke-width="6"/><path d="${D.perf(1152, 14, 194, 230, { e: '', r: 20 })}" fill="#1C0630"/>`, 280, 72); pan.classList.add('hit'); pan.style.cursor = 'default';
      me.shop.forEach((id, i) => {
        const x = L.SX + i * L.SW, y = L.SY, W = 214, H = 226, A = 134, g = document.createElement('div'); g.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${W}px;height:${H}px`; s.appendChild(g);
        if (!id) { const o = this.sold && this.sold[i]; D.svg(g, W, H, `<rect width="${W}" height="${H}" rx="10" fill="#fff" fill-opacity=".1"/>`); if (o) { const m = FV.Screens.img(g, o, 10, 9, W - 20, A - 9, 'contain'); m.style.filter = 'brightness(0)'; m.style.opacity = .22 } T(g, 'ซื้อแล้ว', { f: 'TH', s: 20, c: 'pale', cx: W / 2, y: 186 }); return }
        const c = FV.CARDS[id], R = FV.ROLE[c.role], sg = FV.sig(id), poor = me.gold < c.cost, own = E.copies(me, id, 1).length, up = own > 1, best = this.nx && this.nx.k === 'buy' && this.nx.i === i, late = c.g > me.vg.c.g, tx = best ? 'pen' : 'fg', k = 'sg' + gid++; g.className = 'shopc hit' + (poor ? ' poor' : ''); g.dataset.card = id; g.dataset.star = 1; g.tabIndex = -1; g.setAttribute('role', 'button'); g.setAttribute('aria-label', `ซื้อ ${c.name} ${c.cost} ทอง${up ? ' ครบ 3 ใบ ขึ้น 2 ดาว' : ''}`);
        D.svg(g, W, H, `<defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FV.mix(sg, '#ffffff', .4)}"/><stop offset="1" stop-color="${FV.mix(sg, '#2A0840', .12)}"/></linearGradient></defs><path d="M10 0H${W - 10}A10 10 0 0 1 ${W} 10V${A}H0V10A10 10 0 0 1 10 0Z" fill="url(#${k})"/>`, 0, 0, 'art');
        D.svg(g, W, A, `<circle cx="${W / 2}" cy="${A - 8}" r="66" fill="#fff" fill-opacity=".34"/>`, 0, 0, 'art'); const im = FV.Screens.img(g, id, 10, 9, W - 20, A - 9, 'contain'); im.classList.add('art'); im.style.objectPosition = '50% 100%';
        // ล่าง: ชื่อกับราคา บรรทัดบทบาทอยู่มุมภาพ
        D.svg(g, W, H, `<path d="M0 ${A}H${W}V${H - 10}A10 10 0 0 1 ${W - 10} ${H}H10A10 10 0 0 1 0 ${H - 10}Z" fill="${best ? 'var(--yellow)' : poor ? 'var(--bk)' : 'var(--royal)'}"/><path d="M10 0H${W - 10}A10 10 0 0 1 ${W} 10V${H - 10}A10 10 0 0 1 ${W - 10} ${H}H10A10 10 0 0 1 0 ${H - 10}V10A10 10 0 0 1 10 0Z" fill="none" stroke="#fff" stroke-width="3"/>` + (up || best ? `<rect x="-2" y="-2" width="${W + 4}" height="${H + 4}" rx="12" fill="none" stroke="#2A0840" stroke-width="10"/><rect x="-2" y="-2" width="${W + 4}" height="${H + 4}" rx="12" fill="none" stroke="${up ? MINT : 'var(--yellow)'}" stroke-width="6"/>` : ''));
        // บทบาทคร่อมรอยต่อ ใต้ชื่อบอกว่าตัวนี้ทำอะไร
        const rt = T(g, R.name, { f: 'TH', s: 20, c: 'pen', x: 42, y: A - 22 }); rt.before(D.svg(g, 42 + rt.offsetWidth + 24, 34, `<path d="${D.rr(0, 0, 58 + rt.offsetWidth, 34, 0, 12)}" fill="${FV.mix(R.col, '#FFFFFF', .68)}" stroke="var(--bk)" stroke-width="2"/>` + D.role(c.role, 5, 1, 32), 0, A - 24)); T(g, R.sum, { f: 'BB', s: 17.5, c: tx, op: .85, x: 14, y: A + 57 });
        D.svg(g, 72, 30, `<rect width="68" height="30" rx="8" fill="#2A0840" fill-opacity=".86"/>`, 6, 7); T(g, 'เกรด ' + c.g, { f: 'TH', s: 18, c: late ? '#FF9A85' : '#fff', cx: 40, y: 9 });
        const nm = nameOf(c), z = c.latin ? 32 : nm.length > 9 ? 18 : 21, tn = T(g, nm, { f: c.latin ? 'L' : 'TH', s: z, c: tx, x: 14, y: A + 37 - z * (c.latin ? .6 : .75) }); if (tn.offsetWidth > 138) { tn.style.fontSize = z * 138 / tn.offsetWidth + 'px' }
        D.svg(g, 30, 30, D.icon('gold', 0, 0, 24, best ? '#2A0840' : poor ? '#FF9A85' : '#FDD741'), W - 60, A + 25); T(g, c.cost, { s: 42, c: best ? 'pen' : poor ? '#FF9A85' : 'yellow', x: W - 31, y: A + 11 });
        if (up) { const e = T(g, 'ขึ้น 2 ดาว', { f: 'TH', s: 18, c: 'pen', x: 0, y: 9 }), w = e.offsetWidth + 18; e.style.left = W - w + 3 + 'px'; e.before(D.svg(g, w, 30, `<rect width="${w}" height="30" rx="8" fill="${MINT}"/>`, W - w - 6, 7)) } else if (own) { D.svg(g, 84, 30, `<rect width="80" height="30" rx="8" fill="#2A0840" fill-opacity=".86"/>` + [0, 1, 2].map(j => `<circle cx="${18 + j * 22}" cy="15" r="7" fill="${j < own ? '#fff' : 'none'}" stroke="#fff" stroke-opacity="${j < own ? 1 : .5}" stroke-width="2"/>`).join(''), W - 86, 7) }
        else if (combo && combo.includes(id)) { D.svg(g, 80, 28, '<rect width="74" height="28" rx="8" fill="#FDD741" stroke="#2A0840" stroke-width="2"/>', W - 80, 7); T(g, 'COMBO', { s: 22, c: 'pen', cx: W - 43, y: 7 }) }
        g.onclick = () => { const o = me.shop.slice(), r = E.buy(me, i); if (r) return this.err(r); this.sold = (this.soldR === o.length && this.sold) || []; this.soldR = o.length; this.sold[i] = id; if (!me.shop.some(Boolean)) setTimeout(() => { if (!me.shop.some(Boolean) && this.shopOn && !this.dead) this.shopOpen(false) }, 420) };
      });
      // ขวา: ทองที่เหลือ สุ่มใหม่ ล็อก
      const x = L.SX + 5 * L.SW + 4; D.svg(s, 34, 34, D.icon('gold', 0, 0, 34, '#FDD741'), x + 8, 96); T(s, me.gold, { s: 52, c: 'yellow', x: x + 50, y: 78 });
      const r = btn(s, x, 148, 172, 70, 'REFRESH', { s: 27, gap: 5, sub: '2 G', key: 'X', go: () => this.reroll() }); r.dis(me.gold < 2 && !(me.frees > 0));
      const k = btn(s, x, 230, 76, 58, '', { on: me.lock && 'w', go: () => { me.lock = !me.lock; this.toast(me.lock ? 'ล็อกร้านแล้ว การ์ดชุดนี้อยู่ถึงรอบหน้า' : 'ปลดล็อกแล้ว รอบหน้าได้การ์ดชุดใหม่'); this.dirty.shop = true } }); k.setAttribute('aria-label', me.lock ? 'LOCK ปลดล็อกร้าน' : 'LOCK ล็อกร้านไว้ถึงรอบหน้า'); D.svg(k, 32, 34, `<path class="ic" fill="${me.lock ? '#2A0840' : 'var(--fg)'}" fill-rule="evenodd" d="${lockP(me.lock)}"/>`, 29, 11);
      const h = btn(s, x + 94, 230, 78, 58, '', { go: () => this.shopOpen(false) }); h.setAttribute('aria-label', 'ซ่อนร้าน'); D.svg(h, 34, 30, '<path class="ic" fill="var(--fg)" d="M17 6L32 21L27 26L17 16L7 26L2 21Z"/>', 30, 14); this.syncShop();
    },

    // ---------- ปุ่มที่มุม: ซื้อ XP ซ้าย ทองกับร้านค้าขวา
    drawEcon() {
      const s = this.econ, me = this.me, E = this.E, top = me.lv >= FV.CFG.lvMax, need = FV.XP(me.lv), f = top ? 1 : me.xp / need, st = E.o.wait || 10, cap = E.intCap(), n = E.interest(me.gold); s.innerHTML = '';
      const R = 92, xp = D.disc(s, 120, 962, R, 'BUY XP 4 G', D.arc(R, 77, 0, 1, '#1C0630', 13, .2) + (f > 0 ? D.arc(R, 77, 0, f, '#1C0630', 13) : ''), () => this.xp(), { bg: '#86DCFF' }); xp.classList.toggle('poor2', me.gold < 4 || top);
      T(xp, 'LV', { s: 26, c: 'pen', cx: R, y: 22 }); T(xp, me.lv, { s: 84, c: 'pen', cx: R - 2, y: 32 }); T(xp, top ? 'MAX' : `${me.xp}/${need} XP`, { s: 26, c: 'pen', cx: R, y: 116 });
      this.tab(s, 120, 1022, top ? 'เลเวลสูงสุด' : 'ซื้อ XP  4 G', top ? '' : 'F');
      // วงแหวนรอบทองแบ่งเป็นช่อง ช่องละ 10 ทอง คือดอกเบี้ยรอบหน้า
      let q = ''; const N = cap, G = .018; for (let i = 0; i < N; i++) { const a = i / N + G, b = (i + 1) / N - G, p = i < n ? 1 : i === n ? (me.gold % st) / st : 0; q += D.arc(R, 77, a, b, '#1C0630', 13, .18); if (p > .02) q += D.arc(R, 77, a, a + (b - a) * p, '#1C0630', 13, i < n ? 1 : .5) }
      const on = !this.shopOn && this.nx && this.nx.k === 'buy', g = D.disc(s, 1800, 962, R, 'ร้านค้า', q, () => this.shopOpen(!this.shopV), { cls: 'gold' }); D.svg(g, 34, 34, D.icon('gold', 0, 0, 34, '#2A0840'), R - 17, 26); T(g, me.gold, { s: 84, c: 'pen', cx: R - 2, y: 46 }); this.tab(s, 1800, 1022, this.shopOn && !this.bOn ? 'ซ่อนร้าน' : 'เปิดร้าน', 'Space', on);
      const t = T(s, `ดอกเบี้ย +${n}`, { f: 'TH', s: 20, x: 0, y: 827 }), w = t.offsetWidth + 34; t.style.left = 1800 - t.offsetWidth / 2 + 'px'; const e = document.createElement('div'); e.className = 'hit goldh'; e.setAttribute('role', 'button'); e.setAttribute('aria-label', `ดอกเบี้ย รอบหน้าได้ ${n}`); e.style.cssText = `position:absolute;left:${1800 - w / 2}px;top:824px;width:${w}px;height:36px`; s.insertBefore(e, t); D.svg(e, w, 36, `<rect width="${w}" height="36" rx="18" fill="var(--sf)" stroke="var(--bst)" stroke-width="2.5"/>`); this.pk(e, v => { if (this.goldT) this.goldT.remove(); this.goldT = v ? this.goldTip() : null }); if (this.goldT) { this.goldT.remove(); this.goldT = null }
      btn(s, 1428, 1000, 232, 62, 'READY', { on: this.nx && this.nx.k === 'ready', s: 46, key: 'Enter', go: () => this.ready() });
    },
    // ป้ายใต้ปุ่มกลม บอกว่ากดแล้วได้อะไร กับแป้นที่ใช้แทน
    tab(s, cx, y, a, key, on) { const g = D.layer(s), t = T(g, a, { f: 'TH', s: 20, c: on ? 'pen' : 'fg', x: 0, y: y + 5 }), k = key ? T(g, key, { f: 'BB key', s: 15, c: on ? 'pen' : 'fg', op: .85, x: 0, y: y + 8 }) : null, w = t.offsetWidth + (k ? k.offsetWidth + 10 : 0) + 34, x = cx - w / 2; t.style.left = x + 17 + 'px'; if (k) k.style.left = x + 27 + t.offsetWidth + 'px'; g.prepend(D.svg(g, w, 40, `<rect x="1" y="1" width="${w - 2}" height="38" rx="19" fill="${on ? 'var(--yellow)' : 'var(--sf)'}" stroke="var(--bst)" stroke-width="2.5"/>`, x, y)) },
    goldTip() {
      const E = this.E, me = this.me, g = D.layer(this.hud, 'in-f'), st = E.o.wait || 10, cap = E.intCap(), n = E.interest(me.gold), x = 1344, y = 552, B = (X, Y, W, H, c, o = 1, r = 12) => D.svg(g, W, H, `<rect width="${W}" height="${H}" rx="${r}" fill="${c}" fill-opacity="${o}"/>`, X, Y); B(x - 3, y - 3, 506, 262, '#fff', 1, 15); B(x, y, 500, 256, 'var(--sf)'); T(g, `ดอกเบี้ยรอบหน้า +${n}`, { f: 'TH', s: 27, x: x + 28, y: y + 14 }); T(g, `เก็บทองข้ามรอบทุก ${st} ได้เพิ่ม 1`, { f: 'BB', s: 21, op: .85, x: x + 28, y: y + 56 });
      T(g, n < cap ? `เก็บอีก ${(n + 1) * st - me.gold} ทอง จะได้ +${n + 1}` : 'เต็มเพดานของสเตจนี้แล้ว', { f: 'BB', s: 21, x: x + 28, y: y + 86 }); if (E.o.plain) { T(g, 'แมตช์จริงเพดานเริ่มที่ +3\nแล้วเพิ่มสเตจละ 1 จนถึง +6', { f: 'BB', s: 21, lh: 32, op: .85, x: x + 28, y: y + 134 }); return g }
      T(g, 'เพดานเพิ่มทุกสเตจ', { f: 'TH', s: 20, op: .85, x: x + 28, y: y + 126 }); [3, 4, 5, 6].forEach((c, i) => { const on = c === cap, X = x + 28 + i * 113; B(X, y + 162, 104, 74, on ? 'var(--yellow)' : 'var(--royal)', 1, 8); T(g, 'สเตจ ' + (i + 1) + (i === 3 ? '+' : ''), { f: 'BB', s: 18, c: on ? 'pen' : 'fg', cx: X + 52, y: y + 166 }); T(g, '+' + c, { s: 38, c: on ? 'pen' : 'fg', cx: X + 52, y: y + 188 }) }); return g;
    },
    // ---------- มุมขายกับมุมเก็บของ โผล่เฉพาะตอนลาก
    corner(t, sub) { const s = this.sellL; s.innerHTML = ''; const z = D.layer(s, 'in-s'), [x, y] = SELL, W = 1920 - x, H = 1080 - y, v = D.svg(z, W, H, `<path class="z" d="M40 0H${W}V${H}H0V40Z" fill="var(--sf)" stroke="#fff" stroke-width="4"/><path d="M58 18H${W - 18}V${H - 18}H18V58Z" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="14 10"/>`, x, y); const a = T(z, t, { f: 'TH', s: 52, cx: x + W / 2, y: y + 34 }), b = T(z, sub, { f: 'TH', s: 23, cx: x + W / 2, y: y + 112 }), q = v.querySelector('.z'); q.hot = on => { q.setAttribute('fill', on ? '#FDD741' : 'var(--sf)'); a.style.color = b.style.color = on ? '#2A0840' : '#fff' }; return q },
    inSell(p) { return p.x >= SELL[0] && p.y >= SELL[1] },
  });
})();
