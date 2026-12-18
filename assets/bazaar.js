/* VB Bazaar: the home page hero. A voxel Indian market street in real 3D (three.js, toon-shaded), one shop per service.
   People in front of the shops use their phones and get WhatsApp-style bubbles; the camera walks to the shop of the slide
   that is showing. Everything is built in code (no model files). Exports createBazaar(canvas, options). */
import * as THREE from "./vendor/three-0.170.0.module.min.js";

const SHOPS = [
  { kind: "whatsapp", x: -21, wall: "#22A45D", trim: "#0E6B3A", name: "WhatsApp", sub: "ऑफ़र सीधे फ़ोन पर" },
  { kind: "voice", x: -14, wall: "#7A4BD3", trim: "#4A2690", name: "Voice Calls", sub: "आवाज़ जो सुनी जाए" },
  { kind: "video", x: -7, wall: "#E8402A", trim: "#9C2414", name: "AI Video", sub: "रील्स · विज्ञापन" },
  { kind: "apps", x: 0, wall: "#FFB627", trim: "#B5700A", name: "Our Apps", sub: "हमारे ऐप्स" },
  { kind: "website", x: 7, wall: "#2E7BE6", trim: "#1A4C9A", name: "Websites", sub: "आपकी दुकान ऑनलाइन" },
  { kind: "crm", x: 14, wall: "#0E9F9A", trim: "#086560", name: "CRM", sub: "हर लीड याद" },
  { kind: "software", x: 21, wall: "#EC5C9B", trim: "#A42A62", name: "Campaign Panel", sub: "बल्क कैंपेन" },
];
const SKIN = ["#F2C39A", "#D9A273", "#B97A4E", "#8D5A36", "#E8B48A", "#A86B43"];
const CLOTH = ["#E8402A", "#2E7BE6", "#FFB627", "#22A45D", "#7A4BD3", "#EC5C9B", "#0E9F9A", "#F48C2E", "#3D3A8C"];
const PANTS = ["#2B2E4A", "#3B4A6B", "#5A3B2E", "#1F3A3A", "#6B5A4A"];
const HAIR = ["#1B1311", "#2A1A14", "#3A2418", "#141018"];
const DISPLAY = '"Baloo 2", "Figtree", system-ui, sans-serif';

export function createBazaar(canvas, opt = {}) {
  const reduce = !!opt.reduce;
  const mobile = !!opt.mobile;
  let dark = !!opt.dark;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile || devicePixelRatio < 2, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
  const DIR = new THREE.Vector3(10, 11.5, 17).normalize();

  /* ---------- materials ---------- */
  const grad = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const mats = new Map();
  const mat = (c, extra) => {
    const key = c + (extra ? JSON.stringify(extra) : "");
    if (!mats.has(key)) mats.set(key, new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, extra || {})));
    return mats.get(key);
  };
  const glow = c => mat(c, { emissive: c, emissiveIntensity: 0.9 });
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const vmat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
  // A batch collects boxes that never move relative to each other and draws them as one mesh (one draw call).
  function batch() {
    const pos = [], nor = [], col = [];
    return {
      isBatch: true,
      add(w, h, d, color, x, y, z) {
        const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y + h / 2, z);
        const c = new THREE.Color(color), p = g.attributes.position.array, n = g.attributes.normal.array;
        for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
        for (let i = 0; i < p.length / 3; i++) col.push(c.r, c.g, c.b);
        g.dispose();
      },
      build(parent, m) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        const mesh = new THREE.Mesh(g, m || vmat); parent.add(mesh); return mesh;
      },
    };
  }
  // box sitting on y (its bottom), centred on x / z; into a batch when the parent is one
  function box(parent, w, h, d, color, x, y, z, m) {
    if (parent.isBatch) { parent.add(w, h, d, color, x, y, z); return null; }
    const mesh = new THREE.Mesh(boxGeo, m || mat(color));
    mesh.scale.set(w, h, d); mesh.position.set(x, y + h / 2, z);
    parent.add(mesh); return mesh;
  }
  const textures = [];
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    textures.push(t); return { tex: t, g, c };
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

  /* ---------- lights + sky colour handled in CSS ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a9a, 1.6);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-12, 30, 18);
  scene.add(hemi, sun);

  /* ---------- ground: back pavement, street, front pavement, far skyline ---------- */
  const world = new THREE.Group(); scene.add(world);
  const WB = batch(), WINB = batch();
  box(WB, 120, 0.4, 14, "#E7D3BC", 0, -0.4, -9);       // back pavement under the shops
  box(WB, 120, 0.3, 7.4, "#5C6080", 0, -0.45, -0.6);    // street
  box(WB, 120, 0.4, 10, "#E7D3BC", 0, -0.4, 8);         // front pavement
  for (let x = -56; x < 60; x += 4) box(WB, 1.8, 0.05, 0.3, "#F4E6B8", x, -0.15, -0.6); // lane marks
  box(WB, 120, 0.18, 0.5, "#C9B39A", 0, -0.05, -3.6);   // kerb
  box(WB, 120, 0.18, 0.5, "#C9B39A", 0, -0.05, 2.9);
  // skyline behind: soft boxes in dusty colours, a few windows
  const skyCols = ["#C9B6E4", "#B7C7EC", "#E9C2C8", "#C6D9E6", "#D8C8EE"];
  for (let i = 0, x = -60; x < 60; i++) {
    const w = 3 + (i * 7 % 5), h = 6 + (i * 13 % 9), z = -19 - (i % 3) * 2.2;
    box(WB, w, h, 3, skyCols[i % skyCols.length], x + w / 2, -0.2, z);
    for (let r = 1; r < h - 1; r += 2) for (let c = -w / 2 + 0.8; c < w / 2 - 0.4; c += 1.2) {
      if ((i + r + Math.round(c * 3)) % 3) continue;
      box(WINB, 0.45, 0.6, 0.05, "#FFE7A3", x + w / 2 + c, r, z + 1.52);
    }
    x += w + 0.6;
  }
  const windows = WINB.build(world, glow("#FFE7A3")); windows.visible = false;

  /* ---------- shops ---------- */
  const shops = {};
  const animators = [];   // functions(t, dt) run every frame
  const signsReady = (document.fonts && document.fonts.load)
    ? Promise.all([document.fonts.load('800 60px "Baloo 2"', "WhatsApp"), document.fonts.load('600 40px "Baloo 2"', "आपकी दुकान")]).catch(() => {})
    : Promise.resolve();

  function awningTex(color) {
    return canvasTex(512, 160, (g, w, h) => {
      const n = 8, sw = w / n;
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? "#FFF7EC" : color; g.fillRect(i * sw, 0, sw, h - 36); }
      // scalloped hem
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? "#FFF7EC" : color; g.beginPath(); g.arc(i * sw + sw / 2, h - 36, sw / 2, 0, Math.PI); g.fill(); }
    }).tex;
  }
  function signTex(s) {
    const t = canvasTex(1024, 220, () => {});
    const draw = () => {
      const g = t.g, w = 1024, h = 220;
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#FFF7EC"; rr(g, 0, 0, w, h, 26); g.fill();
      g.fillStyle = s.trim; rr(g, 10, 10, w - 20, h - 20, 20); g.fill();
      g.fillStyle = "#FFF7EC"; g.textAlign = "center";
      g.font = "800 104px " + DISPLAY; g.fillText(s.name, w / 2, 118);
      g.font = "600 52px " + DISPLAY; g.globalAlpha = .9; g.fillText(s.sub, w / 2, 186); g.globalAlpha = 1;
      t.tex.needsUpdate = true;
    };
    draw(); signsReady.then(draw);
    return t.tex;
  }

  function screen(w, h, draw, every) {
    const t = canvasTex(w, h, () => {});
    let last = -1;
    const tick = tt => { const f = Math.floor(tt * 1000 / (every || 1e9)); if (f !== last) { last = f; draw(t.g, w, h, tt); t.tex.needsUpdate = true; } };
    tick(0);
    if (every && !reduce) animators.push(tick);
    return t.tex;
  }

  function buildShop(s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, -7.6); g.userData.kind = s.kind; world.add(g);
    const SB = batch();
    box(SB, 5.8, 4.4, 4.4, s.wall, 0, 0, 0);                                 // body
    box(SB, 6.1, 0.35, 4.7, s.trim, 0, 4.4, 0);                              // roof slab
    box(SB, 4.4, 2.6, 0.3, "#3A2A3A", 0, 0.25, 2.1);                         // dark opening
    box(SB, 4.8, 1.05, 0.9, "#B9824F", 0, 0, 2.55);                          // counter
    box(SB, 4.8, 0.14, 1.0, "#D9A06A", 0, 1.05, 2.55);
    for (const px of [-1.6, 0, 1.6]) box(SB, 0.7, 0.45, 0.5, CLOTH[(px * 7 + s.x + 40) % CLOTH.length | 0], px, 1.2, 2.5); // goods on the counter
    box(SB, 0.18, 0.7, 0.18, s.trim, -2.4, 4.75, 2.0); box(SB, 0.18, 0.7, 0.18, s.trim, 2.4, 4.75, 2.0);
    SB.build(g);
    // awning: thin box sloping out over the counter
    const aw = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 2.0), [mat(s.trim), mat(s.trim), new THREE.MeshToonMaterial({ map: awningTex(s.wall), gradientMap: grad, transparent: true, alphaTest: .5 }), mat(s.trim), mat(s.trim), mat(s.trim)]);
    aw.position.set(0, 3.05, 3.0); aw.rotation.x = 0.55; g.add(aw);
    // signboard on the parapet
    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.2, 0.25), [mat(s.trim), mat(s.trim), mat(s.trim), mat(s.trim), new THREE.MeshBasicMaterial({ map: signTex(s) }), mat(s.trim)]);
    sign.position.set(0, 5.35, 2.05); g.add(sign);
    // little shop light (glows at night)
    const bulb = box(g, 0.35, 0.35, 0.35, "#FFE7A3", 0, 2.75, 2.1, glow("#FFE7A3")); bulb.userData.night = true;
    shops[s.kind] = { group: g, def: s };
    PROPS[s.kind] && PROPS[s.kind](g, s);
    return g;
  }

  /* chat bubble helpers for screens */
  function bubble(g, x, y, w, text, out, sz) {
    g.font = "600 " + (sz || 26) + "px " + DISPLAY;
    const lines = String(text).split("\n"); const bh = lines.length * (sz || 26) * 1.25 + 18;
    g.fillStyle = out ? "#D6F8C4" : "#FFFFFF"; rr(g, x, y, w, bh, 14); g.fill();
    g.fillStyle = "#1B2A22"; g.textAlign = "left";
    lines.forEach((l, i) => g.fillText(l, x + 14, y + 12 + (i + 0.8) * (sz || 26) * 1.2));
    if (out) { g.strokeStyle = "#34B7F1"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w - 46, y + bh - 16); g.lineTo(x + w - 40, y + bh - 10); g.lineTo(x + w - 30, y + bh - 22); g.moveTo(x + w - 34, y + bh - 10); g.lineTo(x + w - 24, y + bh - 22); g.stroke(); }
    return bh;
  }

  const PROPS = {
    whatsapp(g, s) {
      // a giant phone standing on the roof, its chat filling up
      const ph = new THREE.Group(); ph.position.set(0.6, 4.75, 0.6); g.add(ph);
      box(ph, 2.5, 4.4, 0.35, "#1C1C24", 0, 0, 0);
      const chat = [["Hi Priya! Diwali offer:\n20% off this week", 1], ["Valid on combos?", 0], ["Yes, every combo ✓", 1], ["Book 2 for me 🙌", 0], ["Done! Order #482", 1]];
      const tex = screen(360, 640, (c, w, h, t) => {
        const n = reduce ? chat.length : 1 + Math.floor(t / 1.4) % (chat.length + 2);
        c.fillStyle = "#ECE5DD"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#128C4F"; c.fillRect(0, 0, w, 86);
        c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(46, 44, 24, 0, 7); c.fill();
        c.fillStyle = "#128C4F"; c.font = "800 26px " + DISPLAY; c.textAlign = "center"; c.fillText("VB", 46, 54);
        c.fillStyle = "#FFFFFF"; c.textAlign = "left"; c.font = "700 28px " + DISPLAY; c.fillText("Your Brand", 84, 42); c.font = "500 20px " + DISPLAY; c.fillText("Business account", 84, 68);
        let y = 104;
        chat.slice(0, Math.min(n, chat.length)).forEach(([m, out]) => { const bw = 250; y += bubble(c, out ? w - bw - 14 : 14, y, bw, m, out, 24) + 12; });
      }, 350);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.9), new THREE.MeshBasicMaterial({ map: tex }));
      scr.position.set(0, 2.2, 0.18); ph.add(scr);
      animators.push(t => { ph.rotation.y = Math.sin(t * .6) * .18; });
      // green speech bubble sign
      const sb = box(g, 1.2, 0.9, 0.3, "#25D366", -2.1, 4.9, 1.2, glow("#25D366")); sb.userData.bob = 1;
      animators.push(t => { sb.position.y = 5.35 + Math.sin(t * 2) * .12; });
    },
    voice(g, s) {
      // pole with three horn speakers; sound rings travel out
      const pole = new THREE.Group(); pole.position.set(3.4, 0, 1.6); g.add(pole);
      box(pole, 0.3, 7.4, 0.3, "#5A5368", 0, 0, 0);
      const cone = new THREE.ConeGeometry(0.55, 1.2, 10, 1, true);
      const rings = [];
      [[6.9, 0.5], [6.2, -0.4], [5.5, 0.3]].forEach(([y, ry], i) => {
        const h = new THREE.Mesh(cone, mat("#D9D2E3", { side: THREE.DoubleSide })); h.rotation.set(0, ry, Math.PI / 2); h.position.set(0.75, y, 0.1); pole.add(h);
        for (let k = 0; k < 2; k++) {
          const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 28), new THREE.MeshBasicMaterial({ color: s.wall, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
          r.rotation.y = Math.PI / 2 + ry; r.position.set(1.4, y, 0.1); r.userData = { phase: k * 0.5 + i * 0.33, y, ry }; pole.add(r); rings.push(r);
        }
      });
      animators.push(t => rings.forEach(r => { const p = (t * .55 + r.userData.phase) % 1; r.scale.setScalar(1 + p * 2.2); r.material.opacity = (1 - p) * .6; r.position.x = 1.4 + p * 1.8; r.position.z = 0.1 - Math.sin(r.userData.ry) * p * 1.8; }));
      if (reduce) rings.forEach(r => { r.scale.setScalar(2); r.material.opacity = .5; });
      // IVR keypad on the wall
      [1, 2, 3].forEach((k, i) => { const key = box(g, 0.7, 0.7, 0.2, i === 0 ? "#FFB627" : "#FFF7EC", -1.2 + i * 1.2, 3.1, 2.25); key.userData.key = i; });
    },
    video(g, s) {
      // billboard on stilts with a reel playing
      box(g, 0.3, 2.8, 0.3, "#4B4458", -1.9, 4.6, 0.2); box(g, 0.3, 2.8, 0.3, "#4B4458", 1.9, 4.6, 0.2);
      const scenes = [["#FFB627", "Flat 20% off", "this weekend"], ["#7A4BD3", "AI presenter", "Hindi · English"], ["#22A45D", "Reels & Shorts", "auto captions"]];
      const tex = screen(640, 360, (c, w, h, t) => {
        const i = reduce ? 0 : Math.floor(t / 2.2) % scenes.length, [bg, a, b] = scenes[i], p = reduce ? 1 : (t / 2.2) % 1;
        c.fillStyle = bg; c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(w * .78, h * .42, 120 + p * 30, 0, 7); c.fill();
        c.fillStyle = "#1F1220"; c.textAlign = "left"; c.font = "800 66px " + DISPLAY; c.fillText(a, 34, 150);
        c.font = "600 36px " + DISPLAY; c.fillText(b, 36, 205);
        c.fillStyle = "rgba(31,18,32,.85)"; rr(c, 34, 262, 400, 52, 12); c.fill();
        c.fillStyle = "#FFFFFF"; c.font = "600 28px " + DISPLAY; c.fillText("▶  captions: " + a.toLowerCase(), 50, 296);
        c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(0, h - 10, w, 10); c.fillStyle = "#E8402A"; c.fillRect(0, h - 10, w * p, 10);
      }, 120);
      const frame = box(g, 5.2, 3.1, 0.3, "#1F1A28", 0, 6.4, 0.25);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, 7.95, 0.42); g.add(scr);
      // camera on a tripod in front
      const cam = new THREE.Group(); cam.position.set(-3.6, 0, 3.6); g.add(cam);
      box(cam, 0.12, 1.6, 0.12, "#2B2B33", -0.3, 0, 0); box(cam, 0.12, 1.6, 0.12, "#2B2B33", 0.3, 0, 0); box(cam, 0.12, 1.6, 0.12, "#2B2B33", 0, 0, -0.35);
      box(cam, 0.9, 0.6, 0.6, "#2B2B33", 0, 1.6, 0); const rec = box(cam, 0.16, 0.16, 0.05, "#FF3B30", 0.3, 1.95, 0.31, glow("#FF3B30"));
      animators.push(t => { rec.visible = Math.floor(t * 2) % 2 === 0; });
    },
    apps(g, s) {
      // the brand torch on the roof + four app blocks turning around it
      const torch = new THREE.Group(); torch.position.set(0, 4.75, 0.2); g.add(torch);
      box(torch, 2.0, 0.5, 2.0, "#7A2A20", 0, 0, 0); box(torch, 1.4, 0.4, 1.4, "#9C2414", 0, 0.5, 0);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.22, 2.0, 8), mat("#8E3B1F")); handle.position.set(0, 1.9, 0); torch.add(handle);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.5, 0.8, 10), mat("#F2B233")); cup.position.set(0, 3.25, 0); torch.add(cup);
      // flame: a ring of tongues around a bright core; each flickers on its own
      const fmat = c => new THREE.MeshBasicMaterial({ color: c });
      const flames = [];
      const tongue = (c, r, h, x, z, tilt) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), fmat(c)); f.geometry.translate(0, h / 2, 0); f.position.set(x, 3.6, z); f.rotation.set(tilt[0], 0, tilt[1]); f.userData.base = h; torch.add(f); flames.push(f); };
      [[0.55, 0], [-0.5, 0.25], [0.1, -0.5], [-0.15, 0.55], [0.5, 0.45]].forEach(([x, z], i) => tongue(i % 2 ? "#E8402A" : "#F26A1B", 0.42, 1.5 + (i % 3) * 0.35, x, z, [z * 0.5, -x * 0.5]));
      tongue("#F7941D", 0.62, 2.3, 0, 0.1, [0, 0]);
      tongue("#FFD84A", 0.4, 1.6, 0, 0.35, [0.1, 0]);
      const fl = new THREE.PointLight(0xFF8A3D, 0, 18, 1.6); fl.position.set(0, 5.5, 0); torch.add(fl); fl.userData.night = 6;
      animators.push(t => flames.forEach((f, i) => { const k = 1 + Math.sin(t * (6 + i * 1.7) + i) * 0.12 + Math.sin(t * 13.3 + i * 2) * 0.06; f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); }));
      const appCols = [["#7A4BD3", "Vv"], ["#22A45D", "Bz"], ["#0E9F9A", "Rl"], ["#2E7BE6", "Dr"]];
      const ring = new THREE.Group(); ring.position.set(0, 8.4, 0.2); g.add(ring);
      appCols.forEach(([c], i) => { const a = i / appCols.length * Math.PI * 2; const b = box(ring, 0.8, 0.8, 0.8, c, Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3); b.rotation.y = a; });
      animators.push(t => { ring.rotation.y = t * .5; ring.children.forEach((b, i) => { b.position.y = Math.sin(t * 2 + i) * .2 - .4; }); });
    },
    website(g, s) {
      // a browser window on the roof; the page scrolls and a cursor clicks "Book"
      const tex = screen(640, 420, (c, w, h, t) => {
        const sc = reduce ? 0 : (t * 18) % 120;
        c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#E4E9F2"; c.fillRect(0, 0, w, 44); ["#FF5F57", "#FEBC2E", "#28C840"].forEach((d, i) => { c.fillStyle = d; c.beginPath(); c.arc(26 + i * 24, 22, 8, 0, 7); c.fill(); });
        c.fillStyle = "#FFFFFF"; rr(c, 110, 10, 360, 24, 12); c.fill(); c.fillStyle = "#56607A"; c.font = "500 18px " + DISPLAY; c.textAlign = "left"; c.fillText("sharmasweets.in", 126, 28);
        c.save(); c.beginPath(); c.rect(0, 44, w, h - 44); c.clip(); c.translate(0, -sc);
        c.fillStyle = "#FFE9C2"; c.fillRect(0, 44, w, 190);
        c.fillStyle = "#2A1218"; c.font = "800 44px " + DISPLAY; c.fillText("Sharma Sweets", 34, 118); c.font = "500 24px " + DISPLAY; c.fillText("Fresh mithai since 1985", 36, 156);
        c.fillStyle = "#E8402A"; rr(c, 34, 178, 150, 40, 20); c.fill(); c.fillStyle = "#fff"; c.font = "700 20px " + DISPLAY; c.fillText("Order now", 58, 205);
        c.fillStyle = "#F7941D"; c.beginPath(); c.arc(500, 140, 70, 0, 7); c.fill();
        ["Kaju katli", "Laddoo", "Gift box"].forEach((n, i) => { c.fillStyle = "#F3F5FA"; rr(c, 34 + i * 194, 256, 176, 150, 14); c.fill(); c.fillStyle = ["#FFB627", "#E8402A", "#7A4BD3"][i]; rr(c, 48 + i * 194, 270, 148, 80, 10); c.fill(); c.fillStyle = "#2A1218"; c.font = "700 22px " + DISPLAY; c.fillText(n, 48 + i * 194, 382); });
        c.restore();
        const cx = 120 + Math.sin(t * .9) * 60, cy = 200 + Math.cos(t * 1.3) * 30;
        c.fillStyle = "#111"; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 20, cy + 14); c.lineTo(cx + 9, cy + 16); c.lineTo(cx + 15, cy + 28); c.lineTo(cx + 10, cy + 30); c.lineTo(cx + 4, cy + 18); c.lineTo(cx - 3, cy + 26); c.closePath(); c.fill();
      }, 90);
      box(g, 0.3, 1.6, 0.3, "#4B4458", 0, 4.75, 0.3);
      box(g, 5.0, 3.4, 0.3, "#C8D3E6", 0, 6.1, 0.3);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 3.1), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, 7.8, 0.47); g.add(scr);
    },
    crm(g, s) {
      // a leads board: one card travels New → Follow-up → Won
      const cols = ["New", "Follow-up", "Won"];
      const tex = screen(640, 400, (c, w, h, t) => {
        c.fillStyle = "#F2F6F8"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#0E9F9A"; c.fillRect(0, 0, w, 50); c.fillStyle = "#fff"; c.font = "700 26px " + DISPLAY; c.textAlign = "left"; c.fillText("Leads pipeline", 20, 34);
        c.textAlign = "right"; c.fillText(reduce ? "₹2.6L won" : (t % 6 > 4 ? "₹2.6L won" : "₹2.4L won"), w - 20, 34); c.textAlign = "left";
        cols.forEach((n, i) => {
          c.fillStyle = "#E2E9EE"; rr(c, 14 + i * 210, 64, 198, 320, 12); c.fill();
          c.fillStyle = "#43525A"; c.font = "700 22px " + DISPLAY; c.fillText(n, 28 + i * 210, 94);
          [0, 1].slice(0, 2 - (i === 2 ? 1 : 0)).forEach(k => { c.fillStyle = "#fff"; rr(c, 24 + i * 210, 110 + k * 74, 178, 62, 10); c.fill(); c.fillStyle = "#2A1218"; c.font = "600 19px " + DISPLAY; c.fillText(["Ritu, Salon", "Arjun, Clinic", "Meera, School", "Kabir, Gym", "Sana, Bakery"][i * 2 + k] || "", 36 + i * 210, 138 + k * 74); c.fillStyle = ["#22A45D", "#2E7BE6", "#7A4BD3"][k + i & 1 ? 1 : 0]; rr(c, 36 + i * 210, 148 + k * 74, 70, 14, 7); c.fill(); });
        });
        const p = reduce ? 1 : (t % 6) / 6, stage = Math.min(2, Math.floor(p * 3.4)), f = Math.min(1, (p * 3.4) % 1 * 1.6);
        const x = 24 + (stage + (stage < 2 ? Math.max(0, f - .6) / .4 : 0)) * 210;
        c.fillStyle = "#FFF4C9"; c.strokeStyle = "#FFB627"; c.lineWidth = 4; rr(c, x, 280, 178, 70, 10); c.fill(); c.stroke();
        c.fillStyle = "#2A1218"; c.font = "700 20px " + DISPLAY; c.fillText("Dev, Cafe", x + 12, 308); c.font = "500 17px " + DISPLAY; c.fillText(["Reply sent", "Demo booked", "Paid ₹18,000"][stage], x + 12, 334);
      }, 80);
      box(g, 0.3, 1.4, 0.3, "#4B4458", -2, 4.75, 0.3); box(g, 0.3, 1.4, 0.3, "#4B4458", 2, 4.75, 0.3);
      box(g, 5.1, 3.3, 0.3, "#08514E", 0, 6.0, 0.3);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.0), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, 7.65, 0.47); g.add(scr);
    },
    software(g, s) {
      // bars growing on the roof (sent / delivered / read / replied) + a dish
      const vals = [1, .94, .71, .38], cols = ["#FFF7EC", "#FFD7E6", "#EC5C9B", "#FFB627"];
      const bars = vals.map((v, i) => { const b = box(g, 0.9, 1, 0.9, cols[i], -1.8 + i * 1.2, 4.75, 0.2); b.userData.v = v; return b; });
      animators.push(t => bars.forEach((b, i) => { const k = reduce ? 1 : Math.min(1, Math.max(0.05, ((t * .35 + .0) % 1.4) * 1.3 - i * .12)); const hh = 3.6 * b.userData.v * k; b.scale.y = Math.max(0.05, hh); b.position.y = 4.75 + b.scale.y / 2; }));
      const dish = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), mat("#E7E3EF", { side: THREE.DoubleSide }));
      dish.rotation.x = -1.0; dish.position.set(2.3, 6.0, -1.2); g.add(dish); box(g, 0.2, 1.3, 0.2, "#8C86A0", 2.3, 4.75, -1.2);
      animators.push(t => { dish.rotation.z = Math.sin(t * .7) * .4; });
    },
  };
  SHOPS.forEach(buildShop);

  /* ---------- street furniture: lamps, trees, bunting ---------- */
  const nightGlows = [];
  for (let x = -24.5; x <= 24.5; x += 7) {
    box(WB, 0.25, 5.4, 0.25, "#4B4458", x + 3.5, 0, 4.2);
    box(WB, 1.2, 0.2, 0.3, "#4B4458", x + 3.1, 5.4, 4.2);
    const l = box(world, 0.6, 0.35, 0.6, "#FFF2C2", x + 2.7, 5.05, 4.2, glow("#FFE7A3")); nightGlows.push(l);
  }
  [-26, -10.5, 3.5, 17.5, 27].forEach((x, i) => {
    box(WB, 0.45, 1.6, 0.45, "#7A5032", x, 0, 6.6);
    box(WB, 2.2, 1.8, 2.2, ["#3FAE5B", "#2E9150", "#55BE63"][i % 3], x, 1.4, 6.6);
    box(WB, 1.5, 1.1, 1.5, ["#55BE63", "#3FAE5B", "#2E9150"][i % 3], x, 3.1, 6.6);
  });
  WB.build(world);
  // bunting: little flags strung between the lamp posts, in the logo's rainbow
  const flagGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.3, 0, 0), new THREE.Vector3(0.3, 0, 0), new THREE.Vector3(0, -0.6, 0)]);
  flagGeo.computeVertexNormals();
  const rainbow = ["#E8402A", "#F7941D", "#FFD84A", "#22A45D", "#2E7BE6", "#7A4BD3", "#EC5C9B"];
  const flagXs = []; for (let x = -24; x <= 24; x += 0.9) flagXs.push(x);
  const flags = new THREE.InstancedMesh(flagGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), flagXs.length);
  const fm = new THREE.Object3D();
  const placeFlags = t => flagXs.forEach((x, i) => {
    fm.position.set(x, 5.25 - Math.sin(((x + 24) % 7) / 7 * Math.PI) * 0.6, 4.2); fm.rotation.set(Math.sin(t * 2.2 + x) * 0.25, 0, 0); fm.updateMatrix();
    flags.setMatrixAt(i, fm.matrix);
  });
  flagXs.forEach((x, i) => flags.setColorAt(i, new THREE.Color(rainbow[i % rainbow.length])));
  placeFlags(0); world.add(flags);
  animators.push(t => { placeFlags(t); flags.instanceMatrix.needsUpdate = true; });

  /* ---------- people ---------- */
  const people = [];
  const pick = (a, i) => a[Math.abs(i) % a.length];
  // small seeded random, so the crowd looks the same on every visit
  const rand = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function person(i, pose) {
    const p = new THREE.Group(), r = rand(i * 977 + 13), any = a => a[Math.floor(r() * a.length)];
    const skin = any(SKIN), shirt = CLOTH[i % CLOTH.length], pants = any(PANTS), hair = any(HAIR), longHair = r() < 0.42;
    const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.2, 0.95, 0); legR.position.set(0.2, 0.95, 0);
    for (const leg of [legL, legR]) { const B = batch(); box(B, 0.34, 0.95, 0.4, pants, 0, -0.95, 0); box(B, 0.36, 0.16, 0.52, "#2A1E22", 0, -0.95, 0.05); B.build(leg); }
    p.add(legL, legR);
    const TB = batch();
    if (longHair) box(TB, 1.0, 0.7, 0.62, shirt, 0, 0.75, 0); // kurta hem
    box(TB, 0.95, 1.05, 0.58, shirt, 0, 0.95, 0);
    TB.build(p);
    const head = new THREE.Group(); head.position.set(0, 2.0, 0); p.add(head);
    const HB = batch();
    box(HB, 0.86, 0.82, 0.8, skin, 0, 0, 0);
    box(HB, 0.9, 0.16, 0.84, hair, 0, 0.8, 0);
    box(HB, 0.9, 0.22, 0.18, hair, 0, 0.6, 0.34);
    box(HB, 0.9, 0.5, 0.2, hair, 0, 0.3, -0.34);
    if (longHair) box(HB, 0.9, 1.0, 0.24, hair, 0, -0.45, -0.38);
    box(HB, 0.11, 0.14, 0.04, "#1B1311", -0.18, 0.4, 0.41); box(HB, 0.11, 0.14, 0.04, "#1B1311", 0.18, 0.4, 0.41);
    box(HB, 0.22, 0.06, 0.04, "#B5553E", 0, 0.18, 0.41);
    if (longHair) box(HB, 0.08, 0.08, 0.04, "#C0392B", 0, 0.62, 0.41); // bindi
    HB.build(head);
    const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.62, 1.92, 0); armR.position.set(0.62, 1.92, 0);
    for (const arm of [armL, armR]) { const B = batch(); box(B, 0.28, 0.92, 0.32, shirt, 0, -0.92, 0); box(B, 0.26, 0.22, 0.3, skin, 0, -1.08, 0); B.build(arm); }
    p.add(armL, armR);
    let phone = null;
    if (pose !== "wave") {
      phone = new THREE.Group(); phone.position.set(0, -1.12, 0.12); armR.add(phone);
      box(phone, 0.34, 0.56, 0.08, "#1C1C24", 0, -0.2, 0);
      box(phone, 0.28, 0.46, 0.02, "#8CF5B0", 0, -0.15, 0.05, glow(pick(["#8CF5B0", "#9FD3FF", "#FFE08A"], i)));
    }
    p.userData = { legL, legR, armL, armR, head, phone, pose, seed: i * 1.37 };
    if (pose === "phone") { armR.rotation.x = -1.35; armR.rotation.z = 0.25; head.rotation.x = 0.28; armL.rotation.x = -0.6; armL.rotation.z = -0.3; }
    if (pose === "walk") { armR.rotation.x = -1.2; head.rotation.x = 0.2; }
    p.scale.setScalar(0.78);
    world.add(p); people.push(p);
    return p;
  }
  let pid = 0;
  SHOPS.forEach((s, si) => {
    const n = mobile ? 1 : 2;
    for (let k = 0; k < n; k++) { const p = person(pid++, "phone"); p.position.set(s.x - 1.2 + k * 2.6, 0, -2.4 + (k % 2) * 0.6); p.rotation.y = (k ? -0.5 : 0.4) + Math.PI * 0; }
    const keeper = person(pid++, "wave"); keeper.position.set(s.x + 0.4, 0.15, -5.6); keeper.scale.setScalar(0.72); keeper.userData.keeper = true;
  });
  const walkers = [];
  for (let k = 0; k < (mobile ? 4 : 8); k++) {
    const p = person(pid++, "walk"); const dirn = k % 2 ? 1 : -1;
    p.userData.walk = { dir: dirn, speed: 1.3 + (k % 3) * 0.35, lane: dirn > 0 ? 1.7 : -1.5 + (k % 2) * 0.2 };
    p.position.set(-28 + k * 7.3, 0, p.userData.walk.lane); p.rotation.y = dirn > 0 ? Math.PI / 2 : -Math.PI / 2;
    walkers.push(p);
  }
  // auto-rickshaw
  const auto = new THREE.Group(); world.add(auto);
  box(auto, 2.6, 1.3, 1.6, "#FFD23F", 0, 0.45, 0); box(auto, 1.1, 1.0, 1.6, "#2FA84F", 1.2, 0.45, 0);
  box(auto, 2.7, 0.2, 1.7, "#1E1E26", -0.1, 2.0, 0); box(auto, 0.12, 0.8, 1.5, "#1E1E26", -1.2, 1.2, 0);
  box(auto, 0.12, 0.55, 1.4, "#BFE8FF", 1.75, 1.15, 0);
  [[-0.9, 0.75], [-0.9, -0.75], [1.5, 0]].forEach(([wx, wz]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12), mat("#1E1E26")); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.42, wz); auto.add(w); });
  const autoRider = person(pid++, "walk"); world.remove(autoRider); autoRider.scale.setScalar(0.55); autoRider.position.set(0.8, 0.9, 0); autoRider.rotation.y = Math.PI / 2; auto.add(autoRider);
  auto.position.set(-30, 0, 0.3);

  /* ---------- message bubbles over people with phones ---------- */
  function bubbleTex(kind) {
    return canvasTex(360, 150, (g, w, h) => {
      const col = { wa: "#D6F8C4", offer: "#FFE08A", call: "#E4D8FF", pay: "#CFF3EE", heart: "#FFD3E2", book: "#DCEBFF" }[kind];
      g.fillStyle = "rgba(42,18,24,.25)"; rr(g, 8, 14, w - 16, h - 40, 30); g.fill();
      g.fillStyle = col; rr(g, 4, 6, w - 16, h - 40, 30); g.fill();
      g.beginPath(); g.moveTo(60, h - 36); g.lineTo(52, h - 6); g.lineTo(96, h - 36); g.fill();
      g.fillStyle = "#2A1218"; g.font = "800 46px " + DISPLAY; g.textAlign = "left"; g.textBaseline = "middle";
      const cy = (h - 34) / 2 + 6;
      if (kind === "wa") { g.fillText("Order", 34, cy); g.strokeStyle = "#1E9BE0"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(190, cy); g.lineTo(204, cy + 14); g.lineTo(232, cy - 16); g.moveTo(222, cy + 14); g.lineTo(250, cy - 16); g.stroke(); }
      if (kind === "offer") g.fillText("20% OFF!", 30, cy);
      if (kind === "call") { g.fillText("Press 1", 30, cy); }
      if (kind === "pay") g.fillText("₹ Paid ✓", 30, cy);
      if (kind === "book") g.fillText("Booked!", 30, cy);
      if (kind === "heart") { g.fillStyle = "#E8402A"; g.beginPath(); const x = (w - 16) / 2 + 4, y = cy - 6; g.moveTo(x, y + 30); g.bezierCurveTo(x - 60, y - 6, x - 30, y - 44, x, y - 14); g.bezierCurveTo(x + 30, y - 44, x + 60, y - 6, x, y + 30); g.fill(); }
    }).tex;
  }
  const bubbleKinds = ["wa", "offer", "call", "pay", "heart", "book"];
  const bubbleTexs = Object.fromEntries(bubbleKinds.map(k => [k, bubbleTex(k)]));
  signsReady.then(() => bubbleKinds.forEach(k => { const t = bubbleTex(k); bubbleTexs[k].image = t.image; bubbleTexs[k].needsUpdate = true; }));
  const pool = Array.from({ length: mobile ? 5 : 9 }, () => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTexs.wa, transparent: true, depthTest: false }));
    sp.visible = false; sp.renderOrder = 10; world.add(sp); sp.userData = { life: 0 }; return sp;
  });
  const holders = people.filter(p => p.userData.phone);
  let nextBubble = 0;
  function spawnBubble(t) {
    const sp = pool.find(s => !s.visible); if (!sp) return;
    const p = holders[Math.floor(Math.random() * holders.length)];
    const k = p.userData.walk ? pick(["wa", "pay", "heart"], Math.floor(t * 10)) : bubbleKinds[Math.floor(Math.random() * bubbleKinds.length)];
    const shop = SHOPS.reduce((a, s) => Math.abs(s.x - p.position.x) < Math.abs(a.x - p.position.x) ? s : a);
    const kind = p.userData.walk ? k : ({ whatsapp: "wa", voice: "call", video: "heart", apps: "offer", website: "book", crm: "pay", software: "offer" })[shop.kind] || k;
    sp.material.map = bubbleTexs[kind]; sp.material.opacity = 1; sp.visible = true;
    sp.userData = { life: 0, follow: p };
  }

  /* ---------- camera ---------- */
  const cam = { tx: 0, ty: 2.6, tz: -4, h: 24, ttx: 0, tty: 2.6, ttz: -4, th: 24, px: 0, py: 0 };
  let W = 1, H = 1, view = "overview", leftPad = 0;
  function frame() {
    const aspect = W / H;
    // overview: show the whole street; focus: one shop and its neighbours' edges
    const overviewH = Math.max(mobile ? 22 : 19, 56 / aspect * (1 - leftPad));
    const focusH = Math.max(mobile ? 15.5 : 15, 20 / aspect);
    return { overviewH, focusH, aspect };
  }
  function setTarget(kind, instant) {
    view = kind || "overview";
    const f = frame(), s = SHOPS.find(x => x.kind === kind);
    cam.th = s ? f.focusH : f.overviewH;
    const visW = cam.th * f.aspect;
    cam.ttx = (s ? s.x : 0) - visW * leftPad * 0.5;
    cam.tty = s ? (leftPad ? 3.5 : 4.4) : 2.8; cam.ttz = s ? -5 : -3.4;
    if (instant) { cam.tx = cam.ttx; cam.ty = cam.tty; cam.tz = cam.ttz; cam.h = cam.th; }
  }
  function placeCamera() {
    const yaw = cam.px * 0.12, pitch = cam.py * 0.05;
    const d = DIR.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw); d.y += pitch; d.normalize();
    camera.position.set(cam.tx + d.x * 80, cam.ty + d.y * 80, cam.tz + d.z * 80);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    const hw = cam.h * (W / H) / 2;
    camera.left = -hw; camera.right = hw; camera.top = cam.h / 2; camera.bottom = -cam.h / 2;
    camera.updateProjectionMatrix();
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    setTarget(view, true); placeCamera();
    if (!running) render();
  }

  /* ---------- day / night ---------- */
  function applyMode() {
    hemi.intensity = dark ? 0.75 : 1.6; sun.intensity = dark ? 0.45 : 2.2;
    hemi.color.set(dark ? 0x8C86C8 : 0xffffff); hemi.groundColor.set(dark ? 0x2A2440 : 0x8a7a9a);
    windows.visible = dark;
    scene.traverse(o => { if (o.isPointLight && o.userData.night) o.intensity = dark ? o.userData.night : 0; });
    nightGlows.forEach(l => { l.material = dark ? glow("#FFE7A3") : mat("#FFF2C2"); });
  }
  applyMode();

  /* ---------- picking shops ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function shopAt(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(Object.values(shops).map(s => s.group), true);
    for (const h of hits) { let o = h.object; while (o && !o.userData.kind) o = o.parent; if (o) return o.userData.kind; }
    return null;
  }
  let hoverKind = null, downAt = null;
  canvas.addEventListener("pointermove", ev => {
    if (ev.pointerType === "mouse") {
      const r = canvas.getBoundingClientRect();
      cam.px = ((ev.clientX - r.left) / r.width - 0.5) * 2; cam.py = ((ev.clientY - r.top) / r.height - 0.5) * 2;
      hoverKind = shopAt(ev); canvas.style.cursor = hoverKind ? "pointer" : "";
      if (!running) { placeCamera(); render(); }
    }
  });
  canvas.addEventListener("pointerleave", () => { hoverKind = null; cam.px = cam.py = 0; canvas.style.cursor = ""; });
  canvas.addEventListener("pointerdown", ev => { downAt = [ev.clientX, ev.clientY]; });
  canvas.addEventListener("pointerup", ev => {
    if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 8) { downAt = null; return; }
    downAt = null; const k = shopAt(ev); if (k && opt.onPick) opt.onPick(k);
  });

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let running = false, raf = 0, t = 0;
  function render() { renderer.render(scene, camera); }
  function step() { tick(Math.min(clock.getDelta(), 0.05)); raf = requestAnimationFrame(step); }
  function tick(dt) {
    t += dt;
    const k = 1 - Math.pow(0.0025, dt);   // smooth glide
    cam.tx += (cam.ttx - cam.tx) * k; cam.ty += (cam.tty - cam.ty) * k; cam.tz += (cam.ttz - cam.tz) * k; cam.h += (cam.th - cam.h) * k;
    placeCamera();
    animators.forEach(f => f(t, dt));
    // shops: the hovered or focused one lifts a little
    Object.entries(shops).forEach(([kind, s]) => { const up = (kind === hoverKind ? 0.25 : 0) + (kind === view ? 0.12 : 0); s.group.position.y += (up - s.group.position.y) * k; });
    people.forEach(p => {
      const u = p.userData, sd = u.seed;
      if (u.walk) {
        p.position.x += u.walk.dir * u.walk.speed * dt;
        if (p.position.x > 32) p.position.x = -32; if (p.position.x < -32) p.position.x = 32;
        const sw = Math.sin(t * 7 * u.walk.speed + sd);
        u.legL.rotation.x = sw * 0.6; u.legR.rotation.x = -sw * 0.6; u.armL.rotation.x = -sw * 0.5;
        p.position.y = Math.abs(Math.cos(t * 7 * u.walk.speed + sd)) * 0.08;
      } else if (u.pose === "phone") {
        u.head.rotation.y = Math.sin(t * 0.8 + sd) * 0.25; p.position.y = Math.max(0, Math.sin(t * 2 + sd) * 0.04);
        u.armR.rotation.x = -1.35 + Math.sin(t * 3 + sd) * 0.04;
      } else {
        u.armR.rotation.z = 2.6 + Math.sin(t * 6 + sd) * 0.35; u.armR.rotation.x = 0; u.head.rotation.z = Math.sin(t * 1.5 + sd) * 0.1;
      }
    });
    auto.position.x += dt * 4.2; if (auto.position.x > 34) auto.position.x = -34;
    auto.position.y = Math.abs(Math.sin(t * 9)) * 0.05;
    if (t > nextBubble) { spawnBubble(t); nextBubble = t + (mobile ? 0.9 : 0.55); }
    pool.forEach(sp => {
      if (!sp.visible) return;
      const u = sp.userData; u.life += dt;
      const f = u.follow, a = Math.min(1, u.life * 5);
      sp.position.set(f.position.x, f.position.y + 2.9 + u.life * 0.35, f.position.z + 0.2);
      const s = 1.7 * (u.life < .2 ? a * (1.15 - .15 * a) : 1);
      sp.scale.set(s * 2.4, s, 1);
      sp.material.opacity = u.life > 2 ? Math.max(0, 1 - (u.life - 2) * 3) : 1;
      if (u.life > 2.4) sp.visible = false;
    });
    render();
  }
  function resume() { if (running || reduce) return; running = true; clock.getDelta(); raf = requestAnimationFrame(step); }
  function pause() { running = false; cancelAnimationFrame(raf); }

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  resize();
  if (reduce) { animators.forEach(f => f(0, 0)); people.forEach(p => { if (p.userData.pose === "wave") p.userData.armR.rotation.z = 2.6; }); render(); signsReady.then(() => setTimeout(render, 60)); }

  return {
    focus(kind, instant) { setTarget(kind, instant || reduce); if (reduce || !running) { placeCamera(); render(); } },
    setLeftPad(p) { leftPad = p; setTarget(view, true); placeCamera(); if (!running) render(); },
    setDark(d) { dark = !!d; applyMode(); if (!running) render(); },
    // test hook: step the clock without the animation frame (used for screenshots)
    advance(sec, n) { for (let i = 0; i < (n || 1); i++) tick(sec); },
    pause, resume,
    info() { return Object.assign({}, renderer.info.render, { meshes: (() => { let n = 0; scene.traverse(o => { if (o.isMesh || o.isSprite) n++; }); return n; })() }); },
    kinds: SHOPS.map(s => s.kind),
    dispose() { pause(); ro.disconnect(); textures.forEach(x => x.dispose()); renderer.dispose(); },
  };
}
