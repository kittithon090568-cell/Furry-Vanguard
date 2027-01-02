// เมนูแข่ง ห้องรอผู้เล่น และจอสรุปอันดับ
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, { poly, T, half, btn } = D;
  const clean = s => String(s || '').replace(/[^\p{L}\p{M}\p{N} _.-]/gu, '').trim().slice(0, 12), KEYS = ['CI', 'TI', 'GR', 'EC'], deckOk = k => KEYS.includes(k) ? k : 'CI';
  FV.cleanName = clean; const named = v => /[\p{L}\p{N}]/u.test(clean(v)); FV.hasName = () => named(FV.opt.name);
  const input = (par, x, y, w, h, o) => { const i = document.createElement('input'); i.type = 'text'; i.className = 'field hit ' + (o.th ? 'TH' : 'L'); i.maxLength = o.max; i.placeholder = o.ph || ''; i.value = o.v || ''; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', o.label); i.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${o.s}px;letter-spacing:${o.ls || 0}em`; par.appendChild(i); return i };
  const base = (s, t, sub, k) => { D.world(s, deckOk(k || FV.opt.deck)); const a = D.layer(s); D.field(a); D.foot(a); a.end = D.bar(a, t, sub); return a };
  // รหัสห้องมี 5 ตัว: คัดลอกแบบสำรองใช้กับเซิร์ฟเวอร์ในวงแลนที่ไม่ใช่ https ส่วนข้อความที่วางมาจะดึงเฉพาะรหัสออกมา
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch (e) { const i = document.createElement('textarea'), f = document.activeElement; i.value = t; i.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(i); i.select(); let ok = false; try { ok = document.execCommand('copy') } catch (e) { } i.remove(); if (f) f.focus(); return ok } };
  const pin = t => { t = String(t || '').toUpperCase(); const tag = t.match(/(?:ROOM|CODE|PIN|รหัส(?:ห้อง)?)[\s:=]*([A-HJKMNP-Z2-9]{5})(?![A-Z0-9])/), L = t.split(/[^A-Z0-9]+/).filter(q => /^[A-HJKMNP-Z2-9]{5}$/.test(q)); return tag ? tag[1] : L.find(q => /\d/.test(q)) || L[0] || t.replace(/[^A-Z0-9]/g, '').slice(0, 5) };
  const latin = t => /^[\x20-\x7e]+$/.test(t), who = (par, t, z, x, y, o = {}) => T(par, t, { ...o, f: latin(t) ? 'L' : 'TH', s: latin(t) ? z : z * .68, x, y: latin(t) ? y : y + z * .06 });

  // ---------- ตั้งชื่อ: ต้องผ่านหน้านี้ก่อนสร้างหรือเข้าห้องเสมอ แถวตัวอย่างคือแถวเดียวกับที่เพื่อนเห็นในห้อง
  S.name = go => {
    const s = FV.UI.screen(), a = base(s, 'YOUR NAME', 'ก่อนสร้างหรือเข้าห้อง'), l = D.layer(s, 'in-l'), c = D.layer(s, 'in-r'), t = D.layer(s), k = deckOk(FV.opt.deck), d = FV.TEAM[k];
    D.slab(l, -60, 112, 740, 856, d, 'r'); D.hero(l, k + '-06', 0, 200, 680, 640);
    T(c, 'WHO ARE YOU?', { s: 124, x: 800, y: 150 }); T(c, 'ตั้งชื่อให้เพื่อนในห้องรู้ว่าเป็นคุณ', { f: 'TH', s: 30, x: 804, y: 288 });
    const nm = input(c, 800, 372, 860, 110, { s: 60, th: 1, max: 12, ph: 'พิมพ์ชื่อที่นี่', v: clean(FV.opt.name), label: 'ชื่อผู้เล่น' }), num = T(c, '', { s: 44, x: 1690, y: 400 }), msg = T(c, '', { f: 'TH', s: 24, x: 804, y: 500 });
    T(c, 'เพื่อนจะเห็นคุณแบบนี้', { f: 'BB', s: 24, x: 804, y: 618 }); const row = D.layer(c);
    const next = () => { if (!named(nm.value)) { FV.Sfx.ui(0); msg.textContent = 'ต้องใส่ชื่อก่อน ใช้ตัวอักษรหรือตัวเลขอย่างน้อย 1 ตัว'; msg.style.color = 'var(--warn)'; return nm.focus() } FV.opt.name = clean(nm.value); FV.saveOpt(); go.ok() };
    const ok = btn(t, 1566, 1010, 280, 58, 'NEXT', { on: 1, s: 42, sub: 'ไปหน้าห้อง', go: next }); btn(t, 64, 1012, 150, 54, 'BACK', { s: 34, key: 'Esc', go: go.back });
    const draw = () => { const v = clean(nm.value), on = named(v), x = 800, y = 662, w = 1000, h = 126; num.textContent = v.length + '/12'; msg.textContent = 'ใช้ได้ทั้งไทยและอังกฤษ ไม่เกิน 12 ตัว'; msg.style.color = 'var(--mute)'; row.innerHTML = ''; poly(row, [x + 26, y, x + w, y, x + w - 26, y + h, x, y + h], on ? 'plate' : 'ink', { st: 'bk', sw: 5 }); poly(row, [x + 26, y, x + 196, y, x + 170, y + h, x, y + h], d.lt); S.img(row, k + '-06', x + 12, y + 4, 172, h - 8, 'contain'); if (on) who(row, v, 48, x + 222, y + 14, { c: 'selt' }); else T(row, 'ยังไม่มีชื่อ', { f: 'TH', s: 32, op: .6, x: x + 222, y: y + 16 }); T(row, d.name + '   PLAYER', { s: 30, op: .85, c: on ? 'selt' : 'fg', x: x + 222, y: y + 72 }); ok.dis(!on) };
    nm.oninput = draw; nm.onkeydown = e => { if (e.isComposing) return; if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); next() } else if (e.code === 'Escape') go.back() }; S.keys = e => { if (e.code === 'Escape') go.back(); else if (e.code === 'Enter') next() }; draw(); setTimeout(() => { if (nm.isConnected) nm.focus() }, 600);
  };

  // ---------- เมนูแข่ง: เด็คเลือกมาแล้วก่อนถึงหน้านี้ ที่นี่เหลือแค่สร้างห้องหรือเข้าห้อง
  S.play = go => {
    const s = FV.UI.screen(), a = base(s, 'MATCH', '6 คน จับคู่ใหม่ทุกรอบ ป้อมสุดท้ายที่เหลือชนะ'), l = D.layer(s, 'in-l'), c = D.layer(s, 'in-r'), t = D.layer(s);
    btn(t, 1676, 12, 180, 48, 'NAME', { s: 30, sub: 'เปลี่ยน', go: go.name }); const nw = who(t, clean(FV.opt.name), 40, 0, 12, { c: 'yellow' }); nw.style.left = 1652 - nw.offsetWidth + 'px'; const nl = T(t, 'ชื่อของคุณ', { f: 'TH', s: 22, c: 'pale', x: 0, y: 19 }); nl.style.left = 1632 - nw.offsetWidth - nl.offsetWidth + 'px';
    const msg = T(t, '', { f: 'TH', s: 24, c: 'yellow', x: 660, y: 1021, w: 1190 }), say = m => { msg.textContent = m; const n = s.querySelector('.pnote'); if (n) n.remove() }; let busy = false; const run = async f => { if (busy) return; busy = true; try { await f() } finally { busy = false } };
    // ซ้าย: เด็คและคอมโบที่เลือกไว้
    const deck = deckOk(FV.opt.deck), d = FV.TEAM[deck], C = FV.combo(deck), pc = FV.COMBO[deck].find(q => q.ids.length === C.length && q.ids.every(n => C.includes(FV.id(deck, n)))); D.slab(l, -60, 112, 980, 856, d, 'r'); D.hero(l, deck + '-06', 300, 96, 640, 560);
    T(l, d.name, { s: 120, c: '#fff', x: 64, y: 108, k: 'inked' }); const hw = T(l, d.how, { f: 'TH', s: 26, c: 'yellow', x: 90, y: 249 }); hw.before(D.path(l, D.rr(66, 244, hw.offsetWidth + 48, 48, 16), 'bk')); D.path(l, D.rr(30, 656, 850, 236, 34), 'bk'); T(l, pc ? pc.en : 'MY COMBO', { s: 44, c: 'yellow', x: 64, y: 676 }); T(l, pc ? pc.th : 'จัดเอง', { f: 'TH', s: 22, c: '#fff', op: .9, x: 64, y: 728 }).style.left = '64px';
    C.forEach((id, i) => { const w = Math.min(100, 690 / C.length), x = 64 + i * w, e = document.createElement('div'); e.className = 'hit'; e.dataset.card = id; e.dataset.star = 1; e.style.cssText = `position:absolute;left:${x}px;top:766px;width:${w - 6}px;height:104px`; l.appendChild(e); D.svg(e, w - 6, 104, D.pg([10, 0, w - 6, 0, w - 16, 104, 0, 104], 'hb')); S.img(e, id, 2, 8, w - 12, 88, 'contain'); D.svg(e, 26, 26, D.role(FV.CARDS[id].role, 0, 0, 25), 4, 2) }); btn(l, 64, 912, 370, 58, 'CHANGE DECK', { s: 40, sub: 'เด็คและคอมโบ', go: go.deck });
    const line = (y, h, b) => {
      D.path(c, D.rr(1018, y - 30, 850, 248, 32), 'edge').style.translate = '6px 9px';
      D.path(c, D.rr(1018, y - 30, 850, 248, 32), 'ink', { st: 'bk', sw: 5 });
      T(c, h, { s: 76, x: 1060, y: y - 4 });
      T(c, b, { f: 'BB', s: 27, lh: 40, x: 1062, y: y + 101, w: 466 });
    };
    line(236, 'CREATE', 'สร้างห้องแล้วส่งรหัสให้เพื่อน\nเล่นคนเดียวก็เติมบอตให้ครบได้'); const nr = btn(c, 1560, 338, 270, 60, 'NEW ROOM', { on: 1, s: 40, go: () => run(async () => { say('กำลังสร้างห้อง'); await go.create(say) }) });
    line(536, 'JOIN', 'ใส่รหัส 5 ตัวที่เพื่อนส่งให้'); const code = input(c, 1560, 560, 276, 60, { s: 44, max: 5, ph: 'CODE', ls: .1, label: 'รหัสห้อง' }); code.oninput = () => { code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); turn() }; const join = () => run(async () => { if (code.value.length !== 5) return say('รหัสห้องมี 5 ตัว'); say('กำลังเข้าห้อง ' + code.value); await go.join(code.value, say) }); code.onkeydown = e => { if (e.code === 'Enter') join() };
    const put = t => { const v = pin(t); if (!v) return say('ยังไม่ได้คัดลอกรหัสห้อง'); code.value = v; turn(); code.focus(); say(v.length === 5 ? `วางรหัส ${v} แล้ว กด ENTER ได้เลย` : 'รหัสห้องมี 5 ตัว') }; code.onpaste = e => { e.preventDefault(); put(e.clipboardData.getData('text')) };
    if (navigator.clipboard && navigator.clipboard.readText) btn(c, 1312, 563, 224, 54, 'PASTE', { s: 36, sub: 'วางรหัส', go: async () => { try { put(await navigator.clipboard.readText()) } catch (e) { say('เบราว์เซอร์ไม่ให้อ่านที่คัดลอกไว้ พิมพ์รหัสหรือกดวางในช่องแทน'); code.focus() } } });
    const en = btn(c, 1560, 638, 270, 60, 'ENTER', { on: 1, s: 40, go: join }), turn = () => { const k = code.value.length === 5; nr.classList.toggle('alt', k); en.classList.toggle('alt', !k) }; turn();   // สีฟ้าอยู่ที่ปุ่มเดียว ใส่รหัสครบแล้วย้ายมาที่ ENTER
    T(c, 'ความเร็ว 1X และเวลา Guard เท่ากันทุกคน\nภาพและเสียงตั้งได้ก่อนเริ่ม', { f: 'BB', s: 22, lh: 36, c: 'mute', x: 1062, y: 800 }); btn(c, 1560, 806, 270, 56, 'SETTINGS', { s: 38, sub: 'ตั้งค่า', go: () => S.settings(null, 1) });
    btn(t, 64, 1012, 150, 54, 'BACK', { s: 34, key: 'Esc', go: go.back }); S.keys = e => { if (e.code === 'Escape') go.back() };
  };

  // ---------- ห้องรอ: ที่นั่ง 6 ที่ เจ้าของห้องเติมบอตและกดเริ่ม
  class Lobby {
    constructor(net, go) {
      this.net = net; this.go = go; this.seats = []; this.bots = []; this.info = {}; this.s = FV.UI.screen(); this.x0 = base(this.s, 'ROOM').end; this.H = D.layer(this.s, 'in-r'); this.L = D.layer(this.s, 'in-f'); this.note = net.solo ? 'ต่อเซิร์ฟเวอร์ห้องไม่ได้ ห้องนี้เล่นกับบอตได้อย่างเดียว' : '';
      net.listen(m => this.recv(m)); net.onlost = () => this.end('หลุดจากเซิร์ฟเวอร์'); S.keys = e => { if (e.code === 'Escape') this.quit() }; this.iv = setInterval(() => { if (this.h !== this.net.host || this.n !== this.net.on.join()) { this.h = this.net.host; this.n = this.net.on.join(); this.push(); this.draw() } }, 200); this.draw();
    }
    get host() { return this.net.host === this.net.id }
    recv(m) {
      if (this.dead) return;
      if (m.t === 'join') { const i = m.info || {}; this.info[m.id] = { id: m.id, name: clean(i.name) || 'PLAYER ' + m.id, deck: deckOk(i.deck) }; this.push(); this.draw(); return }
      if (m.t === 'gone') { delete this.info[m.id]; this.push(); this.draw(); return }
      if (m.t === 'deck') { const p = this.info[m.f]; if (p) { p.deck = deckOk(m.d); this.push(); this.draw() } return }
      if (m.f !== this.net.host) return;
      if (m.t === 'seats' && Array.isArray(m.bots)) { if (!this.host) { this.bots = m.bots.slice(0, 5).map(b => ({ id: b.id, name: clean(b.name), deck: deckOk(b.deck), bot: true })) } this.draw(); return }
      if (m.t === 'start' && Array.isArray(m.seats) && m.seats.length > 1) { const seats = m.seats.slice(0, FV.SEATS).map(p => ({ id: p.id, name: clean(p.name) || 'PLAYER', deck: deckOk(p.deck), bot: !!p.bot })); if (!seats.some(p => p.id === this.net.id)) return this.end('ห้องเริ่มไปแล้ว'); this.stop(); this.go.start(this.net, seats) }
    }
    get people() { return Object.values(this.info).filter(p => this.net.on.includes(p.id)).sort((a, b) => a.id - b.id) }
    push() { if (!this.host) return; const k = JSON.stringify(this.bots) + this.net.on; while (this.bots.length + this.people.length > FV.SEATS) this.bots.pop(); if (k === this.k0) return; this.k0 = k; this.net.send('seats', { bots: this.bots }) }
    addBot(n = 1) { const used = new Set(this.bots.map(b => b.name)); for (const [name, deck] of FV.BOTS.slice().sort(() => Math.random() - .5)) { if (!n || this.bots.length + this.people.length >= FV.SEATS) break; if (used.has(name)) continue; let id = 101; while (this.bots.some(b => b.id === id)) id++; this.bots.push({ id, name, deck, bot: true }); n-- } this.push(); this.draw() }
    start() { const seats = [...this.people, ...this.bots]; if (seats.length < 2) return; this.net.lock(); this.net.send('start', { seats }) }
    stop() { this.dead = true; clearInterval(this.iv); if (this.shut) this.shut(); this.shut = null }
    end(m) { this.stop(); this.net.leave(); this.go.back(m) }
    quit() { this.end() }
    draw() {
      if (this.dead) return; const s = this.L, P = this.people, seats = [...P, ...this.bots], me = this.net.id, my = P.find(p => p.id === me); s.innerHTML = '';
      const cd = T(s, this.net.code, { s: 62, c: 'yellow', x: this.x0, y: 4, ls: 5 }), x1 = this.x0 + 30 + cd.offsetWidth - (this.net.solo ? 206 : 0); if (!this.net.solo) btn(s, x1, 12, 170, 48, this.cp ? 'COPIED' : 'COPY CODE', { s: 30, go: async () => { const ok = await copy(this.net.code); if (this.dead) return; this.cp = ok; this.note = ok ? `คัดลอก ${this.net.code} แล้ว ส่งให้เพื่อนได้เลย` : 'คัดลอกไม่ได้ บอกรหัส 5 ตัวนี้ให้เพื่อนแทน'; this.draw(); clearTimeout(this.cpt); this.cpt = setTimeout(() => { this.cp = false; this.note = ''; this.draw() }, 2600) } }); T(s, this.note || 'ให้เพื่อนใส่รหัสนี้ที่ช่อง JOIN', { f: 'BB', s: 22, c: 'pale', x: x1 + 206, y: 20 });
      const s1 = s, age = (performance.now() - (this.born = this.born || performance.now())) / 1000; for (let i = 0; i < FV.SEATS; i++) { const s = D.layer(s1, 'rowin'); s.style.animationDelay = .1 + i * .055 - age + 's';   // วาดซ้ำระหว่างเปิดตัวให้เล่นต่อจากเดิม
        const p = seats[i], x = 64, y = 124 + i * 142, w = 1130, h = 126, mine = p && p.id === me, ink = mine ? 'selt' : 'fg'; poly(s, [x + 26, y, x + w, y, x + w - 26, y + h, x, y + h], mine ? 'plate' : p ? 'ink' : '#FFE79A', { st: 'bk', sw: p ? 5 : 3, cls: p ? '' : 'seat0' });
        if (!p) { T(s, 'OPEN', { s: 50, c: 'mute', x: x + 224, y: y + 32 }); if (this.host) btn(s, x + 900, y + 36, 160, 54, '+ BOT', { s: 36, go: () => this.addBot() }); else T(s, 'รอผู้เล่น', { f: 'TH', s: 24, op: .7, x: x + 940, y: y + 44 }); continue }
        poly(s, [x + 26, y, x + 196, y, x + 170, y + h, x, y + h], FV.TEAM[p.deck].lt); S.img(s, p.deck + '-06', x + 12, y + 4, 172, h - 8, 'contain'); who(s, p.name, 48, x + 222, y + 14, { c: ink }); T(s, `${FV.TEAM[p.deck].name}   ${p.bot ? 'BOT' : p.id === this.net.host ? 'HOST' : 'PLAYER'}`, { s: 30, c: ink, op: .85, x: x + 222, y: y + 72 });
        if (mine) { btn(s, x + 706, y + 36, 170, 54, 'DECK', { s: 36, sub: 'เปลี่ยน', go: () => { FV.opt.deck = KEYS[(KEYS.indexOf(p.deck) + 1) % 4]; FV.saveOpt(); this.info[me].deck = FV.opt.deck; this.net.send('deck', { d: FV.opt.deck }); this.draw() } }); btn(s, x + 900, y + 36, 160, 54, 'COMBO', { s: 36, go: () => { this.shut = S.combo(p.deck, { modal: true, ok: () => { this.shut = null }, back: () => { this.shut = null } }) } }) } if (p.bot && this.host) btn(s, x + 900, y + 36, 160, 54, 'OUT', { s: 36, go: () => { this.bots = this.bots.filter(b => b !== p); this.push(); this.draw() } });
      }
      if (my && this.dk !== my.deck) { const d = FV.TEAM[this.dk = my.deck], H = this.H, o = H.querySelector('.hero'); D.world(this.s, d.key); if (!this.Hs) { this.Hs = D.layer(H); this.Hh = D.layer(H); this.Ht = D.layer(H) } this.Hs.innerHTML = this.Ht.innerHTML = ''; D.slab(this.Hs, 1250, 112, 740, 856, d, 'l'); if (o) { o.className = 'hero hout'; setTimeout(() => o.remove(), 360) } D.hero(this.Hh, d.key + '-06', 1240, 200, 680, 560); const g = D.layer(this.Ht, 'swap'); T(g, d.name, { s: 110, c: '#fff', x: 1310, y: 776, k: 'inked' }); const hw = T(g, d.how, { f: 'TH', s: 26, c: 'yellow', x: 1330, y: 905 }); hw.before(D.path(g, D.rr(1306, 900, hw.offsetWidth + 48, 48, 16), 'bk')) }
      btn(s, 64, 1012, 150, 54, 'LEAVE', { s: 34, key: 'Esc', go: () => this.quit() }); btn(s, 244, 1012, 220, 54, 'SETTINGS', { s: 34, sub: 'ตั้งค่า', go: () => S.settings(null, 1) }); const n = seats.length; if (this.host) { btn(s, 1230, 1012, 300, 54, 'FILL BOTS', { s: 34, sub: n < FV.SEATS ? `เติมให้ครบ ${FV.SEATS}` : 'ครบแล้ว', go: () => this.addBot(FV.SEATS) }).dis(n >= FV.SEATS); btn(s, 1566, 1010, 280, 58, 'START', { on: 1, s: 42, sub: n < 2 ? 'ต้องมี 2 คนขึ้นไป' : `${n} คน`, go: () => this.start() }).dis(n < 2) } else T(s, 'รอเจ้าของห้องกดเริ่ม', { f: 'TH', s: 26, c: '#fff', x: 1590, y: 1021 });
    }
  }
  FV.Lobby = Lobby;

  // ---------- สรุปอันดับ
  S.rank = (P, win, go) => {
    const s = FV.UI.screen(), a = base(s, 'STANDINGS', `${P.players.length} คน จบที่รอบ ${P.r}`, P.me.deck), b = D.layer(s, 'in-l'), c = D.layer(s, 'in-r'), n = win ? 1 : P.me.place, k = P.me.deck; FV.Music.won = win ? s : null; D.slab(b, -60, 112, 930, 856, FV.TEAM[k], 'r'); D.hero(b, k + '-06', 40, 310, 720, 600);
    D.path(b, D.rr(-60, 142, 460, 240, 54), 'edge').style.transform = 'translate(6px,12px)'; D.path(b, D.rr(-60, 142, 460, 240, 54), 'bk'); T(b, '#' + n, { s: 240, c: win ? 'yellow' : '#fff', x: 66, y: 120 }); const nt = T(b, win ? 'ป้อมของคุณเหลือเป็นหลังสุดท้าย' : `ยืนอยู่ได้ ${P.r} รอบ`, { f: 'TH', s: 28, c: 'yellow', x: 66, y: 903 }); nt.before(D.path(b, D.rr(40, 898, nt.offsetWidth + 52, 54, 18), 'bk'));
    const c1 = c, table = () => { c1.innerHTML = ''; P.players.slice().sort((x, y) => (x.place || 0) - (y.place || 0) || y.life - x.life).forEach((p, i) => { const c = D.layer(c1, 'rowin'); c.style.animationDelay = .12 + i * .06 + 's'; const y = 160 + i * 132, x = 960, w = 896, h = 116, me = p.id === P.id, ink = me ? 'selt' : 'fg'; poly(c, [x + 24, y, x + w, y, x + w - 24, y + h, x, y + h], me ? 'plate' : 'ink', { st: 'bk', sw: 5 });  T(c, p.place ? '#' + p.place : '-', { s: 64, c: ink, x: x + 44, y: y + 18 }); poly(c, [x + 164, y, x + 324, y, x + 300, y + h, x + 140, y + h], FV.TEAM[p.deck].lt); S.img(c, p.deck + '-06', x + 150, y + 4, 164, h - 8, 'contain'); who(c, p.name, 44, x + 352, y + 30, { c: ink }); T(c, p.life > 0 ? `FORT ${p.life}` : 'OUT', { s: 40, c: ink, op: p.life > 0 ? 1 : me ? .85 : .6, x: x + 740, y: y + 32 }) }) }; table(); S.rankTable = table;
    const d = D.layer(s); btn(d, 1566, 1010, 280, 58, 'PLAY AGAIN', { on: 1, s: 42, go: go.again }); btn(d, 64, 1012, 220, 54, 'MENU', { s: 34, sub: 'กลับเมนู', go: go.menu });
  };
})();
