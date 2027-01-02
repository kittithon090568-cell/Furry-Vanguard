// ฉากคุยของเนื้อเรื่อง: อ่านบทแล้วแสดงทีละบรรทัด
(function () {
  const FV = window.FV, D = FV.D, { poly, T, half, btn } = D, S = FV.Story = {};   // บทอยู่ใน chapter1.js ถึง chapter5.js
  const WHO = { H: 'hero', M: 'mira', V: 'voss', P: 'rider', O: 'owl', R: 'rivet' }, NAME = { hero: ['HERO', ''], mira: ['MIRA', 'นายตรวจตั๋ว'], voss: ['VOSS', 'กัปตันสาย'], rider: ['RIDER', 'ผู้โดยสารท่าน้ำ'], owl: ['???', 'ผู้โดยสารประจำ'], rivet: ['RIVET', 'ช่างประจำโรงซ่อม'] }, FACE = ['calm', 'angry', 'shocked', 'sad', 'happy', 'shy'];
  const SIZE = { hero: [900, 158], mira: [960, 134], voss: [985, 104], owl: [690, 118], rivet: [690, 118] }, CUT = { owl: 'GR-08', rivet: 'CI-02' }, SLOT = { mid: 575, left: 170, right: 1080, farleft: -90, midleft: 430, farright: 1170, front: 620, behind: 1390 };
  const src = (w, f) => CUT[w] ? FV.URL[CUT[w]] : `art/story/${w}-${f}.webp?v=4`, KEY = 'fv-story';
  const parse = t => t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(l => {
    if (l[0] === '#') return { k: 'label', v: l.slice(1) };
    if (l[0] === '@') { const [c, ...a] = l.slice(1).split(/\s+/); return { k: c, a, v: a.slice(1).join(' ') } }
    if (l[0] === '?') return { k: 'ask', o: l.slice(1).split('|').map(o => o.split('>').map(x => x.trim())) };
    if (l[0] === '-') return { k: 'say', who: null, t: l.slice(1).trim() };
    const m = l.match(/^([HMVPOR]) (\w+) (.+)$/); if (!m) throw new Error('อ่านบทไม่ได้: ' + l); return { k: 'say', who: WHO[m[1]], f: m[2], t: m[3] };
  });
  S.parse = parse; S.faces = FACE;
  S.saved = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && FV.TALES[s.id] && s.i < parse(FV.TALES[s.id]).length ? s : null } catch (e) { return null } };
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null, words = t => seg ? [...seg.segment(t)].map(x => x.segment) : t.split(/( )/);

  let st, tale, L, on, busy, timer, log = [], auto = false, fast = false, wordsLeft = null, full = null, asking = null, away = false;   // away = กำลังออกจากฉาก ไม่รับปุ่มแล้ว
  const pics = {}; const preload = () => { for (const w in SIZE) for (const f of FACE) if (!pics[w + f]) { const i = pics[w + f] = new Image(); i.src = src(w, f) } };
  const save = () => { if (st.id !== 'quick') try { localStorage.setItem(KEY, JSON.stringify(st)) } catch (e) { } };
  const find = v => { const i = tale.findIndex(s => s.k === 'label' && s.v === v); if (i < 0) throw new Error('ไม่มีป้าย ' + v); return i };

  // ---------- โครงหน้าจอ
  const build = () => {
    const s = FV.UI.screen(); L = { s, bg: D.layer(s), cast: D.layer(s), card: D.layer(s), place: D.layer(s), box: D.layer(s), ask: D.layer(s) }; L.who = {}; L.cast.style.isolation = "isolate"; preload();
    const hit = document.createElement('div'); hit.className = 'hit'; hit.style.cssText = 'position:absolute;inset:0'; hit.onclick = () => tap(); L.cast.after(hit);
    const b = L.box, X = 1560, y0 = 832, y1 = 1044, r = 34, n = 18;   // กล่องคำพูดเป็นตั๋ว ฉีกตามรอยปรุด้านขวา
    const main = `M${96 + r} ${y0}H${X - n}a${n} ${n} 0 0 0 ${n * 2} 0H${1824 - r}a${r} ${r} 0 0 1 ${r} ${r}V${y1 - r}a${r} ${r} 0 0 1 ${-r} ${r}H${X + n}a${n} ${n} 0 0 0 ${-n * 2} 0H${96 + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y0 + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`, tail = `M${X} ${y0 + n}A${n} ${n} 0 0 0 ${X + n} ${y0}H${1824 - r}a${r} ${r} 0 0 1 ${r} ${r}V${y1 - r}a${r} ${r} 0 0 1 ${-r} ${r}H${X + n}A${n} ${n} 0 0 0 ${X} ${y1 - n}Z`;
    D.svg(b, 1920, 1080, `<path d="${main}" transform="translate(0 14)" fill="#DFA006"/><path d="${main}" fill="#1C0630"/><path d="${tail}" fill="#FDD741"/><path d="${main}" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>${Array.from({ length: 7 }, (_, i) => `<circle cx="${X}" cy="${y0 + 40 + i * 22}" r="5" fill="#fff"/>`).join('')}`);
    L.text = T(b, '', { f: 'BB', s: 34, lh: 54, c: 'white', x: 176, y: 866, w: 1330 }); L.name = D.layer(b);
    L.next = D.svg(b, 120, 120, '<circle class="hole" cx="60" cy="60" r="46" fill="#2A0840"/><path class="tri" d="M34 44H86L60 84Z" fill="#FDD741"/>', 1624, 880, 'vnext');
    const mk = (x, w, t, key, go) => { const e = btn(b, x, 778, w, 44, t, { s: 30, sub: key, ss: 17, go }); e.sub.className = 't BB key'; return e };
    L.bAuto = mk(1196, 128, 'AUTO', 'A', () => setAuto(!auto)); L.bFast = mk(1338, 122, 'FAST', 'F', () => setFast(!fast)); mk(1074, 108, 'LOG', 'L', () => S.log()); mk(1474, 122, 'SKIP', 'S', () => skip()); mk(1610, 150, 'MENU', 'Esc', () => leave());
    setAuto(auto); setFast(false);
    FV.Screens.keys = e => { const c = e.code; if (asking && /^Digit[1-9]$/.test(c)) { const b = asking[+c.slice(5) - 1]; if (b) b.click() } else if (c === 'Space' || c === 'Enter') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); tap() } else if (c === 'KeyL') S.log(); else if (c === 'KeyA') setAuto(!auto); else if (c === 'KeyF') setFast(!fast); else if (c === 'KeyS') skip(); else if (c === 'Escape') leave() };
  };
  const lit = (b, v) => { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); b.main.style.color = b.sub.style.color = 'var(--pen)' };
  const setAuto = v => { auto = v; lit(L.bAuto, v); if (v) { if (fast) setFast(false); if (full && !wordsLeft && !asking) wait() } else clearTimeout(timer) };
  const setFast = v => { fast = v; lit(L.bFast, v); if (v) { if (auto) { auto = false; lit(L.bAuto, false) } if (!asking && !busy && !away) tap() } };
  const quit = f => { if (away) return; stop(); away = true; f() }, leave = () => quit(on.menu);
  const stop = () => { clearTimeout(timer); clearInterval(L && L.type); wordsLeft = null; fast = false };
  // สิ่งที่เปิดปิดได้ในฉากหลัง เช่นคนถือโคมที่ท่าน้ำ
  const vis = () => L.bg.querySelectorAll('[data-v]').forEach(e => e.classList.toggle('off', !(st.vis || []).includes(e.dataset.v)));

  // ---------- ภาพ
  const setBg = (k, quick) => { const old = L.bg.firstChild, n = D.layer(L.bg, 'inplace'); if (quick) n.style.animation = 'none'; FV.Places[k](n); if (old) setTimeout(() => old.remove(), quick ? 0 : 520); L.cast.innerHTML = ""; L.who = {}; sign(); vis() };
  const put = (w, f, slot, quick) => {
    if (!SIZE[w]) return; let c = L.who[w]; const [h, y] = SIZE[w], X = SLOT[slot], flip = w === 'hero', turn = flip || slot === 'front' || slot === 'behind';
    if (!c) { c = L.who[w] = document.createElement('div'); c.className = 'vact ' + (quick ? '' : flip ? 'fromr' : 'froml'); c.style.cssText = `left:${X}px;top:${y}px;height:${h}px;width:${CUT[w] ? 720 : Math.round(h * 680 / (w === 'hero' ? 793 : 887))}px` + (flip ? ";clip-path:inset(0 0 20px 0)" : ""); const i = c.im = document.createElement('img'); i.alt = ''; i.draggable = false; if (CUT[w]) i.style.cssText = 'object-fit:contain;object-position:50% 100%'; c.appendChild(i); L.cast.appendChild(c) }
    c.sl = slot; c.im.style.transform = turn ? 'scaleX(-1)' : '';
    c.style.left = X + 'px'; if (c.f !== f) { c.im.src = src(w, f); if (c.f && !quick && (f === 'shocked' || f === 'angry')) { c.classList.remove('hop', 'shake', 'froml', 'fromr'); void c.offsetWidth; c.classList.add(f === 'angry' ? 'shake' : 'hop') } c.f = f }
  };
  const focus = w => { for (const k in L.who) { L.who[k].classList.toggle("dim", !!w && k !== w); L.who[k].style.zIndex = L.who[k].sl === 'behind' ? 0 : k === w || L.who[k].sl === 'front' ? 2 : 1 } L.bg.classList.toggle('lit', w === 'rider') };
  const showCard = (id, x = 372) => { L.card.innerHTML = ''; if (id) { const e = D.full(L.card, id, +x + 30, 24, .85, 1, 0); const w = D.layer(L.card, 'vcard'); w.appendChild(e); delete e.dataset.card } };
  const place = (t, n) => { L.place.innerHTML = ''; const p = D.layer(L.place, 'vplace'), a = T(p, n, { f: 'TH', s: 30, x: 0, y: 66 }), q = T(p, t, { f: 'L', s: 72, x: 60, y: 44 }), x = 60 + q.offsetWidth; a.style.left = x + 50 + 'px'; const w = x + 90 + a.offsetWidth; p.prepend(poly(p, [0, 48, w + 16, 48, w, 128, 0, 128], 'ink'), poly(p, [0, 48, x + 32, 48, x + 14, 128, 0, 128], 'plate')) };
  const name = w => { L.name.innerHTML = ''; if (!w) return; const [a0, b] = NAME[w], a = (st.call || {})[w] || a0, t = T(L.name, a, { s: 56, x: 160, y: 772 }), r = b ? T(L.name, b, { f: 'TH', s: 24, x: 0, y: 789 }) : null; if (r) r.style.left = 178 + t.offsetWidth + 'px'; const W = 196 + t.offsetWidth + (r ? r.offsetWidth + 20 : 0); L.name.prepend(poly(L.name, [142, 772, W + 16, 772, W, 842, 126, 842], 'yellow')) };

  // ---------- เดินบท
  const punch = () => { L.next.classList.remove('ready', 'punch'); void L.next.getBoundingClientRect(); L.next.classList.add('punch'); FV.Sfx.tap() };
  const wait = () => { clearTimeout(timer); if (fast) timer = setTimeout(tap, 130); else if (auto) timer = setTimeout(tap, 1100 + full.length * 48) };
  const done = () => { clearInterval(L.type); wordsLeft = null; L.text.textContent = full; L.next.classList.remove('punch'); L.next.classList.add('ready'); wait() };
  const say = s => {
    if (s.who) { put(s.who, s.f, st.cast[s.who] ? st.cast[s.who][1] : 'mid'); if (SIZE[s.who]) st.cast[s.who] = [s.f, st.cast[s.who] ? st.cast[s.who][1] : 'mid'] } focus(s.who); name(s.who);
    full = s.t; L.text.classList.toggle('think', !s.who); L.next.classList.remove('ready'); clearInterval(L.type); if (fast) return done();
    const w = words(full), a = document.createElement('span'), b = document.createElement('span'); b.style.opacity = 0; L.text.textContent = ''; L.text.append(a, b); let n = 0; wordsLeft = w; const tick = () => { if (!L.text.isConnected) return clearInterval(L.type); n++; a.textContent = w.slice(0, n).join(''); b.textContent = w.slice(n).join(''); if (n % 2) FV.Sfx.tick(); if (n >= w.length) done() }; tick(); if (wordsLeft) L.type = setInterval(tick, 62);
  };
  const act = { '!rules': () => FV.Screens.rules(), '!duel': () => quit(() => on.duel('ch1')), '!leave': () => quit(on.leave) };
  const ask = s => {
    stop(); lit(L.bFast, false); L.next.classList.remove('ready'); asking = []; L.ask.innerHTML = ''; const n = s.o.length, h = 66, y = 740 - n * 82; L.bg.classList.add("low");
    s.o.forEach(([t, to], i) => { const b = btn(L.ask, n > 2 ? 850 : 570, y + i * 82, 760, h, t, { s: 30, pad: 30, gap: 0, go: () => { if (away) return; if (to[0] === '!') return act[to](); asking = null; L.ask.innerHTML = ""; L.bg.classList.remove("low"); log.push(['เลือก', t]); st.i = find(to); step() } }); b.main.className = 't TH'; b.classList.add('vask'); b.style.animationDelay = i * .07 + 's'; asking.push(b) });
  };
  // ทำคำสั่งไปจนเจอบรรทัดที่ต้องรอผู้เล่น
  const step = () => {
    for (; ;) {
      const s = tale[st.i]; if (!s) return leave(); const a = s.a;
      if (s.k === 'say') { log.push([s.who ? nick(s.who) : '', s.t]); save(); return say(s) }
      if (s.k === 'ask') { save(); return ask(s) }
      st.i++;
      if (s.k === 'bg') { st.bg = a[0]; st.cast = {}; st.card = null; setBg(a[0], S.quiet); showCard(null) }
      else if (s.k === 'time') { if (!S.quiet) place(a[0], s.v) }
      else if (s.k === 'in') { st.cast[a[0]] = [a[1], a[2]]; put(a[0], a[1], a[2], S.quiet) }
      else if (s.k === 'out') { delete st.cast[a[0]]; const c = L.who[a[0]]; delete L.who[a[0]]; if (c) { c.classList.add('gone'); setTimeout(() => c.remove(), 420) } }
      else if (s.k === 'card') { st.card = a[0] || null; st.cx = a[1]; showCard(st.card, st.cx) }
      else if (s.k === "sign") { st.sign = 1; sign() }
      else if (s.k === 'show' || s.k === 'hide') { show(s); vis() }
      else if (s.k === 'call') call(s)
      else if (s.k === 'sfx') { if (!S.quiet && FV.Sfx[a[0]]) FV.Sfx[a[0]]() }
      else if (s.k === 'goto') st.i = find(a[0]);
      else if (s.k === 'by') st.i = find(a[0] + '-' + st.v[a[0]]);
      else if (s.k === 'deck') return quit(on.deck);
      else if (s.k === 'duel') return quit(() => on.duel(a[0] || 'ch1'));
      else if (s.k === 'end') return quit(() => { mark(st.id); try { localStorage.removeItem(KEY) } catch (e) { } FV.UI.wipe(S.end) });
      else if (s.k !== 'label') throw new Error('ไม่รู้จักคำสั่ง @' + s.k);
    }
  };
  const nick = w => (st.call || {})[w] || NAME[w][0], call = s => { st.call = { ...st.call, [s.a[0]]: s.a[1] } };
  const show = s => { st.vis = (st.vis || []).filter(v => v !== s.a[0]); if (s.k === 'show') st.vis.push(s.a[0]) };
  const tap = () => { if (away) return; if (FV.UI.modals.length && (auto || fast)) { clearTimeout(timer); timer = setTimeout(tap, 600); return } if (asking || !L || !L.s.isConnected || FV.UI.modals.length || busy) return; clearTimeout(timer); if (wordsLeft) return done(); if (!fast) punch(); busy = true; const s = L.s; setTimeout(() => { busy = false; if (!s.isConnected || away) return; st.i++; step() }, fast ? 0 : 90) };
  const skip = () => { if (asking || busy || away) return; stop(); const s = tale[st.i]; if (s && s.k === 'say') st.i++; S.quiet = true; try { if (tale[st.i] && tale[st.i].k !== 'say' && tale[st.i].k !== 'ask') hop(); while (tale[st.i] && tale[st.i].k === 'say') { const q = tale[st.i]; log.push([q.who ? nick(q.who) : '', q.t]); if (SIZE[q.who]) { const c = st.cast[q.who]; st.cast[q.who] = [q.f, c ? c[1] : 'mid'] } st.i++; const n = tale[st.i]; if (n && n.k !== 'say') hop() } if (tale[st.i] && tale[st.i].k !== 'ask') hop() } finally { S.quiet = false } if (tale[st.i]) { draw(); step() } };
  // ข้ามคำสั่งภาพโดยจำสถานะไว้ หยุดก่อนตัวเลือก เลือกเด็ค แข่ง และจบตอน
  const hop = () => { while (tale[st.i] && !['say', 'ask', 'deck', 'duel', 'end'].includes(tale[st.i].k)) { const s = tale[st.i++], a = s.a; if (s.k === 'bg') { st.bg = a[0]; st.cast = {}; st.card = null } else if (s.k === 'in') st.cast[a[0]] = [a[1], a[2]]; else if (s.k === 'out') delete st.cast[a[0]]; else if (s.k === 'card') { st.card = a[0] || null; st.cx = a[1] } else if (s.k === 'goto') st.i = find(a[0]); else if (s.k === 'by') st.i = find(a[0] + '-' + st.v[a[0]]); else if (s.k === "sign") st.sign = 1; else if (s.k === 'show' || s.k === 'hide') show(s); else if (s.k === 'call') call(s) } };
  const sign = () => L.bg.querySelectorAll(".sg1,.sg2").forEach(e => e.style.display = (e.classList.contains("sg2") === !!st.sign) ? "" : "none");
  const draw = () => { if (st.bg) { L.bg.innerHTML = ''; setBg(st.bg, true) } L.place.innerHTML = ''; for (const w in st.cast) put(w, st.cast[w][0], st.cast[w][1], true); showCard(st.card, st.cx); let i = st.i; while (i > 0 && tale[i].k !== 'say') i--; const s = tale[st.i]; if (s && s.k === 'ask' && tale[i].k === 'say') { focus(tale[i].who); name(tale[i].who); L.text.textContent = tale[i].t } };

  S.log = () => {
    clearTimeout(timer); const [o, b] = FV.Screens.sheet('LOG', 330, 150, 1260, 790);
    const d = document.createElement('div'); d.className = 'hit vlog'; d.tabIndex = 0; for (const [n, t] of log) { const r = document.createElement('div'), x = document.createElement('b'), p = document.createElement('p'); x.textContent = n; if (/[ก-๙]/.test(n)) x.className = 'th'; p.textContent = t; r.append(x, p); d.appendChild(r) } b.appendChild(d); d.scrollTop = 1e6; d.focus({ preventScroll: true });
    btn(b, 1390, 862, 150, 54, 'BACK', { on: 1, s: 38, go: () => { FV.UI.closeModal(o); if (auto && !asking && !wordsLeft) wait() } });
  };

  // ---------- แผนที่สาย: ใช้ทั้งหน้าจบตอนและหน้าเลือกตอน
  const DONE = 'fv-done', cleared = () => { try { return JSON.parse(localStorage.getItem(DONE)) || [] } catch (e) { return [] } }, mark = id => { try { localStorage.setItem(DONE, JSON.stringify([...new Set([...cleared(), id])])) } catch (e) { } };
  const map = (title, sub, pick) => {
    const s = FV.UI.screen(), a = D.layer(s), c = D.layer(s, 'in-f'), R = FV.ROUTE, got = cleared(), CH = FV.CHAPTERS; D.world(s, 'SUN'); D.field(a); D.bloom(a, 1660, 740, 220, 16, 'bk', { mis: 0 }); D.foot(a); D.bar(a, title, sub);
    const nx = CH.findIndex(k => !got.includes(k)), P = R.map((r, i) => [190 + i * 340, 560 - i * 44]), last = CH.reduce((m, k, i) => got.includes(k) ? i : m, -1), way = q => `M-40 590L${q.map(p => p.join(' ')).join('L')}`; let q = [['var(--bk)', 30], ['#fff', 14]].map(([c, w]) => `<path d="${way(P)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`).join(''); if (last >= 0) q += `<path d="${way(P.slice(0, last + 1))}" fill="none" stroke="#23B4FF" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>`;
    P.forEach(([x, y], i) => { const ok = got.includes(CH[i]), now = i === nx; q += `<circle cx="${x}" cy="${y}" r="${now ? 40 : 32}" fill="${ok ? '#23B4FF' : now ? 'var(--bk)' : '#fff'}" stroke="var(--bk)" stroke-width="9"/>` + (now ? `<g transform="translate(${x - 26} ${y - 27}) scale(.52)">${D.pawG('#FDD741')}</g>` : ok ? `<path d="M${x - 12} ${y}l9 9 16-18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : '') }); D.svg(c, 1920, 1080, q);
    R.forEach((r, i) => { const [x, y] = P[i], k = CH[i], ok = got.includes(k); T(c, i + 1, { s: 96, c: 'pen', op: ok || i === nx ? 1 : .6, x: x - 26, y: y - 158 }); T(c, r[0], { f: 'TH', s: 30, x: x - 28, y: y + 48 }); T(c, r[1], { f: 'BB', s: 22, op: .85, x: x - 28, y: y + 94 }); if (pick && k) btn(c, x - 32, y + 144, 210, 54, 'EP ' + (i + 1), { on: i === nx && 'w', s: 36, sub: ok ? 'เล่นอีกครั้ง' : 'เริ่มตอนนี้', go: () => pick(k) }); else if (ok) T(c, 'เล่นแล้ว', { f: 'BB', s: 22, x: x - 28, y: y + 138 }) }); return D.layer(s);
  };
  S.route = (h, begin) => { const c = map('STORY', 'เลือกตอนที่จะเล่น', begin); btn(c, 64, 1012, 220, 54, 'MENU', { s: 34, sub: 'กลับเมนู', go: h }); FV.Screens.keys = e => { if (e.code === 'Escape') h() } };
  S.end = () => {
    const i = FV.CHAPTERS.indexOf(st.id), next = FV.CHAPTERS[i + 1], play = id => () => FV.UI.wipe(() => S.start(id, on)), c = map('EP ' + (i + 1) + ' CLEAR', next ? 'จบตอน ' + FV.ROUTE[i][1] : 'จบเนื้อเรื่องแล้ว ขอบคุณที่ขึ้นรถเที่ยวนี้');
    btn(c, 64, 1012, 220, 54, 'MENU', { s: 34, sub: 'กลับเมนู', go: on.menu }); btn(c, 312, 1012, 290, 54, 'REPLAY', { s: 34, sub: 'เล่นตอนนี้ใหม่', go: play(st.id) }); if (next) btn(c, 1546, 1010, 300, 58, 'NEXT', { on: 1, s: 42, sub: 'ไปตอนที่ ' + (i + 2), go: play(next) }); FV.Sfx.win();
  };
  // บทที่กำลังเล่น ใช้เลือกข้อความและคู่แข่งของจออื่น
  Object.defineProperty(S, 'id', { get: () => st && st.id });

  const need = id => FV.needPlaces([...new Set(parse(FV.TALES[id]).filter(s => s.k === 'bg').map(s => s.a[0]))]);
  const go = () => { need(st.id); if (L) clearInterval(L.type); wordsLeft = null; asking = null; full = null; clearTimeout(timer); busy = away = false; tale = parse(FV.TALES[st.id]); build() };
  S.start = (id, h) => { on = h; log = []; st = { id, i: 0, v: {}, cast: {}, bg: null, card: null }; go(); step() };
  // กลับเข้าฉากที่ค้างไว้
  S.load = (s, h) => { on = h; log = []; st = s; go(); draw(); step() };
  S.resume = v => { Object.assign(st.v, v); go(); hop(); draw(); step(); save() };
  // หยุดบทที่เดินอยู่ ใช้ตอนกระโดดออกไปหน้าอื่นทันที
  S.live = () => !!(L && !away && L.s.isConnected);
  S.halt = () => { if (L) { stop(); setAuto(false); away = true } };
  S.back = () => { do st.i--; while (st.i > 0 && tale[st.i].k !== 'say'); go(); draw(); step() };
})();
