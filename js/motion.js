// การเคลื่อนไหวใหญ่ของ UI: เปลี่ยนหน้าด้วยไอติมละลาย สาดออกจากจุดที่กด แล้วไหลลงเผยหน้าใหม่
(function () {
  const FV = window.FV, W = 960, H = 540, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const out = t => 1 - Math.pow(1 - t, 3), inn = t => t * t * t, cl = t => Math.max(0, Math.min(1, t));
  FV.still = still;
  // จุดเริ่มสาด: ตำแหน่งที่กดล่าสุด หรือรายการที่เลือกด้วยแป้น
  let from = { x: 960, y: 540 }; FV.splashFrom = (x, y) => { from = { x, y } };
  // ก้อนไอติมขอบหยัก
  const blob = (g, x, y, r, s, t) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, q = r * (1 + .1 * Math.sin(a * 5 + s + t * 5) + .06 * Math.sin(a * 8 - s * 2 - t * 3) + .025 * Math.sin(a * 13 + s)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.closePath(); g.fill() };
  // ขอบบนของไอติมที่กำลังไหลลง แต่ละช่วงไหลช้าเร็วต่างกัน จึงเหลือเป็นสายยาว
  const N = 18, rnd = i => { const a = Math.sin(i * 12.9898) * 43758.5453; return a - Math.floor(a) }, lag = Array.from({ length: N + 1 }, (_, i) => i % 2 ? .05 + rnd(i) * .14 : .16 + rnd(i) * .34), PX = [0]; for (let i = 0; i < N; i++) PX.push(PX[i] + .55 + rnd(i + 40)); const SX = PX[N];
  const melt = (g, k, late, edge) => {
    const y = i => -90 + (H + 260) * inn(cl((k - lag[i] * .62 - late) / (1 - .5 * .62 - late))), P = lag.map((_, i) => [PX[i] / SX * W, y(i)]);
    g.beginPath(); g.moveTo(-10, H + 20); g.lineTo(-10, P[0][1]); for (let i = 0; i < N; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], d = (x1 - x0) * .72; g.bezierCurveTo(x0 + d, y0, x1 - d, y1, x1, y1) } g.lineTo(W + 10, H + 20); g.closePath(); g.fill(); if (edge) { g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2A0840'; g.stroke() }
  };
  const CUT = 400, END = 1000;
  FV.splash = (ui, f) => {
    const w = FV.D.layer(ui, 'wipe'); w.style.zIndex = 30; w.style.pointerEvents = 'auto'; FV.Sfx.whoosh();
    if (still()) { w.classList.add('fade'); setTimeout(f, 180); setTimeout(() => w.remove(), 420); return }
    const c = document.createElement('canvas'), g = c.getContext('2d'), t0 = performance.now(), o = { x: from.x / 2, y: from.y / 2 }, far = Math.hypot(Math.max(o.x, W - o.x), Math.max(o.y, H - o.y)) * 1.24; c.width = W; c.height = H; c.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px'; w.appendChild(c);
    const drops = Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, v = .5 + (i * 37 % 50) / 60; return { a, v, r: 5 + i * 29 % 20, c: ['#FDD741', '#DFA006', '#FFFFFF', '#2FB4F5', '#FDD741'][i % 5], x: (i * 191 % W), d: (i * 53 % 40) / 100 } });
    let cut = 0;   // เวลาที่หน้าใหม่พร้อม ไอติมเริ่มไหลหลังจากนั้นเท่านั้น
    const draw = n => {
      if (!w.isConnected) return; const t = n - t0; g.clearRect(0, 0, W, H);
      if (!cut) {
        const k = cl(t / CUT); for (const d of drops) { const q = out(cl(k * 1.5)) * far * .9 * d.v; g.fillStyle = d.c; g.beginPath(); g.arc(o.x + Math.cos(d.a) * q, o.y + Math.sin(d.a) * q + k * k * 60, d.r * (1 - k * .4), 0, 7); g.fill() }
        g.fillStyle = '#2A0840'; blob(g, o.x, o.y, far * inn(cl(k * 1.16)) + 26 * cl(k * 6), 1, k); g.fillStyle = '#FDD741'; blob(g, o.x, o.y, far * inn(cl(k * 1.13)) + 14 * cl(k * 6), 1.4, k); g.fillStyle = '#2FB4F5'; blob(g, o.x, o.y, far * inn(cl(k * 1.12 - .03)), 2, k); g.fillStyle = '#FFFFFF'; blob(g, o.x, o.y, far * inn(cl(k * 1.1 - .06)), 2.6, k);
      } else {
        const k = (n - cut) / (END - CUT); g.fillStyle = '#FDD741'; melt(g, k, 0, 1); g.fillStyle = '#DFA006'; melt(g, k, -.05 + .025 * k); g.fillStyle = '#FFFFFF'; melt(g, k, -.1 + .05 * k);
        for (const d of drops) { const q = k * 1.5 - d.d; if (q > 0) { g.fillStyle = d.c; g.beginPath(); g.ellipse(d.x, -20 + q * q * H * 1.5, d.r * .5, d.r * .8, 0, 0, 7); g.fill() } }
        if (k >= 1) return w.remove();
      }
      requestAnimationFrame(draw);
    }; requestAnimationFrame(draw);
    setTimeout(() => { f(); requestAnimationFrame(n => { cut = n; w.style.pointerEvents = 'none' }) }, CUT + 30); setTimeout(() => w.remove(), END + 1400);
  };
})();
