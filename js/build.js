// วางอุปกรณ์กั้นทางก่อนเริ่มสู้: แท่นฉายโฮโลแกรม 3D เงาโฮโลแกรมบนช่อง ซ่อม เก็บ และปุ่มซูม
(function () {
  const FV = window.FV, T = window.THREE, D = FV.D, { poly, btn } = D, tx = D.T, Sfx = FV.Sfx, V = FV.V, P = FV.Match.prototype, KIND = FV.KIND, KEYS = FV.BUILDS, COLS = FV.GEO.COLS;
  const X0 = 462, PW = 164, Y0 = 716, SH = 196, BAR = 908, CY = '#7DF0FF';

  // ---------- แท่นฉาย: จอใสซ้อนบน HUD วาดโมเดลจริงเป็นแสง
  let SD = null;
  class Stand {
    constructor() {
      const c = this.c = document.createElement('canvas'), r = this.r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, powerPreference: 'high-performance' }); c.className = 'holo'; c.style.cssText = `position:absolute;left:${X0}px;top:${Y0}px;width:${PW * KEYS.length}px;height:${SH}px;pointer-events:none`; r.setPixelRatio(2); r.setSize(PW * KEYS.length, SH, false); r.setScissorTest(true); r.setClearColor(0, 0); r.autoClear = false; this.t = 0;
      const glow = m => Object.assign(m, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, premultipliedAlpha: true, depthWrite: false });
      this.cam = new T.PerspectiveCamera(26, PW / SH, .1, 30); this.cam.position.set(0, 1.7, 4.3); this.cam.lookAt(0, .56, 0);
      const cone = () => new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying float y;varying vec2 u;void main(){u=uv;y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,k;varying float y;varying vec2 u;void main(){float a=pow(1.-y,1.7)*.3*(.8+.2*sin(u.x*60.+t*2.))*k;gl_FragColor=vec4(vec3(.2,.85,1.)*a,0.);}' });
      this.items = KEYS.map(k => { const s = new T.Scene(), g = FV.Holo.geo(k), m = new T.Mesh(g, FV.Holo.mat()), base = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false })); glow(m.material); m.material.depthFunc = T.LessEqualDepth; g.computeBoundingBox(); const b = g.boundingBox, z = b.getSize(V(0, 0, 0)), f = 1.18 / Math.max(z.y * 1.05, Math.hypot(z.x, z.z)); const o = new T.Group(); o.add(base, m); o.scale.setScalar(f); m.renderOrder = 2; base.renderOrder = 1; s.add(o); const cn = new T.Mesh(new T.CylinderGeometry(.72, .34, 1.35, 48, 1, true), glow(cone())); cn.position.y = .66; cn.renderOrder = 3; s.add(cn); const rg = [[.34, .4], [.5, .52], [.62, .66]].map(([a, q]) => { const e = new T.Mesh(new T.RingGeometry(a, q, 64), glow(new T.MeshBasicMaterial({ color: '#38E8FF', transparent: true }))); e.rotation.x = -Math.PI / 2; e.renderOrder = 4; s.add(e); return e }); return { k, s, o, m, cn, rg, h: 0, by: b.min.y * f } });
    }
    draw(dt, hot, ok) {
      this.t += dt; const r = this.r, t = this.t; r.setScissor(0, 0, PW * KEYS.length, SH); r.clear();
      this.items.forEach((q, i) => { const on = hot === q.k, can = ok(q.k); q.h += ((on ? 1 : 0) - q.h) * Math.min(1, dt * 10); const u = q.m.material.uniforms; u.t.value = t + i; u.c.value.set(can ? '#38E8FF' : '#5B7280'); u.o.value = 0; q.o.rotation.y = -.6 + t * (.55 + q.h * .7) + i; q.o.position.y = .12 - q.by + Math.sin(t * 1.7 + i) * .025 + q.h * .07; q.cn.material.uniforms.t.value = t + i; q.cn.material.uniforms.k.value = (can ? .75 : .3) + q.h * .7; q.rg.forEach((e, j) => { e.material.color.setScalar(1).set('#38E8FF').multiplyScalar((can ? .42 : .18) + q.h * .55 + (j === 1 ? Math.sin(t * 3 + i) * .12 : 0)) }); r.setViewport(i * PW, 0, PW, SH); r.setScissor(i * PW, 0, PW, SH); r.render(q.s, this.cam) });
    }
  }

  // ---------- เงาโฮโลแกรมบนสนาม
  Object.assign(FV.Props.prototype, {
    ghost(k, c, l, ok) {
      if (!k) { if (this.gh) this.gh.visible = false; return } if (!this.gh) { this.gh = new T.Mesh(FV.Holo.geo(k), FV.Holo.mat()); this.gh.renderOrder = 30; this.g.add(this.gh) } const m = this.gh; m.geometry = FV.Holo.geo(k); m.material.uniforms.c.value.set(ok ? '#38E8FF' : '#FF4B3A'); m.visible = true; const p = this.st.cellPos(0, l * COLS + c); m.position.set(p.x, FV.Props.Y0 + .02, p.z);
    },
    // ของจริงก่อตัวจากล่างขึ้นบนใต้แสงโฮโลแกรม
    form(b, col) { const o = this.of(b); if (!o || !o.body) return; const h = b.k === 'house' ? 3 : 1.35, m = new T.Mesh(b.k === 'house' ? new T.BoxGeometry(2.7, h, 2.7).translate(0, h / 2, 0) : o.body.geometry, FV.Holo.mat(col)); m.scale.setScalar(1.02); m.renderOrder = 31; o.body.add(m); const u = m.material.uniforms; this.st.tween(520, k => { u.t.value = this.st.time; u.cut.value = FV.Props.Y0 + h * (1.05 - k); u.o.value = 1 }, k => k).then(() => { m.removeFromParent(); m.material.dispose() }) },
  });

  const hint = (M, p, t, bad) => { const g = M.hintL; g.innerHTML = ''; if (!t) return; const e = tx(g, t, { f: 'TH', s: 22, c: bad ? 'white' : 'ink', x: 0, y: 0 }), w = e.offsetWidth + 44, x = Math.max(8, Math.min(1912 - w, p.x + 22)), y = Math.max(84, p.y - 58); g.prepend(poly(g, [x + 10, y, x + w, y, x + w - 10, y + 40, x, y + 40], bad ? 'cinder' : 'white')); e.style.left = x + 22 + 'px'; e.style.top = y + 3 + 'px' };

  Object.assign(P, {
    // ปุ่มสลับระหว่างจัดทีมกับวางของ อยู่ที่เดิมเสมอ
    drawTog() { const s = this.togL; if (!s) return; s.innerHTML = ''; const b = this.bOn, n = this.me.bp; this.togB = btn(s, 1484, 838, 240, 52, b ? 'TEAM' : 'BUILD', { on: !b && n > 0 && this.E.round < 3, s: 38, sub: b ? 'กลับไปจัดทีม' : `${n} แต้ม`, key: 'B', go: () => this.openBuild(!this.bOn) }); this.togB.setAttribute('aria-label', b ? 'กลับไปจัดทีม' : 'วางอุปกรณ์') },
    openBuild(on, k, keep) {
      if (this.mode !== 'prep' || this.hold) return; this.pickR(null); if (this.drag && !keep) this.endDrag(null); this.sel = null; this.bOn = on; this.setTool(on ? k || null : null); this.bench.style.display = this.shop.style.display = on ? 'none' : ''; this.dirty.build = this.dirty.bench = true; if (!on) this.buildL.innerHTML = ''; else Sfx.holo(); this.coachK2 = null; this.dirty.coach = true;
    },
    setTool(k) { if (k) this.pickR(null); this.tool = k; this.bc = null; if (this.st.props) this.st.props.ghost(null); this.st.hiCells(); if (this.hintL) this.hintL.innerHTML = ''; this.dirty.build = true; if (k && KIND[k] && this.bOn) this.paintCells(null) },
    drawBuild() {
      const s = this.buildL, me = this.me, E = this.E; if (!s || !this.bOn) return; s.innerHTML = ''; poly(s, [X0 - 10, Y0 + 40, 1476, Y0 + 40, 1466, BAR, X0 - 20, BAR], 'ink', { op: .86 }); if (!SD) SD = new Stand(); s.appendChild(SD.c);
      tx(s, me.bp, { s: 84, c: me.bp ? 'yellow' : 'white', cx: 392, y: 774 }); tx(s, `แต้มก่อสร้าง\nรอบหน้า +${FV.BUILD.per}`, { f: 'TH', s: 20, lh: 28, x: 322, y: 852 });
      KEYS.forEach((k, i) => {
        const q = KIND[k], x = X0 + i * PW, on = this.tool === k, can = me.bp >= q.cost, g = document.createElement('div'); g.className = 'hit stand'; g.dataset.k = k; g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${q.th} ${q.cost} แต้ม`); g.style.cssText = `position:absolute;left:${x}px;top:${Y0 + 20}px;width:${PW}px;height:${1072 - Y0 - 20}px`; s.appendChild(g); const h = BAR - Y0 - 20;
        if (on) D.svg(g, PW, 100, D.pg([12, 0, PW - 2, 0, PW - 14, 92, 0, 92], 'yellow'), 0, h + 8); tx(g, q.th, { f: 'TH', s: q.th.length > 12 ? 19 : 23, c: on ? 'ink' : 'white', cx: PW / 2, y: h + (q.th.length > 12 ? 17 : 14), op: can ? 1 : .5 }); let z = ''; for (let j = 0; j < q.cost; j++) z += `<polygon points="${j * 20 + 5} 0 ${j * 20 + 18} 0 ${j * 20 + 13} 16 ${j * 20} 16" fill="${on ? '#0C0D11' : can ? '#FFE92E' : '#6b6f7a'}"/>`; D.svg(g, 80, 16, z, PW / 2 - q.cost * 10 + 1, h + 54); tx(g, i + 1, { f: 'BB', s: 17, c: on ? 'ink' : 'white', op: .7, x: 18, y: h + 70 });
        g.onpointerenter = () => { this.bHot = k; this.tipB() }; g.onpointerleave = () => { if (this.bHot === k) { this.bHot = null; this.tipB() } };
      });
      this.tipE = D.layer(s); this.tipB(); const go = t => () => { this.setTool(this.tool === t ? null : t); Sfx.ui(1) }; btn(s, 1296, 762, 168, 42, 'FIX', { on: this.tool === 'fix', s: 30, sub: 'ซ่อม 1 แต้ม', ss: 18, go: go('fix') }); btn(s, 1296, 810, 168, 42, 'REMOVE', { on: this.tool === 'scrap', s: 30, sub: 'เก็บคืน', ss: 18, go: go('scrap') }); btn(s, 1296, 858, 168, 42, 'AUTO', { s: 30, sub: 'จัดให้', ss: 18, go: () => this.autoBuild() });
    },
    tipB() { const g = this.tipE; if (!g) return; g.innerHTML = ''; const k = this.bHot || (KIND[this.tool] ? this.tool : null), q = KIND[k]; tx(g, q ? `${q.tip}  ความทน ${q.hp}` : this.tool === 'fix' ? 'แตะของที่เสียหายเพื่อซ่อม อาคารซ่อมได้ครั้งละครึ่ง' : this.tool === 'scrap' ? 'แตะของที่วางไว้เพื่อเก็บ ได้แต้มคืนตามความทนที่เหลือ' : 'ลากอุปกรณ์ลงช่องฝั่งเรา ของที่วางแล้วลากย้ายได้ แตะเพื่อหมุนแกน X Y Z', { f: 'BB', s: 21, c: q ? CY : 'white', x: X0 + 8, y: 1030 }) },
    autoBuild() { const me = this.me, n = me.bp; this.setTool(null); this.E.aiBuild(me); if (me.bp === n) this.err(n ? 'ไม่มีช่องที่ควรวางเพิ่ม' : 'แต้มก่อสร้างหมดแล้ว'); this.redraw() },
    // ช่องที่วางได้ และช่องที่ชี้อยู่
    paintCells(i, ok) { const { E, me, st, tool } = this; st.hiCells(j => { if (j === i) return [ok ? .5 : .6, ok ? '#38E8FF' : '#FF4B3A']; return KIND[tool] && !E.buildWhy(me, tool, j % COLS, Math.floor(j / COLS)) ? [.09, '#7DF0FF'] : null }) },
    cellAt(p) { if (p.y > Y0 + 40 && p.x > 300) return null; const q = this.st.pick(p.x / 1920, p.y / 1080); return q && q.side === 0 && q.slot !== undefined ? q.slot : null },
    hoverB(p) {
      const { E, me, st } = this, i = this.cellAt(p), k = KIND[this.tool] ? this.tool : null; if (!k) { const b = this.pickB(p); if (b !== this.hob) { this.hob = b; this.feet(b, [.4, '#38E8FF']) } st.canvas.parentNode.style.cursor = b ? 'grab' : ''; if (b) { const q = KIND[b.k]; hint(this, p, `${q.th} ${Math.round(b.hp / b.max * 100)}%` + (this.tool === 'scrap' ? b.city ? ' เก็บไม่ได้' : ` คืน ${Math.floor(q.cost * b.hp / b.max)} แต้ม` : this.tool === 'fix' ? '' : '  ลากย้าย แตะเพื่อหมุน'), 0) } else hint(this); return } if (i === null) { if (this.bc !== null) { this.bc = null; st.props.ghost(null); this.paintCells(null); hint(this) } return } const c = i % COLS, l = Math.floor(i / COLS);
      const why = E.buildWhy(me, k, c, l); if (this.bc !== i || this.bw !== why) { this.bc = i; this.bw = why; st.props.ghost(k, c, l, !why); this.paintCells(i, !why) }
      if (why) hint(this, p, why, 1); else hint(this);
    },
    downB(p, el, touch) {
      const { E, me } = this, s = el && el.closest && el.closest('.stand'); if (s) { this.setTool(s.dataset.k); this.bd = { st: 1, x: p.x, y: p.y }; Sfx.holo(); return true } if (el && el.closest && el.closest('.hit,button')) return false; const i = this.cellAt(p); if (i === null) return false; const c = i % COLS, l = Math.floor(i / COLS), b = E.blockAt(me, c, l);
      if (KIND[this.tool]) { if (b && this.grabB(p, el, touch)) return true; this.bd = { paint: 1, i }; this.put(i); return true } const q = this.pickB(p, el) || b; if (this.tool === 'fix' && q) { const e = E.fix(me, q); if (e) this.err(e); return true } if (this.tool === 'scrap' && q) { if (q.city) this.err('ของในเมืองเก็บไม่ได้'); else E.scrap(me, q); this.bc = null; return true } return false;
    },
    put(i) { const e = this.E.build(this.me, this.tool, i % COLS, Math.floor(i / COLS)); if (e) { this.err(e); return } this.bc = null; if (this.me.bp < KIND[this.tool].cost) this.setTool(null) },
    moveB(p) { const d = this.bd; this.hoverB(p); if (d && d.paint && KIND[this.tool]) { const i = this.cellAt(p); if (i !== null && i !== d.i) { d.i = i; if (!this.E.buildWhy(this.me, this.tool, i % COLS, Math.floor(i / COLS))) this.put(i) } } if (d && d.st && Math.hypot(p.x - d.x, p.y - d.y) > 16) d.on = true },
    upB(p) { const d = this.bd; if (d && d.mv) return this.dropB(p); this.bd = null; if (d && d.rg !== undefined) { hint(this); if (!p) this.E.turnBlock(this.me, d.b, d.rg, d.a0); return } if (!d) return; if (d.st && d.on && p) { const i = this.cellAt(p); if (i !== null) this.put(i); if (this.bOn) this.setTool(null) } },
    // ---------- หมุนของที่เลือก: วงแหวนสามแกนรอบตัว กับแผงองศาข้าง ๆ
    pickR(b) {
      if (this.rot && this.rot.b === b) return; this.rot = b ? { b, hot: -1, v: [] } : null; const s = this.rotL; if (!s) return; s.innerHTML = ''; this.coachL.style.display = b ? 'none' : ''; if (!b) { if (this.st.props) this.st.props.gizmo(null); this.st.hiCells(); return }
      hint(this); this.st.hiCells(); Sfx.ui(1); const W = 336, H = 262, g = this.rot.g = D.layer(s); poly(g, [14, 0, W, 0, W - 14, H, 0, H], 'ink', { op: .95 }); tx(g, KIND[b.k].th, { f: 'TH', s: 26, x: 30, y: 8 });
      ['ก้ม เงย', 'หัน', 'เอียง'].forEach((t, i) => { const y = 54 + i * 50; tx(g, 'XYZ'[i], { s: 42, x: 28, y: y - 6 }).style.color = FV.AXC[i]; tx(g, t, { f: 'TH', s: 20, x: 60, y: y + 6 }); const q = (x, c, n) => { const e = btn(g, x, y, 46, 40, c, { s: 34, go: () => this.turnB(b, i, b.a[i] + n) }); e.setAttribute('aria-label', `หมุนแกน ${'XYZ'[i]} ${n > 0 ? 'เพิ่ม' : 'ลด'} 15 องศา`) }; q(136, '–', -15); q(266, '+', 15); this.rot.v[i] = tx(g, '', { s: 34, cx: 224, y: y + 2 }) });
      btn(g, 22, H - 52, 130, 40, 'RESET', { s: 28, go: () => { for (let i = 0; i < 3; i++) if (this.turnB(b, i, 0)) break } }); btn(g, 166, H - 52, 146, 40, 'DONE', { on: 1, s: 28, go: () => this.pickR(null) }); this.stepRot();
    },
    turnB(b, i, v) { const n = b.a[i], e = this.E.turnBlock(this.me, b, i, v); if (e) this.err(e); else if (b.a[i] !== n) { Sfx.tick(); if (this.bd && this.bd.mv === b) this.bd.key = null } return e },
    // แป้น X Y Z หมุนทีละ 15 องศา ใช้ได้แม้กำลังลากอยู่
    keyR(i, back) { const b = this.bd && this.bd.mv || this.rot && this.rot.b || this.hob; if (!b) return; if (!(this.bd && this.bd.mv)) this.pickR(b); this.turnB(b, i, b.a[i] + (back ? -15 : 15)) },
    grabR(p, touch) {
      const R = this.rot, pr = this.st.props, q = R && pr.ringAt(R.b, p.x, p.y, touch ? 30 : 17); if (!q) return false; const o = pr.of(R.b), n = pr.axis(o, q.i), C = pr.core(o), P = pr.ringPt(o, q.i, q.k), st = this.st, E = st.cam.position.clone().sub(C), F = E.sub(n.clone().multiplyScalar(E.dot(n))).normalize().multiplyScalar(P.distanceTo(C)).add(C), A = st.project(F), B = st.project(F.clone().add(n.clone().cross(F.clone().sub(C)).multiplyScalar(.02))), d = this.bd = { rg: q.i, b: R.b, x: p.x, y: p.y, a0: R.b.a[q.i], gx: (B.x - A.x) / .02, gy: (B.y - A.y) / .02, n, C, sum: 0 };
      d.pl = new T.Plane().setFromNormalAndCoplanarPoint(n, C); d.u = P.clone().sub(C).normalize(); d.w = n.clone().cross(d.u); st.floor(p.x / 1920, p.y / 1080); d.face = Math.abs(st.ray.ray.direction.dot(n)) > .34; d.last = 0; return true;
    },
    moveR(p) {
      const d = this.bd, st = this.st; let r; if (d.face) { st.floor(p.x / 1920, p.y / 1080); const h = st.ray.ray.intersectPlane(d.pl, V(0, 0, 0)); if (!h) return; h.sub(d.C); const a = Math.atan2(h.dot(d.w), h.dot(d.u)); let q = a - d.last; q -= Math.round(q / 6.28318531) * 6.28318531; d.last = a; d.sum += q; r = d.sum } else r = ((p.x - d.x) * d.gx + (p.y - d.y) * d.gy) / Math.max(400, d.gx * d.gx + d.gy * d.gy);
      const s = this.shift ? 1 : 15, v = Math.round((d.a0 + r * 57.29578) / s) * s; if (v !== d.v) { d.v = v; const e = this.E.turnBlock(this.me, d.b, d.rg, v); if (!e) Sfx.tick(); d.e = e } hint(this, p, d.e || `${'XYZ'[d.rg]} ${d.b.a[d.rg]}°${this.shift ? '' : '  กด Shift ปรับละเอียด'}`, d.e ? 1 : 0);
    },
    stepRot() {
      const R = this.rot; if (!R) return; const st = this.st, pr = st.props, o = pr && pr.of(R.b); if (!o || this.mode !== 'prep' || !this.me.blocks.includes(R.b)) return this.pickR(null); const mv = this.bd && this.bd.mv; pr.gizmo(R.b, this.bd && this.bd.rg !== undefined ? this.bd.rg : R.hot); if (mv && pr.gz) pr.gz.visible = false; R.g.style.display = mv ? 'none' : ''; R.b.a.forEach((v, i) => { const t = v + '°'; if (R.v[i].textContent !== t) { R.v[i].textContent = t } });
      const c = st.project(pr.core(o)), e = pr.core(o); e.x += o.rad + .2; const w = Math.max(60, st.project(e).x - c.x), lo = this.bOn ? 700 : 780; let x = c.x + w + 24; if (x > 1400) x = c.x - w - 360; x = Math.max(200, Math.min(1400, x)); const y = Math.max(92, Math.min(lo - 262, c.y - 131)); R.g.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    },

    // ---------- จับของที่วางแล้วลากย้ายได้เลย ใช้ได้ทั้งหน้าจัดทีมและหน้าวางของ
    pickB(p, el) { if (this.mode !== 'prep' || this.hold || el && el.closest && el.closest('.hit,button')) return null; if (this.bOn ? p.y > Y0 + 40 && p.x > 300 : p.y > 796) return null; const b = this.st.pickBlock(p.x / 1920, p.y / 1080); return b && this.me.blocks.includes(b) ? b : null },
    feet(b, f) { this.st.hiCells(b ? j => { const c = j % COLS, l = Math.floor(j / COLS); return c >= b.c && c < b.c + b.w && l >= b.l && l < b.l + b.h ? f : null } : null) },
    grabB(p, el, touch) { const b = this.pickB(p, el); if (!b) return false; this.bd = { mv: b, x: p.x, y: p.y, px: p.x, py: p.y, far: touch ? 12 : 5, on: false }; return true },
    liftB(d) {
      const { st, me } = this, b = d.mv, o = st.props.of(b), q = st.floor(d.x / 1920, d.y / 1080); if (!o || !q) return; d.on = true; d.ox = o.x - q.x; d.oz = o.z - q.z; d.key = null; this.sel = this.hov = this.hob = null; if (this.rot && this.rot.b !== b) this.pickR(null); hint(this); FV.UI.zoom(null); if (this.toastE) this.toastE.remove(); Sfx.tick(); this.st.canvas.parentNode.style.cursor = 'grabbing'; if (b.city) return;
      const s = this.sellL; s.innerHTML = ''; const z = D.layer(s, 'in-s'); d.z = poly(z, [0, BAR, 1920, BAR, 1920, 1080, 0, 1080], 'ink').querySelector('polygon'); tx(z, 'STORE', { s: 96, x: 690, y: BAR + 26 }); tx(z, `+${Math.floor(KIND[b.k].cost * b.hp / b.max)} แต้ม`, { f: 'TH', s: 44, c: 'yellow', x: 936, y: BAR + 28 }); tx(z, 'ปล่อยตรงนี้เพื่อเก็บคืน', { f: 'TH', s: 24, x: 938, y: BAR + 96 });
    },
    // ช่องเป้าหมายจากตำแหน่งตัววัตถุ ไม่ใช่ปลายเมาส์ หลุดขอบนิดเดียวยังดึงกลับเข้าสนาม
    aimB(d) { const { mv: b } = d, G = FV.GEO, q = this.st.floor(d.px / 1920, d.py / 1080); if (!q) return null; const x = q.x + d.ox, z = q.z + d.oz, c = x / G.CW + G.LEN / 2 - b.w / 2, l = z / G.LZ + G.ZC - (b.h - 1) / 2, R = { x, z, c: Math.max(0, Math.min(COLS - b.w, Math.round(c))), l: Math.max(0, Math.min(G.LANES - b.h, Math.round(l))) }; R.out = c < -1.6 || c > COLS - b.w + 1.6 || l < -1.6 || l > G.LANES - b.h + 1.6; return R },
    stepObj() {
      const d = this.bd; if (!d || !d.mv || !d.on) return; const { E, me, st } = this, b = d.mv, a = this.aimB(d); if (!a) return; d.a = a; st.props.hold(b, Math.max(-19, Math.min(19, a.x)), Math.max(-9, Math.min(10, a.z))); const bar = !b.city && d.py >= BAR, key = bar ? 'bar' : a.out ? 'out' : a.c + ',' + a.l; if (key === d.key) { if (d.why) hint(this, { x: d.px, y: d.py }, d.why, 1); return } d.key = key; d.bar = bar; const why = d.why = bar || a.out ? null : E.moveWhy(me, b, a.c, a.l); if (d.z) d.z.setAttribute('fill', bar ? '#0E7F93' : '#0C0D11');
      st.hiCells(j => { const c = j % COLS, l = Math.floor(j / COLS); if (!bar && !a.out && c >= a.c && c < a.c + b.w && l >= a.l && l < a.l + b.h) return [.62, why ? '#FF4B3A' : '#38E8FF']; const o = E.blockAt(me, c, l), t = E.terrOf(c, l); return !me.field[j] && (!o || o === b) && t !== 'H' && t !== 'E' ? [.08, '#7DF0FF'] : null }); if (why) hint(this, { x: d.px, y: d.py }, why, 1); else hint(this);
    },
    dropB(p) {
      const d = this.bd, { E, me, st } = this; this.bd = null; if (!d.on) { if (p) this.pickR(d.mv); return } if (p) { d.px = p.x; d.py = p.y; this.bd = d; this.stepObj(); this.bd = null } this.sellL.innerHTML = ''; hint(this); st.hiCells(); this.bc = null; st.canvas.parentNode.style.cursor = ''; const pr = st.props, b = d.mv, a = d.a;
      if (p && d.bar) { pr.release(b); E.scrap(me, b); return } let e = null; if (p && a && !a.out && (a.c !== b.c || a.l !== b.l)) { const was = E.swapOf(me, b, a.c, a.l), w = was && pr.of(was); if (w) pr.hold(was, w.x, w.z); e = E.moveBlock(me, b, a.c, a.l); if (w) pr.release(was) } pr.release(b); if (e) this.err(e); else if (p) Sfx.build();
    },
    // ชี้ช่องตอนจัดทีมเพื่ออ่านว่าพื้นหรือสิ่งของนั้นทำอะไร
    hoverT(p, el) { const free = this.mode === 'prep' && !this.bOn && !this.hold && !(this.drag && this.drag.on) && !(el && el.closest && el.closest('.hit,button')) && p.y < 790, q = free ? this.st.pick(p.x / 1920, p.y / 1080) : null, c = q && q.slot !== undefined ? q : null; if (!c) { if (this.ht) { this.ht = null; hint(this) } return } const C = c.slot % COLS, l = Math.floor(c.slot / COLS), S = c.side ? this.op : this.me, b = this.hob || S && this.E.blockAt(S, C, l), t = this.E.terrOf(C, l), r = b ? b.k === 'oil' && !this.hob ? FV.TERR.o : { th: KIND[b.k].th, tip: `${b.k === 'oil' ? 'แตกแล้วระเบิด' : `ความทน ${Math.round(b.hp / b.max * 100)}%`}${this.hob ? '  ลากย้าย แตะเพื่อหมุน' : ''}` } : t && FV.TERR[t]; if (!r || this.hov) { if (this.ht) { this.ht = null; hint(this) } return } this.ht = 1; hint(this, p, `${r.th}  ${r.tip}`, 0) },
    stepBuild(dt) { if (!this.bOn || this.mode !== 'prep' || !SD) return; const m = this.st.props && this.st.props.gh; if (m) m.material.uniforms.t.value = this.st.time; SD.draw(dt, this.bHot || this.tool, k => this.me.bp >= KIND[k].cost) },
    closeB() { if (this.bd && this.bd.mv) this.dropB(null); this.pickR(null); this.hob = null; if (this.mode !== 'battle' && this.st.props) this.st.props.setPulse(0); this.bOn = false; this.tool = this.bd = this.bc = null; if (this.st.props) this.st.props.ghost(null); this.st.hiCells(); if (this.hintL) this.hintL.innerHTML = '' },
    // ปุ่มซูมสำหรับคนที่ไม่มีล้อเมาส์
    zoomBtns() { const s = this.zoomL, st = this.st, z = (y, t, n, f) => { const b = btn(s, 1862, y, 44, 44, t, { s: 36, go: f }); b.setAttribute('aria-label', n); return b }; s.innerHTML = ''; z(640, '+', 'ซูมเข้า', () => st.zoomAt(1.35)); z(690, '–', 'ซูมออก', () => st.zoomAt(1 / 1.35)); this.zr = z(740, '1:1', 'มุมเดิม', () => st.zoomOff()); this.zr.main.style.fontSize = '24px' },

    // ---------- เหตุการณ์ของสนาม คืน true ถ้าจัดการแล้ว
    onField(t, d) {
      const st = this.st, p = st.props, mine = d && d.S === this.me; if (!p) return false;
      if (t === 'chip') { p.chip(d.b, d.v); if (st.time - (this.lastTap || 0) > .09) { this.lastTap = st.time; Sfx.tap() } return true }
      if (t === 'break') { p.crash(d.b); if (d.b.k === 'house') { this.toast('อาคารถล่ม ตรงนี้เดินผ่านได้แล้ว'); } return true } if (t === 'boom') { p.boom(st.X(d.x), (d.z - FV.GEO.ZC) * FV.GEO.LZ); return true }
      if (t === 'pulse') { p.setPulse(d.s); if (d.s === 1) { Sfx.warn(); if (!this.toldE) { this.toldE = 1; this.toast(p.th.arc ? 'รางกำลังจะมีไฟ ใครยืนอยู่จะโดนช็อต' : 'ท่อกำลังจะพ่นไอน้ำ ใครยืนอยู่จะโดนลวก', 2600) } } else if (d.s === 2) p.th.arc ? Sfx.zap() : Sfx.whoosh(); return true } if (t === 'zap') { const a = st.actor(d.u); if (a) { a.flash = 1; a.squash = .5; if (p.th.arc) p.zap(a.pos) } return true }
      if (t === 'climb') { st.glow(d.u, '#D58BFF'); return true } if (t === 'smash') return true;
      if (t === 'call') { if (d.u && st.actor(d.u)) { const m = st.mid(d.u); st.add(st.fxT.ring, V(m.x, m.y - .92, m.z), 2.2, 620, { flat: true, grow: .55, color: mine ? '#12E0FF' : '#FF4B3A', order: 11 }) } return true } if (t === 'charge') { if (mine) { Sfx.go(); this.toast('ทีมเราเลิกตั้งรับ บุกพร้อมกัน') } return true }
      if (t === 'rally') { st.sync(); st.ride(d.S); Sfx.ride(); const a = st.actor(d.u); if (a) a.squash = 1; this.toast(mine ? `ยูนิตหมดแล้ว ${d.u.c.name} ออกมาสู้เอง เหลือป้อมอยู่ข้างหลัง` : `${this.th} เหลือแวนการ์ดตัวเดียว ${d.u.c.name} ออกมาสู้เอง`, 3000); return true }
      if (t === 'build' || t === 'scrap' || t === 'fix') { st.syncBlocks(); if (!mine) return true; if (t === 'build' && d.moved) { this.dirty.coach = true; return true } if (t === 'build') { Sfx.build(); const o = p.of(d.b); p.form(d.b); if (o) p.dust(V(o.x, .25, o.z), 3, 1) } else if (t === 'fix') { Sfx.merge(); p.form(d.b, '#5CFF9A') } else Sfx.buy(); this.redraw(); return true }
      return false;
    },
  });
})();
