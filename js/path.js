// เส้นทางก่อนสู้: เส้นแดงคือทางที่ศัตรูจะเดินมา เส้นฟ้าคือทางบุกของเรา ธงนำทางลากไปวางได้
// ทุกอย่างคิดใหม่ทันทีที่ของบนสนามถูกย้าย ลากค้างไว้ก็เห็นผลก่อนปล่อย
(function () {
  const FV = window.FV, T = window.THREE, D = FV.D, V = FV.V, P = FV.Match.prototype, Sfx = FV.Sfx, { LEN, CW, LZ, ZC } = FV.GEO, Y0 = .11;
  const wx = x => (x - LEN / 2) * CW, wz = z => (z - ZC) * LZ, sec = v => v.toFixed(1);
  const FOE = '#FF3D2E', OWN = '#19DDFF'; let RING = null;

  // ---------- เส้นลูกศรบนพื้น
  class Line {
    constructor(st, col, y) {
      this.st = st; this.y = y; const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new T.Color(col) }, L: { value: 1 }, o: { value: 1 } }, vertexShader: 'attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,L,o;uniform vec3 c;varying vec2 u;void main(){float v=abs(u.y),f=fract(u.x*1.25+v*.42-t*1.5),a=smoothstep(.0,.07,f)*(1.-smoothstep(.42,.5,f)),e=1.-smoothstep(.78,1.,v),k=smoothstep(0.,.5,u.x)*(1.-smoothstep(L-.7,L,u.x));vec3 r=mix(c*.32,mix(c,vec3(1.),.06),a);gl_FragColor=vec4(r,e*k*o*mix(.6,1.,a));\n#include <colorspace_fragment>\n}' });
      this.m = new T.Mesh(new T.BufferGeometry(), m); this.m.renderOrder = 8; this.m.frustumCulled = false; this.m.visible = false; st.scene.add(this.m);
    }
    set(pts, side) {
      const L = []; for (const p of pts) { const q = L[L.length - 1]; if (!q || Math.hypot(p.x - q.x, p.z - q.z) > .2) L.push(p) } this.L = L; if (L.length < 2) { this.m.visible = false; return } const C = new T.CatmullRomCurve3(L.map(p => V(wx(p.x), 0, wz(p.z) + side)), false, 'catmullrom', .16), len = C.getLength(), n = Math.max(8, Math.ceil(len * 5)), S = C.getSpacedPoints(n), W = .27, A = new Float32Array((n + 1) * 6), Q = new Float32Array((n + 1) * 4), I = [];
      for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, p = S[i]; for (const s of [0, 1]) { const k = s ? 1 : -1, j = i * 2 + s; A.set([p.x - dz / d * W * k, Y0 + this.y, p.z + dx / d * W * k], j * 3); Q.set([len * i / n, k], j * 2) } if (i < n) { const j = i * 2; I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2) } }
      this.m.geometry.dispose(); const g = this.m.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('q', new T.BufferAttribute(Q, 2)); g.setIndex(I); this.m.material.uniforms.L.value = len; this.m.visible = true;
    }
    // จุดบนเส้นที่ x ใกล้ค่าที่ขอที่สุด
    near(x) { const L = this.L || []; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) { const k = (x - a.x) / (b.x - a.x); return { x, z: a.z + (b.z - a.z) * k } } } return L[Math.floor(L.length / 2)] }
    dispose() { this.st.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose() }
  }

  // ---------- ธงนำทาง
  class Flag {
    constructor(st, hex) {
      this.st = st; const g = this.g = new T.Group(), std = o => new T.MeshStandardMaterial({ ...o, transparent: true }), add = (q, m, x, y, z) => { const o = new T.Mesh(q, m); o.position.set(x, y, z); g.add(o); return o }; this.t = 0;
      const pole = std({ color: '#D9DEE6', metalness: .9, roughness: .28 }), gold = std({ color: '#F2C230', metalness: .9, roughness: .3 }); add(new T.CylinderGeometry(.035, .045, 2.15, 20), pole, 0, 1.07, 0); add(new T.SphereGeometry(.085, 24, 16), gold, 0, 2.2, 0); add(new T.CylinderGeometry(.24, .3, .1, 32), pole, 0, .05, 0);
      this.cg = new T.PlaneGeometry(1.15, .72, 26, 12); this.cg.translate(.6, 0, 0); this.c0 = this.cg.attributes.position.array.slice(); this.cloth = add(this.cg, std({ color: hex, side: T.DoubleSide, roughness: .7 }), 0, 1.76, 0);
      const ring = new T.MeshBasicMaterial({ map: RING || (RING = FV.Arena.ctex(FV.Arena.cv(128, 128, g => { g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.globalAlpha = .28; g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill() }))), transparent: true, depthWrite: false, color: OWN }); ring.toneMapped = false; this.ring = add(new T.PlaneGeometry(1, 1), ring, 0, .06, 0); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 9; g.visible = false; st.scene.add(g);
    }
    at(x, z) { const X = wx(x), Z = wz(z); this.g.position.set(X, Y0 + (this.st.props ? this.st.props.height(X, Z) : 0), Z) }
    step(dt, soft, held) { this.t += dt; const P = this.cg.attributes.position, a = this.c0; for (let i = 0; i < P.count; i++) { const x = a[i * 3], y = a[i * 3 + 1]; P.setXYZ(i, x, y - x * x * .05, Math.sin(x * 5 - this.t * 6 + y) * .11 * x) } P.needsUpdate = true; this.cg.computeVertexNormals(); this.g.position.y += held ? .35 : 0; const s = 1.35 + Math.sin(this.t * 3.2) * .16; this.ring.scale.setScalar(s); this.g.traverse(o => { if (o.material && o !== this.ring) o.material.opacity = soft ? .88 : 1 }) }
    // กรอบบนจอสำหรับจับ
    box() { const p = this.g.position, a = this.st.project(V(p.x, p.y, p.z)), b = this.st.project(V(p.x + 1.15, p.y + 2.2, p.z)); return { x0: a.x - 26, x1: Math.max(b.x, a.x + 34) + 8, y0: b.y - 16, y1: a.y + 18 } }
    dispose() { this.st.scene.remove(this.g); this.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose() }) }
  }

  Object.assign(P, {
    farBlocks() { return this.op && this.op.blocks ? this.op.blocks : this.st.fake || [] },
    pathOn() { return this.mode === 'prep' && !this.hold && !this.picking && !!this.st.props && !!this.me.blocks.length },
    clearPath() { const O = this.pathO; this.pathO = null; this.pathB = null; if (O) { O.foe.dispose(); O.own.dispose(); O.flag.dispose(); O.box.remove() } },
    pathSig() { const s = this.me, b = q => q.map(o => o.k + o.c + ',' + o.l + ',' + o.w + (o.hp > 0 ? Math.ceil(o.hp / 2000) : 'x')).join(), d = this.bd; return b(s.blocks) + '|' + b(this.farBlocks()) + '|' + s.field.map((u, i) => u ? i + u.role + u.star : '').join('') + (s.way ? s.way.x + '_' + s.way.z : '') + (d && d.mv && d.on ? '#' + d.key : '') },
    calcPath() {
      const { E, me } = this, d = this.bd, a = d && d.mv && d.on && !d.why && !d.bar && d.a && !d.a.out ? d.a : null; let undo = null; if (a) { const p = E.plan(me, d.mv, a.c, a.l); if (typeof p !== 'string') undo = E.shiftAll(me, p.L) }
      try { return E.forecast(me, this.farBlocks(), E.kindOf(E.round) === 'boss') } finally { if (undo) undo() }
    },
    stepPath(dt) {
      const on = this.pathOn(), E = this.E, me = this.me, war = this.mode === 'battle' && !!me.way && E.phase === 'battle' && me.live.some(u => !u.via && !u.vg); if (!on && !war) { if (this.pathO) this.showPath(0, 0); return }
      const O = this.pathO || (this.pathO = { foe: new Line(this.st, FOE, .085), own: new Line(this.st, OWN, .07), flag: new Flag(this.st, me.hex), box: D.layer(this.root), tags: [], sig: '' }); if (!O.in) { O.in = 1; O.box.style.pointerEvents = 'none'; this.root.insertBefore(O.box, this.plateL) }
      this.showPath(on, 1); O.foe.m.material.uniforms.t.value = O.own.m.material.uniforms.t.value = this.st.time;
      if (on) { const s = this.pathSig(); if (s !== O.sig) { O.sig = s; const r = O.r = this.calcPath(); O.foe.set(r.foe.P, -.12); O.own.set(r.own.P, .12); if (!(this.bd && (this.bd.mv && this.bd.on || this.bd.fl))) this.pathB = r; this.tagPath() } }
      const f = this.bd && this.bd.fl && this.bd.on, w = me.way || O.own.near(10) || { x: 10, z: ZC }; O.w = w; O.flag.at(w.x, w.z); O.flag.step(dt, !me.way && !f, f); if (on) this.layTags(O)
    },
    showPath(l, f) { const O = this.pathO; if (O.l !== l) { O.l = l; O.box.style.display = l ? '' : 'none'; if (!l) O.foe.m.visible = O.own.m.visible = false; else O.sig = '' } O.flag.g.visible = !!f },
    // จัดป้ายไม่ให้ทับกันเอง และไม่ให้หลบอยู่หลังกล่องคำแนะนำ
    layTags(O) {
      if (!O.ob || this.st.time - O.obT > .35 || this.st.time < O.obT) { const r = this.root.getBoundingClientRect(), k = 1920 / r.width; O.obT = this.st.time; O.ob = [...this.coachL.querySelectorAll('polygon')].map(e => { const q = e.getBoundingClientRect(); return [(q.left - r.left) * k - 6, (q.top - r.top) * k - 6, (q.right - r.left) * k + 6, (q.bottom - r.top) * k + 6] }).filter(q => q[3] - q[1] > 50 && q[2] - q[0] > 240 && q[2] - q[0] < 1100) }
      const fb = O.flag.box(), done = O.ob.concat([[fb.x0 + 14, fb.y0 + 8, fb.x1, fb.y1 - 12]]), hit = (x, y, w, h) => done.some(q => x < q[2] && x + w > q[0] && y < q[3] && y + h > q[1]);
      for (const t of O.tags) { const p = this.st.project(t.p()), x = Math.max(300, Math.min(1720 - t.w, p.x - t.w / 2 + t.dx)); let y = 0; for (const d of [0, -44, 44, -88, 88, -132, 132, 176, 220]) { const v = p.y + t.dy + d; if (v < (this.shopV ? 336 : 76) || v > 822) continue; y = v; if (!hit(x, v, t.w, t.h)) break } done.push([x, y, x + t.w, y + t.h]); t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
    },
    // ป้ายบนเส้นทาง: เวลาเดิน เวลาที่โดนยิง และจุดที่จะเกิดเรื่อง
    tagPath() {
      const O = this.pathO, r = O.r, b = this.pathB, live = this.bd && b && b !== r, box = O.box; box.innerHTML = ''; O.tags = []; const mud = this.st.props.th.mud, arc = this.st.props.th.arc, NM = { mud: mud ? 'ลุยโคลน' : 'ลุยน้ำ', zap: arc ? 'ผ่านรางไฟ' : 'ผ่านไอน้ำ', wire: 'ติดลวดหนาม', mine: 'กับระเบิด' };
      const tag = (parts, bg, p, dx, dy, s) => { const e = D.layer(box); let x = 14; for (const [t, c, z] of parts) { const q = D.T(e, t, { f: 'TH', s: z || s, c, x, y: 4 }); x += q.offsetWidth + 10 } const w = x + 4, h = s * 1.45 + 8; e.prepend(D.poly(e, [8, 0, w, 0, w - 8, h, 0, h], bg, { op: .92 })); O.tags.push({ e, w, h, p, dx, dy }) };
      const small = () => { for (const q of r.foe.L.slice(0, 5)) tag([[q.k === 'brk' ? 'ทุบ' + FV.KIND[q.b.k].th : NM[q.k], 'white']], 'cinder', () => V(wx(q.x), .3, wz(q.z)), 0, -46, 18) };
      const diff = (a, c) => { const v = a - c; return Math.abs(v) < .15 ? null : [(v > 0 ? '+' : '−') + sec(Math.abs(v)), v > 0 ? '#6CFFA0' : '#FF8A70'] }, n = O.foe.near(10.6), m = [['ศัตรูถึงป้อม ' + sec(r.foe.t) + ' วิ', 'white']], d1 = live && diff(r.foe.t, b.foe.t), d2 = live && diff(r.foe.fire, b.foe.fire); if (d1) m.push(d1); m.push(r.foe.fire < .1 ? ['ยังไม่โดนยิง', '#FFC2B5'] : ['โดนยิง ' + sec(r.foe.fire) + ' วิ', '#FFC2B5']); if (d2) m.push(d2); if (n) tag(m, 'ink', () => V(wx(n.x), .3, wz(n.z)), 0, -88, 22);
      const d3 = live && (this.bd.fl || this.bd.mv) && diff(b.own.t, r.own.t), brk = r.own.L.filter(q => q.k === 'brk').length, zap = r.own.L.some(q => q.k === 'zap'), o = this.me.way || this.bd && this.bd.fl ? [['เราถึงป้อม ' + sec(r.own.t) + ' วิ', 'ink']] : [['ลากธงเลือกทางบุก', 'ink']]; if (d3) o.push([(b.own.t < r.own.t ? '+' : '−') + sec(Math.abs(b.own.t - r.own.t)), 'ink']); if (this.me.way && brk) o.push([`ต้องทุบ ${brk} จุด`, '#A32318']); if (this.me.way && zap) o.push([NM.zap, '#A32318']); if (!(this.o.tut && this.E.round < 3)) tag(o, OWN, () => this.pathO.flag.g.position.clone().setY(Y0), 0, 22, 20); small();
    },
    // ---------- จับธง
    hitF(p, el) { const O = this.pathO; if (!O || !this.pathOn() || this.tool || el && el.closest && el.closest('.hit,button') || FV.LAY.onSeat(p)) return false; const b = O.flag.box(); return p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1 },
    grabF(p, el, touch) { if (!this.hitF(p, el)) return false; this.bd = { fl: 1, x: p.x, y: p.y, far: touch ? 12 : 5, on: false, was: this.me.way }; return true },
    dragF(p) {
      const d = this.bd; if (!d.on) { if (Math.hypot(p.x - d.x, p.y - d.y) < d.far) return; d.on = true; const q = this.st.floor(d.x / 1920, d.y / 1080), w = this.pathO.w; d.ox = q ? wx(w.x) - q.x : 0; d.oz = q ? wz(w.z) - q.z : 0; this.pickR(null); this.hintL.innerHTML = ''; Sfx.tick(); this.st.canvas.parentNode.style.cursor = 'grabbing' }
      const q = this.st.floor(p.x / 1920, p.y / 1080); if (!q) return; const s = v => Math.round(v * 4) / 4; this.me.way = { x: Math.max(1, Math.min(LEN - 1, s((q.x + d.ox) / CW + LEN / 2))), z: Math.max(0, Math.min(9, s((q.z + d.oz) / LZ + ZC))) };
    },
    dropF(p) {
      const d = this.bd, me = this.me; this.bd = null; this.st.canvas.parentNode.style.cursor = ''; if (!d.on) { if (p && me.way) { me.way = null; Sfx.ui(1); this.toast('เก็บธงแล้ว ทีมเลือกทางเอง') } if (this.pathO) this.pathO.sig = ''; return }
      if (!p) me.way = d.was; else { const w = this.E.free(me.way.x, me.way.z); me.way = { x: w.x, z: w.z }; Sfx.place(); if (!this.toldF) { this.toldF = 1; this.toast('ทีมจะเดินผ่านธงก่อน เจอศัตรูระหว่างทางก็สู้ทันที', 3000) } } if (this.pathO) this.pathO.sig = ''; this.dirty.coach = true;
    },
  });
})();
