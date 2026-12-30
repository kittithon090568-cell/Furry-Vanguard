// ฉากหลังของเนื้อเรื่อง ภาพอยู่ใน art/story/bg-*.webp สร้างจากพื้นผิวและภาพ 360 ชุดเดียวกับสนามแข่ง (ดู tools/story-sets.js)
// ชิ้นที่มี data-v เปิดปิดได้จากบทด้วย @show / @hide
(function () {
  const FV = window.FV, D = FV.D, P = FV.Places = {}, INK = '#020A26', src = k => `art/story/bg-${k}.webp`;
  const FILES = { gate: ['gate', 'gate2'], platform: ['platform'], train: ['view0', 'train'], morning: ['view1', 'morning', 'morning2'], pier: ['pier'], garden: ['garden'], depot: ['depot'], lost: ['lost', 'lost2'] }, keep = {};
  const pic = (L, k, cls, v) => { const i = document.createElement('img'); i.src = src(k); i.alt = ''; i.draggable = false; i.className = 'vbg' + (cls ? ' ' + cls : ''); if (v) i.dataset.v = v; L.appendChild(i); return i };
  // โหลดภาพของตอนที่จะเล่นไว้ก่อน จะได้ไม่เห็นจอว่างตอนเปลี่ยนฉาก
  FV.needPlaces = ks => Promise.all(ks.flatMap(k => FILES[k] || []).map(f => { if (keep[f]) return keep[f].ok; const i = new Image(); i.src = src(f); keep[f] = i; return i.ok = i.decode().catch(() => { delete keep[f] }) }));

  P.gate = L => { pic(L, 'gate', 'sg1'); pic(L, 'gate2', 'sg2') };
  P.platform = L => { pic(L, 'platform') };
  P.garden = L => { pic(L, 'garden'); let q = '', r = 77; const R = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) q += `<circle cx="${(R() * 1920) | 0}" cy="${(300 + R() * 440) | 0}" r="${(1.5 + R() * 3).toFixed(1)}" fill-opacity="${(.35 + R() * .6).toFixed(2)}"/>`; D.svg(L, 1920, 1080, `<g class="mist slow" fill="#FFF0A0" style="filter:drop-shadow(0 0 7px #FFE27A)">${q}</g>`) };
  P.depot = L => { pic(L, 'depot') };
  P.lost = L => { pic(L, 'lost'); pic(L, 'lost2', '', 'box') };
  // วิวนอกหน้าต่างเลื่อนผ่าน หน้าต่างในภาพตู้โดยสารเว้นโปร่งไว้
  const ride = (L, k, top) => { const v = document.createElement('div'); v.className = 'vview'; v.style.cssText = `top:${top}px;background-image:url(${src(k)})`; L.appendChild(v); const p = document.createElement('div'); p.className = 'vpole'; L.appendChild(p) };
  P.train = L => { ride(L, 'view0', 178); pic(L, 'train') };
  P.morning = L => { ride(L, 'view1', -190); pic(L, 'morning'); pic(L, 'morning2', '', 'box') };

  // ท่าน้ำ: คนถือโคมยืนอยู่บนสะพาน เห็นแค่เงา และหมอกเลื่อนผ่านช้า ๆ
  P.pier = L => {
    pic(L, 'pier'); D.svg(L, 1920, 1080, `<defs><radialGradient id="pm"><stop stop-color="#DCE8F4" stop-opacity=".62"/><stop offset=".6" stop-color="#C6D8EA" stop-opacity=".28"/><stop offset="1" stop-color="#C6D8EA" stop-opacity="0"/></radialGradient><radialGradient id="pg"><stop stop-color="#FFF3C4"/><stop offset=".18" stop-color="#FFD98A" stop-opacity=".6"/><stop offset="1" stop-color="#FFC66B" stop-opacity="0"/></radialGradient><linearGradient id="pr" x2="1"><stop stop-color="#050B1C"/><stop offset=".7" stop-color="#0E1A36"/><stop offset="1" stop-color="#5B4A3C"/></linearGradient></defs>
    <g data-v="rider"><g transform="translate(1003 684) scale(1.2)" style="filter:blur(.7px)"><circle class="lamp" cx="52" cy="-72" r="150" fill="url(#pg)"/><ellipse cx="0" cy="0" rx="50" ry="7" fill="${INK}" fill-opacity=".6"/><g fill="url(#pr)"><path d="M-20 0V-22H-4V0ZM4 0V-22H20V0Z"/><path d="M-34 -14C-32 -62 -28 -104 -16 -114H16C28 -104 32 -62 36 -14Q0 -4 -34 -14Z"/><path d="M14 -108Q34 -100 50 -82L45 -74Q26 -84 12 -88Z"/><path d="M-21 -128Q-20 -154 0 -154T21 -128Q14 -110 0 -110T-21 -128Z"/><path d="M-20 -140L-25 -166L-6 -152ZM20 -140L25 -166L6 -152Z"/><path d="M-32 -136Q0 -146 32 -136Q0 -128 -32 -136ZM-19 -140Q-16 -160 0 -160T19 -140Z"/></g><path d="M47 -84V-92H57V-84" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="43" y="-84" width="18" height="25" rx="4" fill="#FFF3C4" stroke="${INK}" stroke-width="2.5"/></g></g>`);
    D.svg(L, 1920, 1080, `<g class="mist">${[[-60, 600, 620, 84], [560, 640, 700, 76], [1260, 580, 760, 90], [1900, 640, 640, 80]].map(([a, b, c, d]) => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="url(#pm)"/>`).join('')}</g><g class="mist slow">${[[120, 760, 700, 80], [1000, 800, 820, 90], [1880, 740, 700, 84]].map(([a, b, c, d]) => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="url(#pm)" fill-opacity=".6"/>`).join('')}</g>`);
  };
})();
