/* VB Bazaar: the home page hero. An Indian market street in real 3D (three.js): one shop per service, soft shadows from a
   low sun, image-based light, people using their phones. The camera glides to the shop of the hero slide that is showing.
   Everything is built in code (no model files). Exports createBazaar(canvas, options). */
import * as THREE from "./vendor/three-0.170.0.module.min.js";
import { RoundedBoxGeometry } from "./vendor/addons/RoundedBoxGeometry.js";
import { RoomEnvironment } from "./vendor/addons/RoomEnvironment.js";

// Street order follows the page: reach people, our apps in the middle, reply fast, win and run.
export const SHOPS = [
  { kind: "whatsapp", x: -28, wall: "#2E9E62", trim: "#155C39", name: "WhatsApp", sub: "ऑफ़र सीधे फ़ोन पर" },
  { kind: "voice", x: -21, wall: "#6F4BC2", trim: "#3E2780", name: "Voice Calls", sub: "IVR · ब्रॉडकास्ट" },
  { kind: "video", x: -14, wall: "#D9483A", trim: "#8E2318", name: "AI Video", sub: "रील्स · विज्ञापन" },
  { kind: "ads", x: -7, wall: "#E58A2E", trim: "#97500F", name: "Ads & SEO", sub: "Google · Meta" },
  { kind: "apps", x: 0, wall: "#F2B33D", trim: "#8F5D0C", name: "Our Apps", sub: "हमारे ऐप्स" },
  { kind: "software", x: 7, wall: "#D9578F", trim: "#8A2453", name: "Campaign Panel", sub: "बल्क कैंपेन" },
  { kind: "chatbot", x: 14, wall: "#3A8FD6", trim: "#1C5486", name: "AI Chatbot", sub: "24×7 जवाब" },
  { kind: "website", x: 21, wall: "#3C6FD8", trim: "#1E3F8C", name: "Websites", sub: "आपकी दुकान ऑनलाइन" },
  { kind: "crm", x: 28, wall: "#1E9C93", trim: "#0D5F59", name: "CRM", sub: "हर लीड याद" },
];
const SKIN = ["#E9B892", "#D49C72", "#B97C55", "#8E5B3B", "#F0C7A2", "#A86D48"];
const CLOTH = ["#C8433A", "#3B6FB6", "#E7B23A", "#2F8F5B", "#6C4FA8", "#D9668F", "#F2EEE6", "#1F7A8C", "#9C5B2E", "#3E4A63"];
const PANTS = ["#2F3A52", "#4B5873", "#5A4636", "#2C3E3B", "#6E6252", "#24262E"];
const HAIR = ["#1B1311", "#2A1A14", "#3A2418", "#141018"];
const FONT = '"Sora", "Figtree", system-ui, sans-serif';
const HFONT = '"Mukta", "Sora", system-ui, sans-serif';

export function createBazaar(canvas, opt = {}) {
  const reduce = !!opt.reduce, mobile = !!opt.mobile;
  let dark = !!opt.dark;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 600);
  const DIR = new THREE.Vector3(6, 6.2, 20).normalize();
  scene.fog = new THREE.Fog(0xE8E2EA, 60, 160);

  /* ---------- materials ---------- */
  const mats = new Map();
  const std = (c, o) => {
    const key = c + JSON.stringify(o || {});
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.72, metalness: 0 }, o || {})));
    return mats.get(key);
  };
  const glow = (c, k) => std(c, { emissive: c, emissiveIntensity: k == null ? 1.2 : k, roughness: 0.4 });
  const vmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const textures = [];

  /* ---------- geometry ---------- */
  const geos = new Map();
  const rbox = (w, h, d, r) => {
    const k = [w, h, d, r].join();
    if (!geos.has(k)) geos.set(k, r ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)) : new THREE.BoxGeometry(w, h, d));
    return geos.get(k);
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  // A batch merges parts that never move relative to each other into one mesh with vertex colours: one draw call.
  function batch() {
    const pos = [], nor = [], col = [];
    return {
      isBatch: true,
      geo(g, color, x, y, z, rx, ry, rz, sx, sy, sz) {
        const src = g.index ? g.toNonIndexed() : g;
        e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); v1.set(x, y, z); v2.set(sx || 1, sy || 1, sz || 1);
        m4.compose(v1, q, v2);
        const nm = new THREE.Matrix3().getNormalMatrix(m4), c = new THREE.Color(color);
        const p = src.attributes.position, n = src.attributes.normal, a = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) {
          a.fromBufferAttribute(p, i).applyMatrix4(m4); pos.push(a.x, a.y, a.z);
          a.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(a.x, a.y, a.z);
          col.push(c.r, c.g, c.b);
        }
        if (src !== g) src.dispose();
      },
      build(parent, m, shadow = true) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
        const mesh = new THREE.Mesh(g, m || vmat); mesh.castShadow = shadow; mesh.receiveShadow = true; parent.add(mesh); return mesh;
      },
    };
  }
  // a rounded box standing on y (its bottom), into a batch or as its own mesh
  function box(parent, w, h, d, color, x, y, z, r, m) {
    const g = rbox(w, h, d, r == null ? Math.min(0.08, w / 4, h / 4, d / 4) : r);
    if (parent.isBatch) { parent.geo(g, color, x, y + h / 2, z); return null; }
    const mesh = new THREE.Mesh(g, m || std(color)); mesh.position.set(x, y + h / 2, z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  const cyl = (rt, rb, h, seg) => { const k = "c" + [rt, rb, h, seg]; if (!geos.has(k)) geos.set(k, new THREE.CylinderGeometry(rt, rb, h, seg || 16)); return geos.get(k); };
  const sph = (r, seg) => { const k = "s" + r + "," + seg; if (!geos.has(k)) geos.set(k, new THREE.SphereGeometry(r, seg || 16, Math.max(8, (seg || 16) * .75 | 0))); return geos.get(k); };
  const cap = (r, l) => { const k = "p" + r + "," + l; if (!geos.has(k)) geos.set(k, new THREE.CapsuleGeometry(r, l, 3, 10)); return geos.get(k); };

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    textures.push(t); return { tex: t, g, c };
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const shade = (hex, k) => "#" + new THREE.Color(hex).offsetHSL(0, 0, k).getHexString();
  const fontsReady = (document.fonts && document.fonts.load)
    ? Promise.all([document.fonts.load('700 60px "Sora"', "WhatsApp"), document.fonts.load('600 40px "Mukta"', "आपकी दुकान")]).catch(() => {})
    : Promise.resolve();

  /* ---------- light ---------- */
  const hemi = new THREE.HemisphereLight(0xDCEBFF, 0xE9D7C2, 0.55);
  const sun = new THREE.DirectionalLight(0xFFE3C4, 2.6);
  sun.position.set(-26, 34, 22); sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 24, bottom: -24, near: 1, far: 120 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  const sunTarget = new THREE.Object3D(); sunTarget.position.set(0, 0, -4); scene.add(sunTarget); sun.target = sunTarget;
  scene.add(hemi, sun);

  /* ---------- ground ---------- */
  const world = new THREE.Group(); scene.add(world);
  const tileTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#D8CBB8"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#E1D4C1" : "#E8DDCC"; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); }
  }).tex;
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(60, 8);
  const roadTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#4E5263"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const s = Math.random() * 1.6; g.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; g.fillRect(Math.random() * w, Math.random() * h, s, s); }
  }).tex;
  roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping; roadTex.repeat.set(40, 3);
  const plane = (w, d, m, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(0, y, z); p.receiveShadow = true; world.add(p); return p; };
  plane(160, 20, new THREE.MeshStandardMaterial({ map: tileTex, roughness: .9 }), 0, -11.6);       // pavement behind the street
  plane(160, 6.6, new THREE.MeshStandardMaterial({ map: roadTex, roughness: .95 }), -0.12, 1.8);   // road
  const frontTex = tileTex.clone(); frontTex.repeat.set(60, 14); frontTex.needsUpdate = true;
  plane(160, 30, new THREE.MeshStandardMaterial({ map: frontTex, roughness: .9 }), 0, 20.1);          // pavement in front
  const WB = batch();
  for (let x = -70; x < 70; x += 4) box(WB, 1.8, 0.02, 0.22, "#F1E6C2", x, -0.11, 1.8, 0);      // lane marks
  for (let x = -70; x < 70; x += 1.2) {                                                           // kerb stones, painted black and yellow
    const c = Math.round(x / 1.2) % 2 ? "#2C2A30" : "#E8C33A";
    box(WB, 1.16, 0.22, 0.42, c, x, -0.08, -1.5, 0); box(WB, 1.16, 0.22, 0.42, c, x, -0.08, 5.1, 0);
  }

  /* ---------- skyline: soft buildings fading into the haze ---------- */
  const skyCols = ["#CFC4E3", "#C3CFE6", "#E4CACB", "#CAD9E2", "#D9CDE8", "#E6D5C6"];
  const SKY = batch(), WINB = batch();
  for (let i = 0, x = -80; x < 80; i++) {
    const w = 4 + (i * 7 % 5), h = 9 + (i * 13 % 11), z = -30 - (i % 3) * 4;
    box(SKY, w, h, 4, skyCols[i % skyCols.length], x + w / 2, 0, z, 0);
    box(SKY, w + 0.3, 0.3, 4.3, "#B9AFC8", x + w / 2, h, z, 0);
    if (i % 3 === 0) SKY.geo(cyl(0.6, 0.6, 1.1, 14), "#2B2B30", x + w / 2 - w / 4, h + 0.85, z);   // water tank
    for (let r = 1.4; r < h - 1; r += 1.6) for (let c = -w / 2 + 0.9; c < w / 2 - 0.5; c += 1.3) {
      box(SKY, 0.7, 0.9, 0.06, "#A4ACC2", x + w / 2 + c, r, z + 2.02, 0);
      if ((i + Math.round(r) + Math.round(c * 3)) % 3 === 0) box(WINB, 0.62, 0.82, 0.04, "#FFD98A", x + w / 2 + c, r + 0.04, z + 2.07, 0);
    }
    x += w + 0.8;
  }
  const skyline = SKY.build(world, null, false); skyline.receiveShadow = false;
  const windows = WINB.build(world, glow("#FFD98A", 1.6), false); windows.visible = false;

  /* ---------- shops ---------- */
  const shops = {};
  const animators = [];
  const nightOnly = [];   // meshes that glow only at night
  const night = (mesh, on, off) => { mesh.userData.on = on; mesh.userData.off = off; nightOnly.push(mesh); return mesh; };

  function awningTex(color) {
    return canvasTex(512, 256, (g, w, h) => {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#F7F1E6" : color; g.fillRect(i * w / 8, 0, w / 8, h); }
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(0,0,0,.10)"); gr.addColorStop(.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(255,255,255,.06)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }).tex;
  }
  function valanceTex(color) {
    return canvasTex(512, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#F7F1E6" : color; g.fillRect(i * w / 8, 0, w / 8, h * .45); g.beginPath(); g.arc(i * w / 8 + w / 16, h * .45, w / 16, 0, Math.PI); g.fill(); }
    }).tex;
  }
  function signTex(s) {
    const t = canvasTex(1024, 240, () => {});
    const draw = () => {
      const g = t.g, w = 1024, h = 240;
      g.clearRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, s.trim); gr.addColorStop(1, shade(s.trim, -0.08));
      g.fillStyle = gr; rr(g, 0, 0, w, h, 34); g.fill();
      g.strokeStyle = "rgba(255,240,215,.5)"; g.lineWidth = 5; rr(g, 14, 14, w - 28, h - 28, 26); g.stroke();
      g.fillStyle = "#FFF6E8"; g.textAlign = "center"; g.textBaseline = "alphabetic";
      g.font = "700 92px " + FONT; g.fillText(s.name, w / 2, 122);
      g.font = "600 54px " + HFONT; g.globalAlpha = .82; g.fillText(s.sub, w / 2, 196); g.globalAlpha = 1;
      t.tex.needsUpdate = true;
    };
    draw(); fontsReady.then(draw);
    return t.tex;
  }
  function screen(w, h, draw, every) {
    const t = canvasTex(w, h, () => {});
    let last = -1;
    const tick = tt => { const f = Math.floor(tt * 1000 / (every || 1e9)); if (f !== last) { last = f; draw(t.g, w, h, tt); t.tex.needsUpdate = true; } };
    tick(0); fontsReady.then(() => { last = -1; tick(0); });
    if (every && !reduce) animators.push(tick);
    return t.tex;
  }
  // a framed screen standing on two posts on the roof
  function rooftopScreen(g, tex, w, h, y, frame) {
    box(g, 0.22, y - 4.6, 0.22, "#3B3742", -w * .3, 4.6, 0.1, 0.05); box(g, 0.22, y - 4.6, 0.22, "#3B3742", w * .3, 4.6, 0.1, 0.05);
    box(g, w + 0.3, h + 0.3, 0.26, frame || "#24212B", 0, y, 0.2, 0.1);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scr.position.set(0, y + (h + 0.3) / 2, 0.34); g.add(scr); return scr;
  }

  function buildShop(s) {
    const g = new THREE.Group(); g.position.set(s.x, 0, -8); g.userData.kind = s.kind; world.add(g);
    const SB = batch(), dk = shade(s.wall, -0.1), lt = shade(s.wall, 0.06);
    box(SB, 6.4, 0.3, 5.0, "#CDBFAE", 0, 0, 0, 0.06);                         // plinth
    box(SB, 5.8, 5.3, 3.6, s.wall, 0, 0.3, -0.4, 0.14);                       // building body
    box(SB, 0.62, 5.3, 0.8, lt, -2.59, 0.3, 1.8, 0.08); box(SB, 0.62, 5.3, 0.8, lt, 2.59, 0.3, 1.8, 0.08); // side pillars
    box(SB, 5.8, 2.15, 0.8, lt, 0, 3.45, 1.8, 0.08);                           // lintel that carries the sign
    box(SB, 6.15, 0.32, 4.75, dk, 0, 5.6, 0, 0.1);                             // cornice
    for (const [w, d, x, z] of [[6.1, .25, 0, 2.25], [6.1, .25, 0, -2.25], [.25, 4.5, 3.0, 0], [.25, 4.5, -3.0, 0]]) box(SB, w, 0.45, d, shade(s.wall, -0.04), x, 5.9, z, 0.06); // parapet
    box(SB, 4.56, 3.1, 0.06, "#3A2A2A", 0, 0.32, 1.42, 0.01);                 // back wall of the shop, in shade
    box(SB, 4.56, 0.12, 0.8, "#6B4A36", 0, 3.33, 1.8, 0.01);                   // ceiling
    for (let r = 0; r < 3; r++) {                                              // shelves with goods
      box(SB, 4.3, 0.06, 0.42, "#8A5E40", 0, 1.0 + r * 0.72, 1.66, 0.01);
      for (let k = 0; k < 7; k++) box(SB, 0.4, 0.34 + (k % 3) * 0.08, 0.3, CLOTH[(k * 3 + r + Math.abs(s.x)) % CLOTH.length], -1.86 + k * 0.62, 1.06 + r * 0.72, 1.66, 0);
    }
    box(SB, 4.3, 1.0, 0.8, "#8A5A3A", 0, 0.3, 2.62, 0.08);                    // counter
    box(SB, 4.4, 0.08, 0.92, "#C08B5F", 0, 1.3, 2.62, 0.03);
    for (const px of [-1.5, -0.5, 1.4]) box(SB, 0.5, 0.34, 0.42, CLOTH[(Math.round(px * 3) + Math.abs(s.x) + 20) % CLOTH.length], px, 1.38, 2.62, 0.06);
    SB.geo(cyl(0.5, 0.5, 1.3, 18), "#2A2A30", 1.6, 6.8, -1.1);                 // rooftop water tank
    SB.geo(cyl(0.52, 0.52, 0.08, 18), "#3A3A40", 1.6, 7.47, -1.1);
    box(SB, 1.1, 0.7, 0.7, "#D9DCE2", -1.8, 5.92, -1.2, 0.06);                  // AC unit
    SB.build(g);
    // fabric awning: a quarter-cylinder with stripes, and a scalloped valance along its edge
    const aw = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 5.2, 24, 1, true, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: awningTex(s.wall), roughness: .85, side: THREE.DoubleSide }));
    aw.rotation.set(0, 0, Math.PI / 2); aw.scale.set(0.62, 1, 1.25);
    aw.position.set(0, 2.78, 2.2); aw.castShadow = true; aw.receiveShadow = true; g.add(aw);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.38), new THREE.MeshStandardMaterial({ map: valanceTex(s.wall), transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .85 }));
    val.position.set(0, 2.62, 3.45); val.castShadow = true; g.add(val);
    // signboard on the facade with two small lamps over it
    const signMat = new THREE.MeshStandardMaterial({ map: signTex(s), roughness: .45, emissive: 0xffffff, emissiveIntensity: 0 });
    const sign = new THREE.Mesh(rbox(5.0, 1.17, 0.16, 0.08), [std(s.trim), std(s.trim), std(s.trim), std(s.trim), signMat, std(s.trim)]);
    sign.position.set(0, 4.55, 2.28); sign.castShadow = true; g.add(sign);
    for (const lx of [-1.5, 1.5]) { box(g, 0.07, 0.07, 0.55, "#2B2B30", lx, 5.3, 2.5, 0.02); night(box(g, 0.32, 0.14, 0.22, "#2B2B30", lx, 5.22, 2.78, 0.04), glow("#FFE2A8", 2), std("#2B2B30")); }
    night(box(g, 4.2, 0.06, 0.1, "#FFE7B8", 0, 3.24, 2.05, 0.02), glow("#FFE2A8", 2.4), std("#E9E1D2"));
    const roof = new THREE.Group(); roof.position.y = 1.0; g.add(roof);
    shops[s.kind] = { group: g, def: s, signMat };
    PROPS[s.kind] && PROPS[s.kind](roof, s, g);
    // a potted plant beside every other shop, a parked scooter beside the others
    if (Math.round(s.x / 7) % 2) plant(g, 3.4, 2.4); else scooter(g, 3.6, 2.6, s.wall);
    return g;
  }
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85 });
  function plant(parent, x, z) {
    const B = batch();
    B.geo(cyl(0.38, 0.28, 0.6, 14), "#B4643C", x, 0.3, z);
    B.geo(new THREE.IcosahedronGeometry(0.55, 1), "#3F8F4E", x, 1.0, z);
    B.geo(new THREE.IcosahedronGeometry(0.4, 1), "#4FA35D", x + 0.25, 1.35, z + 0.1);
    B.build(parent, leafMat);
  }
  function scooter(parent, x, z, c) {
    const S = new THREE.Group(); S.position.set(x, 0, z); S.rotation.y = -0.5; parent.add(S);
    const B = batch();
    B.geo(rbox(0.5, 0.5, 1.5, 0.2), c, 0, 0.62, 0); B.geo(rbox(0.46, 0.18, 0.7, 0.08), "#222", 0, 0.98, -0.25);
    B.geo(rbox(0.12, 0.8, 0.12, 0.05), "#333", 0, 1.1, 0.7, -0.3); B.geo(rbox(0.7, 0.08, 0.08, 0.03), "#333", 0, 1.5, 0.82);
    for (const wz of [-0.62, 0.68]) B.geo(cyl(0.28, 0.28, 0.16, 18), "#1E1E22", 0, 0.28, wz, 0, 0, Math.PI / 2);
    B.build(S);
  }

  /* little chat bubble used on the screens */
  function chatBubble(g, x, y, w, text, out, sz) {
    g.font = "500 " + sz + "px " + FONT;
    const lines = String(text).split("\n"), bh = lines.length * sz * 1.3 + 20;
    g.fillStyle = "rgba(0,0,0,.08)"; rr(g, x + 1, y + 3, w, bh, 16); g.fill();
    g.fillStyle = out ? "#D8F6C9" : "#FFFFFF"; rr(g, x, y, w, bh, 16); g.fill();
    g.fillStyle = "#13261C"; g.textAlign = "left";
    lines.forEach((l, i) => g.fillText(l, x + 16, y + 14 + (i + .85) * sz * 1.25));
    if (out) { g.strokeStyle = "#34B7F1"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x + w - 44, y + bh - 15); g.lineTo(x + w - 38, y + bh - 9); g.lineTo(x + w - 28, y + bh - 21); g.moveTo(x + w - 32, y + bh - 9); g.lineTo(x + w - 22, y + bh - 21); g.stroke(); }
    return bh;
  }
  const appIcon = (g, x, y, s, color, letter) => { g.fillStyle = color; rr(g, x, y, s, s, s * .26); g.fill(); g.fillStyle = "#fff"; g.font = "700 " + s * .42 + "px " + FONT; g.textAlign = "center"; g.fillText(letter, x + s / 2, y + s * .64); g.textAlign = "left"; };

  const PROPS = {
    whatsapp(g) {
      const ph = new THREE.Group(); ph.position.set(0.4, 5.3, 0.4); g.add(ph);
      box(ph, 2.4, 4.3, 0.3, "#16161C", 0, 0, 0, 0.32);
      const chat = [["Hi Priya! Diwali offer:\n20% off this week", 1], ["Valid on combos?", 0], ["Yes, on every combo", 1], ["Book 2 for me please", 0], ["Done! Order #482", 1]];
      const tex = screen(380, 700, (c, w, h, t) => {
        const n = reduce ? chat.length : 1 + Math.floor(t / 1.5) % (chat.length + 2);
        c.fillStyle = "#EFE7DE"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#0F7A4A"; c.fillRect(0, 0, w, 92);
        c.fillStyle = "#fff"; c.beginPath(); c.arc(48, 48, 26, 0, 7); c.fill();
        c.fillStyle = "#0F7A4A"; c.font = "700 24px " + FONT; c.textAlign = "center"; c.fillText("VB", 48, 57);
        c.fillStyle = "#fff"; c.textAlign = "left"; c.font = "600 26px " + FONT; c.fillText("Your Brand", 88, 44); c.font = "400 19px " + FONT; c.globalAlpha = .85; c.fillText("Business account", 88, 70); c.globalAlpha = 1;
        let y = 112;
        chat.slice(0, Math.min(n, chat.length)).forEach(([m, out]) => { const bw = 262; y += chatBubble(c, out ? w - bw - 14 : 14, y, bw, m, out, 22) + 12; });
      }, 350);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 3.96), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      scr.position.set(0, 2.15, 0.16); ph.add(scr);
      animators.push(t => { ph.rotation.y = Math.sin(t * .5) * .14; });
    },
    voice(g, s, base) {
      const pole = new THREE.Group(); pole.position.set(3.55, 1.0, 2.0); base.add(pole);
      box(pole, 0.22, 7.6, 0.22, "#5B5866", 0, -1.0, 0, 0.06);
      const horn = new THREE.ConeGeometry(0.5, 1.1, 18, 1, true);
      const rings = [];
      [[7.0, 0.5], [6.3, -0.35], [5.6, 0.2]].forEach(([y, ry], i) => {
        const h = new THREE.Mesh(horn, std("#E4E0EA", { side: THREE.DoubleSide, metalness: .3, roughness: .4 })); h.rotation.set(0, ry, Math.PI / 2); h.position.set(0.62, y, 0.1); h.castShadow = true; pole.add(h);
        for (let k = 0; k < 2; k++) {
          const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 36), new THREE.MeshBasicMaterial({ color: s.wall, transparent: true, depthWrite: false }));
          r.rotation.y = Math.PI / 2 + ry; r.position.set(1.3, y, 0.1); r.userData = { phase: k * 0.5 + i * 0.33, ry }; pole.add(r); rings.push(r);
        }
      });
      animators.push(t => rings.forEach(r => { const p = (t * .55 + r.userData.phase) % 1; r.scale.setScalar(1 + p * 1.8); r.material.opacity = (1 - p) * .7; r.position.x = 1.3 + p * 1.6; r.position.z = 0.1 - Math.sin(r.userData.ry) * p * 1.6; }));
      if (reduce) rings.forEach(r => { r.scale.setScalar(1.8); r.material.opacity = .45; });
      const keys = new THREE.Group(); keys.position.set(-1.3, 6.0, 0.6); g.add(keys);
      [1, 2, 3].forEach((k, i) => {
        const tex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = i ? "#FFFFFF" : "#F2B33D"; rr(c, 0, 0, w, h, 28); c.fill(); c.fillStyle = "#2A1A2E"; c.font = "700 72px " + FONT; c.textAlign = "center"; c.fillText(String(k), w / 2, 92); }).tex;
        const m = new THREE.Mesh(rbox(0.7, 0.7, 0.16, 0.12), [std("#ddd"), std("#ddd"), std("#ddd"), std("#ddd"), new THREE.MeshStandardMaterial({ map: tex, roughness: .4 }), std("#ddd")]);
        m.position.set(i * 0.85, 0, 0); m.castShadow = true; keys.add(m);
      });
      animators.push(t => keys.children.forEach((k, i) => { k.position.z = (Math.floor(t * 1.2) % 3 === i) ? -0.06 : 0; }));
    },
    video(g) {
      const scenes = [["#F2B33D", "Flat 20% off", "this weekend"], ["#6F4BC2", "AI presenter", "Hindi · English"], ["#2E9E62", "Reels & Shorts", "auto captions"]];
      const tex = screen(640, 360, (c, w, h, t) => {
        const i = reduce ? 0 : Math.floor(t / 2.4) % scenes.length, [bg, a, b] = scenes[i], p = reduce ? 1 : (t / 2.4) % 1;
        const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, bg); gr.addColorStop(1, shade(bg, -0.15)); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.arc(w * .8, h * .44, 110 + p * 26, 0, 7); c.fill();
        c.fillStyle = "#1A1220"; c.textAlign = "left"; c.font = "700 58px " + FONT; c.fillText(a, 36, 150);
        c.font = "500 32px " + FONT; c.fillText(b, 38, 200);
        c.fillStyle = "rgba(20,14,26,.82)"; rr(c, 36, 252, 380, 50, 12); c.fill();
        c.fillStyle = "#fff"; c.font = "500 24px " + FONT; c.fillText("CC  " + a.toLowerCase(), 54, 285);
        c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(0, h - 8, w, 8); c.fillStyle = "#fff"; c.fillRect(0, h - 8, w * p, 8);
      }, 120);
      rooftopScreen(g, tex, 4.6, 2.6, 6.4);
      const cam = new THREE.Group(); cam.position.set(-3.7, -1.0, 3.4); cam.rotation.y = 0.5; g.add(cam);
      for (const [lx, lz] of [[-0.3, 0.2], [0.3, 0.2], [0, -0.35]]) { const l = new THREE.Mesh(cyl(0.03, 0.03, 1.7, 6), std("#26262C")); l.position.set(lx * .6, 0.85, lz * .6); l.rotation.set(lz * 0.35, 0, -lx * 0.35); l.castShadow = true; cam.add(l); }
      box(cam, 0.8, 0.55, 0.5, "#26262C", 0, 1.7, 0, 0.1);
      const lens = new THREE.Mesh(cyl(0.18, 0.2, 0.4, 18), std("#111", { metalness: .6, roughness: .25 })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.98, 0.42); cam.add(lens);
      const rec = box(cam, 0.1, 0.1, 0.04, "#FF3B30", 0.28, 2.15, 0.26, 0.02, glow("#FF3B30", 2));
      animators.push(t => { rec.visible = Math.floor(t * 2) % 2 === 0; });
    },
    ads(g) {
      const tex = screen(640, 360, (c, w, h, t) => {
        c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#F1F3F7"; rr(c, 28, 26, w - 56, 56, 28); c.fill();
        c.strokeStyle = "#7A8193"; c.lineWidth = 4; c.beginPath(); c.arc(62, 54, 12, 0, 7); c.moveTo(71, 63); c.lineTo(80, 72); c.stroke();
        const qy = "salon near me", n = reduce ? qy.length : Math.min(qy.length, Math.floor((t % 5) * 6));
        c.fillStyle = "#2A2A33"; c.font = "500 26px " + FONT; c.textAlign = "left"; c.fillText(qy.slice(0, n), 96, 63);
        c.fillStyle = "#1A73E8"; c.font = "600 19px " + FONT; c.fillText("Sponsored", 36, 122);
        c.fillStyle = "#1A0DAB"; c.font = "600 29px " + FONT; c.fillText("Glow Salon · Book today", 36, 160);
        c.fillStyle = "#4D5156"; c.font = "400 20px " + FONT; c.fillText("4.8 stars · 320 reviews · Open now", 36, 192);
        c.fillStyle = "#E8F0E4"; rr(c, 36, 214, 280, 120, 14); c.fill();
        c.strokeStyle = "#C9D6C3"; c.lineWidth = 6; c.beginPath(); c.moveTo(36, 290); c.lineTo(316, 250); c.moveTo(150, 214); c.lineTo(190, 334); c.stroke();
        c.fillStyle = "#E1453A"; c.beginPath(); c.arc(176, 262, 16, Math.PI, 0); c.lineTo(176, 296); c.closePath(); c.fill();
        c.fillStyle = "#F3F6FB"; rr(c, 340, 214, 264, 120, 14); c.fill();
        const k = reduce ? 1 : Math.min(1, (t % 5) / 3);
        c.strokeStyle = "#2E9E62"; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath();
        [[360, 312], [410, 300], [460, 306], [510, 272], [580, 236]].forEach(([x, y], i) => { const yy = 320 - (320 - y) * k; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke();
        c.fillStyle = "#2E9E62"; c.font = "700 24px " + FONT; c.fillText("+38% leads", 362, 246);
      }, 120);
      rooftopScreen(g, tex, 4.6, 2.6, 6.4, "#F4F4F6");
    },
    apps(g) {
      const torch = new THREE.Group(); torch.position.set(0, 5.1, -0.2); g.add(torch);
      const B = batch();
      box(B, 2.2, 0.45, 2.2, "#B9AC9B", 0, 0, 0, 0.08); box(B, 1.6, 0.45, 1.6, "#CFC3B2", 0, 0.45, 0, 0.08);
      B.build(torch);
      const gold = std("#D9A441", { metalness: .85, roughness: .28 });
      const handle = new THREE.Mesh(cyl(0.36, 0.2, 2.1, 20), std("#7A3A22", { roughness: .5 })); handle.position.set(0, 1.95, 0); handle.castShadow = true; torch.add(handle);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 10, 28), gold); ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.8, 0); torch.add(ring);
      const cup = new THREE.Mesh(cyl(0.95, 0.42, 0.8, 28), gold); cup.position.set(0, 3.25, 0); cup.castShadow = true; torch.add(cup);
      const flames = [];
      const fmat = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
      const tongue = (c, r, h, x, z, tilt) => { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), fmat(c)); f.geometry.translate(0, h / 2, 0); f.position.set(x, 3.6, z); f.rotation.set(tilt[0], 0, tilt[1]); torch.add(f); flames.push(f); };
      [[0.5, 0], [-0.45, 0.22], [0.08, -0.48], [-0.14, 0.5], [0.45, 0.42]].forEach(([x, z], i) => tongue(i % 2 ? "#E2412C" : "#F2661C", 0.38, 1.4 + (i % 3) * 0.32, x, z, [z * 0.45, -x * 0.45]));
      tongue("#F7941D", 0.6, 2.2, 0, 0.05, [0, 0]);
      tongue("#FFD25A", 0.36, 1.5, 0, 0.32, [0.1, 0]);
      const fl = new THREE.PointLight(0xFF8A3D, 0, 22, 1.6); fl.position.set(0, 5.2, 0.6); torch.add(fl); fl.userData.night = 40;
      animators.push(t => flames.forEach((f, i) => { const k = 1 + Math.sin(t * (6 + i * 1.7) + i) * 0.12 + Math.sin(t * 13.3 + i * 2) * 0.06; f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); }));
      // our four apps as glossy tiles turning slowly around the torch
      const tiles = new THREE.Group(); tiles.position.set(0, 9.2, -0.2); g.add(tiles);
      [["#7A4BD3", "Vv"], ["#22A45D", "Bz"], ["#0E9F9A", "Re"], ["#2E7BE6", "Dr"]].forEach(([c, l], i) => {
        const tex = canvasTex(128, 128, x => appIcon(x, 0, 0, 128, c, l)).tex;
        const m = new THREE.Mesh(rbox(0.9, 0.9, 0.18, 0.2), [std(c), std(c), std(c), std(c), new THREE.MeshStandardMaterial({ map: tex, roughness: .3 }), std(c)]);
        const a = i / 4 * Math.PI * 2; m.position.set(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4); m.castShadow = true; tiles.add(m);
      });
      animators.push(t => { tiles.rotation.y = t * .45; tiles.children.forEach((m, i) => { m.rotation.y = -t * .45 - i / 4 * Math.PI * 2 + Math.PI / 2; m.position.y = Math.sin(t * 1.6 + i) * .18; }); });
    },
    software(g, s) {
      const vals = [1, .94, .71, .38], cols = ["#F7F1E6", "#F5C9DB", s.wall, "#F2B33D"];
      const bars = vals.map((v, i) => { const b = new THREE.Mesh(rbox(0.8, 1, 0.8, 0.08), std(cols[i], { roughness: .5 })); b.position.set(-1.6 + i * 1.05, 5.1, 0.3); b.castShadow = true; b.userData.v = v; g.add(b); return b; });
      animators.push(t => bars.forEach((b, i) => { const k = reduce ? 1 : Math.min(1, Math.max(0.04, ((t * .32) % 1.5) * 1.3 - i * .12)); const hh = Math.max(0.05, 3.4 * b.userData.v * k); b.scale.y = hh; b.position.y = 5.1 + hh / 2; }));
      const dish = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), std("#ECEAF0", { side: THREE.DoubleSide, metalness: .3, roughness: .35 }));
      dish.rotation.x = -1.0; dish.position.set(2.2, 6.4, -1.6); dish.castShadow = true; g.add(dish);
      box(g, 0.16, 1.3, 0.16, "#8C86A0", 2.2, 5.1, -1.6, 0.04);
      animators.push(t => { dish.rotation.z = Math.sin(t * .6) * .4; });
    },
    chatbot(g, s) {
      // a friendly robot on the roof, its antenna light blinking, a typing bubble beside it
      const bot = new THREE.Group(); bot.position.set(-0.6, 5.1, 0.2); g.add(bot);
      const white = std("#F2F4F8", { roughness: .35, metalness: .1 });
      const body = new THREE.Mesh(rbox(1.6, 1.5, 1.2, 0.4), white); body.position.y = 0.95; body.castShadow = true; bot.add(body);
      const head = new THREE.Group(); head.position.y = 2.3; bot.add(head);
      const hm = new THREE.Mesh(rbox(2.0, 1.4, 1.4, 0.5), white); hm.castShadow = true; head.add(hm);
      const face = new THREE.Mesh(rbox(1.6, 0.95, 0.1, 0.3), std("#1D2433", { roughness: .2, metalness: .2 })); face.position.z = 0.68; head.add(face);
      const eyes = [-0.35, 0.35].map(x => { const ey = new THREE.Mesh(cap(0.11, 0.12), glow("#5FE3FF", 2.2)); ey.position.set(x, 0.04, 0.75); head.add(ey); return ey; });
      const ant = new THREE.Mesh(cyl(0.04, 0.04, 0.5, 8), std("#9AA3B5")); ant.position.y = 0.95; head.add(ant);
      const bulb = new THREE.Mesh(sph(0.13, 14), glow(s.wall, 2)); bulb.position.y = 1.25; head.add(bulb);
      for (const x of [-1.05, 1.05]) { const a = new THREE.Mesh(cap(0.16, 0.6), white); a.position.set(x, 1.0, 0); a.rotation.z = x > 0 ? -0.35 : 0.35; a.castShadow = true; bot.add(a); }
      const dots = new THREE.Group(); dots.position.set(1.9, 3.6, 0.3); g.add(dots);
      const pill = new THREE.Mesh(rbox(1.4, 0.6, 0.12, 0.28), std("#FFFFFF", { roughness: .4 })); pill.castShadow = true; dots.add(pill);
      const dd = [-0.36, 0, 0.36].map(x => { const d = new THREE.Mesh(sph(0.09, 10), std(s.wall)); d.position.set(x, 0, 0.08); dots.add(d); return d; });
      animators.push(t => {
        head.rotation.y = Math.sin(t * .8) * .35; head.rotation.z = Math.sin(t * 1.3) * .05;
        bulb.visible = Math.floor(t * 2.5) % 2 === 0; eyes.forEach(ey => { ey.scale.y = (t % 3.2) < .12 ? 0.15 : 1; });
        dd.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * 6 - i * .7)) * .12; });
      });
    },
    website(g) {
      const tex = screen(640, 420, (c, w, h, t) => {
        const sc = reduce ? 0 : (t * 16) % 110;
        c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#ECEFF5"; c.fillRect(0, 0, w, 46); ["#FF5F57", "#FEBC2E", "#28C840"].forEach((d, i) => { c.fillStyle = d; c.beginPath(); c.arc(26 + i * 24, 23, 8, 0, 7); c.fill(); });
        c.fillStyle = "#fff"; rr(c, 110, 11, 380, 24, 12); c.fill(); c.fillStyle = "#5A6378"; c.font = "500 17px " + FONT; c.textAlign = "left"; c.fillText("sharmasweets.in", 128, 29);
        c.save(); c.beginPath(); c.rect(0, 46, w, h - 46); c.clip(); c.translate(0, -sc);
        const gr = c.createLinearGradient(0, 46, 0, 240); gr.addColorStop(0, "#FFF1D6"); gr.addColorStop(1, "#FFE3B0"); c.fillStyle = gr; c.fillRect(0, 46, w, 194);
        c.fillStyle = "#2A1A1E"; c.font = "700 40px " + FONT; c.fillText("Sharma Sweets", 34, 118); c.font = "400 21px " + FONT; c.fillText("Fresh mithai since 1985", 36, 152);
        c.fillStyle = "#D9483A"; rr(c, 34, 176, 150, 42, 21); c.fill(); c.fillStyle = "#fff"; c.font = "600 18px " + FONT; c.fillText("Order now", 64, 203);
        c.fillStyle = "#F2B33D"; c.beginPath(); c.arc(505, 142, 72, 0, 7); c.fill(); c.fillStyle = "#E58A2E"; c.beginPath(); c.arc(530, 120, 30, 0, 7); c.fill();
        ["Kaju katli", "Laddoo", "Gift box"].forEach((n, i) => { c.fillStyle = "#F4F6FA"; rr(c, 34 + i * 194, 258, 176, 150, 14); c.fill(); c.fillStyle = ["#F2B33D", "#D9483A", "#6F4BC2"][i]; rr(c, 48 + i * 194, 272, 148, 82, 10); c.fill(); c.fillStyle = "#2A1A1E"; c.font = "600 20px " + FONT; c.fillText(n, 48 + i * 194, 384); });
        c.restore();
        const cx = 140 + Math.sin(t * .9) * 60, cy = 200 + Math.cos(t * 1.3) * 30;
        c.fillStyle = "#111"; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 20, cy + 14); c.lineTo(cx + 9, cy + 16); c.lineTo(cx + 15, cy + 28); c.lineTo(cx + 10, cy + 30); c.lineTo(cx + 4, cy + 18); c.lineTo(cx - 3, cy + 26); c.closePath(); c.fill(); c.stroke();
      }, 90);
      rooftopScreen(g, tex, 4.6, 3.0, 6.2, "#D7DCE6");
    },
    crm(g) {
      const cols = ["New", "Follow-up", "Won"];
      const tex = screen(640, 400, (c, w, h, t) => {
        c.fillStyle = "#F3F6F8"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#1E9C93"; c.fillRect(0, 0, w, 52); c.fillStyle = "#fff"; c.font = "600 24px " + FONT; c.textAlign = "left"; c.fillText("Leads pipeline", 20, 34);
        c.textAlign = "right"; c.fillText(reduce || t % 6 > 4 ? "₹2.6L won" : "₹2.4L won", w - 20, 34); c.textAlign = "left";
        const names = [["Ritu, Salon", "Arjun, Clinic"], ["Meera, School", "Kabir, Gym"], ["Sana, Bakery"]];
        cols.forEach((n, i) => {
          c.fillStyle = "#E3EAEE"; rr(c, 14 + i * 210, 66, 198, 320, 12); c.fill();
          c.fillStyle = "#43525A"; c.font = "600 20px " + FONT; c.fillText(n, 28 + i * 210, 96);
          names[i].forEach((nm, k) => { c.fillStyle = "#fff"; rr(c, 24 + i * 210, 112 + k * 74, 178, 62, 10); c.fill(); c.fillStyle = "#2A1A1E"; c.font = "500 17px " + FONT; c.fillText(nm, 36 + i * 210, 139 + k * 74); c.fillStyle = ["#2E9E62", "#3C6FD8", "#6F4BC2"][(i + k) % 3]; rr(c, 36 + i * 210, 150 + k * 74, 66, 12, 6); c.fill(); });
        });
        const p = reduce ? 1 : (t % 6) / 6, stage = Math.min(2, Math.floor(p * 3.4)), f = Math.min(1, (p * 3.4) % 1 * 1.6);
        const x = 24 + (stage + (stage < 2 ? Math.max(0, f - .6) / .4 : 0)) * 210;
        c.fillStyle = "rgba(0,0,0,.1)"; rr(c, x + 3, 285, 178, 70, 10); c.fill();
        c.fillStyle = "#FFF5D6"; c.strokeStyle = "#F2B33D"; c.lineWidth = 3; rr(c, x, 280, 178, 70, 10); c.fill(); c.stroke();
        c.fillStyle = "#2A1A1E"; c.font = "600 19px " + FONT; c.fillText("Dev, Cafe", x + 12, 308); c.font = "400 16px " + FONT; c.fillText(["Reply sent", "Demo booked", "Paid ₹18,000"][stage], x + 12, 334);
      }, 80);
      rooftopScreen(g, tex, 4.6, 2.9, 6.2, "#0D5F59");
    },
  };
  SHOPS.forEach(buildShop);

  /* ---------- street furniture: lamps, trees, bunting ---------- */
  for (let x = -31.5; x <= 32; x += 7) {
    WB.geo(cyl(0.11, 0.15, 5.4, 10), "#3F3C48", x, 2.7, 5.9);
    WB.geo(rbox(1.3, 0.12, 0.12, 0.05), "#3F3C48", x - 0.55, 5.4, 5.9);
    night(box(world, 0.55, 0.22, 0.4, "#E9E3D6", x - 1.1, 5.2, 5.9, 0.08), glow("#FFE2A8", 2.6), std("#E9E3D6"));
  }
  const treeB = batch();
  [-34.5, -24.5, -10.5, 3.5, 17.5, 31].forEach((x, i) => {
    treeB.geo(cyl(0.16, 0.24, 2.0, 10), "#6E4A30", x, 1.0, 7.6);
    [[0, 2.7, 0, 1.25], [0.75, 2.35, 0.3, 0.85], [-0.7, 2.4, -0.2, 0.9], [0.1, 3.4, 0.1, 0.85]].forEach(([dx, y, dz, r], k) =>
      treeB.geo(new THREE.IcosahedronGeometry(r, 1), ["#3C8A4B", "#4A9C57", "#357A43", "#55A862"][(i + k) % 4], x + dx, y, 7.6 + dz));
  });
  treeB.build(world, leafMat);
  WB.build(world);
  // a green verge with low hedges along the far pavement, and benches between the trees
  const grass = canvasTex(128, 128, (g, w, h) => { g.fillStyle = "#7DB46A"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? "rgba(40,90,30,.18)" : "rgba(220,255,190,.15)"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }).tex;
  grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(80, 2);
  plane(160, 2.6, new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }), 0.03, 7.6);
  const HB = batch();
  for (let x = -70; x < 70; x += 2.2) if (![-34.5, -24.5, -10.5, 3.5, 17.5, 31].some(tx => Math.abs(tx - x) < 1.4)) HB.geo(rbox(1.9, 0.55, 0.8, 0.25), (Math.round(x / 2.2) % 2) ? "#3F8248" : "#47904F", x, 0.3, 8.4);
  for (const x of [-29.5, -17.5, -3.5, 10.5, 24.5]) { HB.geo(rbox(1.6, 0.08, 0.5, 0.03), "#9A6B45", x, 0.5, 6.9); HB.geo(rbox(1.6, 0.4, 0.08, 0.03), "#9A6B45", x, 0.78, 6.68); for (const lx of [-0.65, 0.65]) HB.geo(rbox(0.08, 0.5, 0.45, 0.02), "#3F3C48", x + lx, 0.25, 6.9); }
  HB.build(world);

  /* ---------- people: rounded, softly lit, phones in hand ---------- */
  const people = [];
  const rand = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const screenGlow = ["#9DF2C0", "#A8D8FF", "#FFE3A0"].map(c => glow(c, 1.6));
  function person(i, pose) {
    const p = new THREE.Group(), r = rand(i * 977 + 13), any = a => a[Math.floor(r() * a.length)];
    const skin = any(SKIN), shirt = CLOTH[i % CLOTH.length], pants = any(PANTS), hair = any(HAIR), woman = r() < 0.45;
    const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.13, 0.86, 0); legR.position.set(0.13, 0.86, 0);
    for (const leg of [legL, legR]) {
      const B = batch(); B.geo(cap(0.11, 0.56), woman ? shirt : pants, 0, -0.4, 0); B.geo(rbox(0.22, 0.13, 0.36, 0.06), "#2B2125", 0, -0.82, 0.05); B.build(leg);
    }
    p.add(legL, legR);
    const TB = batch();
    if (woman) TB.geo(cyl(0.24, 0.36, 0.75, 16), shirt, 0, 0.82, 0);                  // kurta
    TB.geo(cap(0.25, 0.42), shirt, 0, 1.3, 0, 0, 0, 0, 1, 1, 0.78);
    TB.geo(cyl(0.08, 0.09, 0.16, 10), skin, 0, 1.73, 0);
    if (woman) TB.geo(new THREE.TorusGeometry(0.22, 0.05, 8, 18, Math.PI), any(["#E7B23A", "#D9668F", "#F2EEE6"]), 0, 1.55, 0.02, -0.4, 0, 0); // dupatta
    TB.build(p);
    const head = new THREE.Group(); head.position.set(0, 1.98, 0); p.add(head);
    const HB = batch();
    HB.geo(sph(0.23, 20), skin, 0, 0, 0, 0, 0, 0, 1, 1.06, 1);
    HB.geo(new THREE.SphereGeometry(0.245, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, 0, 0.02, -0.015, -0.25, 0, 0);
    if (woman) { HB.geo(cap(0.13, 0.34), hair, 0, -0.18, -0.16); HB.geo(sph(0.012, 6), "#C0392B", 0, 0.12, 0.225); }
    HB.geo(sph(0.028, 8), "#1B1311", -0.08, 0.02, 0.205); HB.geo(sph(0.028, 8), "#1B1311", 0.08, 0.02, 0.205);
    HB.geo(sph(0.04, 8), skin, 0, -0.04, 0.23);
    HB.build(head);
    const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.32, 1.58, 0); armR.position.set(0.32, 1.58, 0);
    for (const arm of [armL, armR]) { const B = batch(); B.geo(cap(0.075, 0.48), shirt, 0, -0.27, 0); B.geo(sph(0.075, 10), skin, 0, -0.6, 0); B.build(arm); }
    p.add(armL, armR);
    let phone = null;
    if (pose !== "wave") {
      phone = new THREE.Group(); phone.position.set(-0.02, -0.66, 0.05); phone.rotation.set(-0.5, 0, 0.3); armR.add(phone);
      const c = new THREE.Mesh(rbox(0.13, 0.25, 0.025, 0.02), std("#18181E", { roughness: .3 })); c.position.y = -0.04; phone.add(c);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.21), screenGlow[i % 3]); sc.position.set(0, -0.04, 0.014); phone.add(sc);
    }
    p.userData = { legL, legR, armL, armR, head, phone, pose, seed: i * 1.37 };
    if (pose === "phone") { armR.rotation.set(-1.05, 0, -0.42); armL.rotation.set(-0.95, 0, 0.4); head.rotation.x = 0.38; }
    if (pose === "walk") { armR.rotation.set(-1.0, 0, -0.3); head.rotation.x = 0.3; }
    p.scale.setScalar(1.05);
    p.traverse(o => { if (o.isMesh) o.castShadow = true; });
    world.add(p); people.push(p);
    return p;
  }
  let pid = 0;
  SHOPS.forEach(s => {
    const n = mobile ? 1 : 2;
    for (let k = 0; k < n; k++) { const p = person(pid++, "phone"); p.position.set(s.x - 1.4 + k * 2.9, 0, -3.3 + (k % 2) * 0.6); p.rotation.y = k ? -0.55 : 0.45; }
    const keeper = person(pid++, "wave"); keeper.position.set(s.x + 0.6, 0.3, -6.1);
  });
  for (let k = 0; k < (mobile ? 4 : 9); k++) {
    const p = person(pid++, "walk"), dirn = k % 2 ? 1 : -1;
    p.userData.walk = { dir: dirn, speed: 0.9 + (k % 3) * 0.25, lane: k % 3 === 2 ? 6.6 : -1.0 - (k % 2) * 0.45 };
    p.position.set(-36 + k * 8.3, 0, p.userData.walk.lane); p.rotation.y = dirn > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  // auto-rickshaw
  const auto = new THREE.Group(); world.add(auto);
  const AB = batch();
  AB.geo(rbox(2.5, 1.2, 1.6, 0.3), "#F2C230", -0.2, 0.95, 0); AB.geo(rbox(1.1, 1.0, 1.5, 0.3), "#2E8F4E", 1.15, 0.9, 0);
  AB.geo(rbox(2.7, 0.18, 1.75, 0.08), "#1E1E24", -0.1, 2.15, 0); AB.geo(rbox(0.1, 0.8, 1.6, 0.04), "#1E1E24", -1.25, 1.75, 0);
  for (const [wx, wz] of [[-0.95, 0.78], [-0.95, -0.78], [1.45, 0]]) AB.geo(cyl(0.36, 0.36, 0.24, 20), "#1A1A1E", wx, 0.36, wz, Math.PI / 2, 0, 0);
  AB.build(auto);
  const glass = new THREE.Mesh(rbox(0.06, 0.6, 1.3, 0.03), std("#BFE3FF", { roughness: .1, metalness: .2, transparent: true, opacity: .55 })); glass.position.set(1.72, 1.6, 0); auto.add(glass);
  const driver = person(pid++, "walk"); world.remove(driver); people.splice(people.indexOf(driver), 1);
  driver.scale.setScalar(0.8); driver.position.set(0.7, 0.55, 0); driver.rotation.y = Math.PI / 2; auto.add(driver);
  auto.position.set(-40, 0, 2.9);

  /* ---------- message bubbles over people with phones ---------- */
  const BUBBLES = {
    wa: ["Order confirmed", "#25D366", "ticks"], offer: ["20% off today", "#F2861C", "tag"], call: ["Press 1 to talk", "#6F4BC2", "phone"],
    pay: ["₹1,499 paid", "#1E9C93", "check"], heart: ["Loved the reel", "#E2412C", "heart"], book: ["Slot booked", "#3C6FD8", "check"], bot: ["Bot replied", "#3A8FD6", "dots"],
  };
  function bubbleTex(k) {
    const [label, color, icon] = BUBBLES[k];
    return canvasTex(512, 160, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.shadowColor = "rgba(20,16,32,.25)"; g.shadowBlur = 18; g.shadowOffsetY = 6;
      g.fillStyle = "#FFFFFF"; rr(g, 16, 14, w - 32, 104, 52); g.fill();
      g.beginPath(); g.moveTo(80, 112); g.lineTo(70, 148); g.lineTo(112, 116); g.fill();
      g.shadowColor = "transparent";
      g.fillStyle = color; g.beginPath(); g.arc(70, 66, 34, 0, 7); g.fill();
      g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineWidth = 6; g.lineCap = g.lineJoin = "round"; g.beginPath();
      if (icon === "ticks") { g.moveTo(50, 66); g.lineTo(60, 76); g.lineTo(78, 56); g.moveTo(68, 76); g.lineTo(88, 56); g.stroke(); }
      if (icon === "check") { g.moveTo(55, 66); g.lineTo(66, 77); g.lineTo(86, 56); g.stroke(); }
      if (icon === "tag") { g.font = "700 34px " + FONT; g.textAlign = "center"; g.fillText("%", 70, 78); }
      if (icon === "phone") { g.font = "700 32px " + FONT; g.textAlign = "center"; g.fillText("1", 70, 78); }
      if (icon === "heart") { g.beginPath(); g.moveTo(70, 84); g.bezierCurveTo(44, 66, 52, 46, 70, 58); g.bezierCurveTo(88, 46, 96, 66, 70, 84); g.fill(); }
      if (icon === "dots") { [-14, 0, 14].forEach(d => { g.beginPath(); g.arc(70 + d, 66, 5, 0, 7); g.fill(); }); }
      g.fillStyle = "#1F1A28"; g.textAlign = "left"; g.font = "600 40px " + FONT; g.fillText(label, 120, 80);
    }).tex;
  }
  const bubbleTexs = {}; Object.keys(BUBBLES).forEach(k => { bubbleTexs[k] = bubbleTex(k); });
  fontsReady.then(() => Object.keys(BUBBLES).forEach(k => { const t = bubbleTex(k); bubbleTexs[k].image = t.image; bubbleTexs[k].needsUpdate = true; }));
  const pool = Array.from({ length: mobile ? 5 : 9 }, () => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTexs.wa, transparent: true, depthTest: false, toneMapped: false }));
    sp.visible = false; sp.renderOrder = 10; world.add(sp); sp.userData = { life: 0 }; return sp;
  });
  const holders = people.filter(p => p.userData.phone);
  const SHOP_BUBBLE = { whatsapp: "wa", voice: "call", video: "heart", ads: "offer", apps: "offer", software: "wa", chatbot: "bot", website: "book", crm: "pay" };
  let nextBubble = 0;
  function spawnBubble() {
    const sp = pool.find(s => !s.visible); if (!sp) return;
    const p = holders[Math.floor(Math.random() * holders.length)];
    if (pool.some(s => s.visible && s.userData.follow === p)) return;
    const shop = SHOPS.reduce((a, s) => Math.abs(s.x - p.position.x) < Math.abs(a.x - p.position.x) ? s : a);
    const kind = p.userData.walk ? ["wa", "pay", "heart"][Math.floor(Math.random() * 3)] : SHOP_BUBBLE[shop.kind];
    sp.material.map = bubbleTexs[kind]; sp.material.opacity = 1; sp.visible = true;
    sp.userData = { life: 0, follow: p };
  }

  /* ---------- camera ---------- */
  const cam = { tx: 0, ty: 2.6, tz: -4, h: 24, ttx: 0, tty: 2.6, ttz: -4, th: 24, px: 0, py: 0 };
  let W = 1, H = 1, view = "overview", leftPad = 0;
  const FOV = THREE.MathUtils.degToRad(26);
  function setTarget(kind, instant) {
    view = kind || "overview";
    const aspect = W / H, s = SHOPS.find(x => x.kind === kind);
    const overviewH = Math.max(mobile ? 24 : 22, 66 / aspect * (1 - leftPad * 0.7));
    const focusH = Math.max(mobile ? 15.5 : 14.5, 21 / aspect);
    cam.th = s ? focusH : overviewH;
    const visW = cam.th * aspect;
    cam.ttx = (s ? s.x : 0) - visW * leftPad * 0.5;
    cam.tty = s ? (leftPad ? 5.0 : 5.2) : 4.6; cam.ttz = s ? -5.2 : -4.0;
    if (instant) { cam.tx = cam.ttx; cam.ty = cam.tty; cam.tz = cam.ttz; cam.h = cam.th; }
  }
  const up = new THREE.Vector3(0, 1, 0);
  function placeCamera() {
    const d = DIR.clone().applyAxisAngle(up, cam.px * 0.1); d.y += cam.py * 0.04; d.normalize();
    const dist = (cam.h / 2) / Math.tan(FOV / 2);
    camera.position.set(cam.tx + d.x * dist, cam.ty + d.y * dist, cam.tz + d.z * dist);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    camera.aspect = W / H; camera.near = dist * 0.3; camera.far = dist * 3.2; camera.updateProjectionMatrix();
    scene.fog.near = dist + 6; scene.fog.far = dist + 58;
    // the sun's shadow box follows the camera so shadows stay sharp where we look
    sunTarget.position.set(cam.tx, 0, -3); sun.position.set(cam.tx - 26, 34, 22);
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
    renderer.toneMappingExposure = dark ? 1.05 : 1.0;
    scene.environmentIntensity = dark ? 0.12 : 0.55;
    hemi.intensity = dark ? 0.35 : 0.6; hemi.color.set(dark ? 0x7D7BC4 : 0xDCEBFF); hemi.groundColor.set(dark ? 0x2A2340 : 0xE9D7C2);
    sun.intensity = dark ? 0.55 : 2.6; sun.color.set(dark ? 0x9DB2FF : 0xFFE3C4);
    windows.visible = dark; scene.fog.color.set(dark ? 0x231F3E : 0xE8E2EA);
    nightOnly.forEach(m => { m.material = dark ? m.userData.on : m.userData.off; });
    Object.values(shops).forEach(s => { const mt = s.signMat; mt.emissiveMap = dark ? mt.map : null; mt.emissiveIntensity = dark ? 0.9 : 0; mt.needsUpdate = true; });
    scene.traverse(o => { if (o.isPointLight && o.userData.night) o.intensity = dark ? o.userData.night : 0; });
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
    if (ev.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    cam.px = ((ev.clientX - r.left) / r.width - 0.5) * 2; cam.py = ((ev.clientY - r.top) / r.height - 0.5) * 2;
    hoverKind = shopAt(ev); canvas.style.cursor = hoverKind ? "pointer" : "";
    if (!running) { placeCamera(); render(); }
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
  // nothing is drawn until the graphics programs are compiled (in the background where the browser can), so the page never freezes for it
  let warm = false;
  function render() { if (warm) renderer.render(scene, camera); }
  function tick(dt) {
    t += dt;
    const k = 1 - Math.pow(0.003, dt);
    cam.tx += (cam.ttx - cam.tx) * k; cam.ty += (cam.tty - cam.ty) * k; cam.tz += (cam.ttz - cam.tz) * k; cam.h += (cam.th - cam.h) * k;
    placeCamera();
    animators.forEach(f => f(t, dt));
    Object.entries(shops).forEach(([kind, s]) => { const u = (kind === hoverKind ? 0.18 : 0); s.group.position.y += (u - s.group.position.y) * k; });
    people.forEach(p => {
      const u = p.userData, sd = u.seed;
      if (u.walk) {
        p.position.x += u.walk.dir * u.walk.speed * dt;
        if (p.position.x > 40) p.position.x = -40; if (p.position.x < -40) p.position.x = 40;
        const sw = Math.sin(t * 6.5 * u.walk.speed + sd);
        u.legL.rotation.x = sw * 0.55; u.legR.rotation.x = -sw * 0.55; u.armL.rotation.x = -sw * 0.45;
        p.position.y = Math.abs(Math.cos(t * 6.5 * u.walk.speed + sd)) * 0.05;
      } else if (u.pose === "phone") {
        u.head.rotation.y = Math.sin(t * 0.7 + sd) * 0.12; u.armR.rotation.x = -1.05 + Math.sin(t * 2.6 + sd) * 0.04;
        p.rotation.z = Math.sin(t * 0.9 + sd) * 0.015;
      } else {
        u.armR.rotation.z = 2.5 + Math.sin(t * 5 + sd) * 0.3; u.armR.rotation.x = 0; u.head.rotation.z = Math.sin(t * 1.4 + sd) * 0.08;
      }
    });
    auto.position.x += dt * 4; if (auto.position.x > 42) auto.position.x = -42;
    auto.position.y = Math.abs(Math.sin(t * 9)) * 0.03;
    if (t > nextBubble) { spawnBubble(); nextBubble = t + (mobile ? 1.1 : 0.7); }
    pool.forEach(sp => {
      if (!sp.visible) return;
      const u = sp.userData; u.life += dt;
      const f = u.follow, a = Math.min(1, u.life * 5);
      sp.position.set(f.position.x, f.position.y + 2.95 + u.life * 0.25, f.position.z + 0.2);
      const s = 0.85 * (u.life < .2 ? a * (1.12 - .12 * a) : 1);
      sp.scale.set(s * 3.2, s, 1);
      sp.material.opacity = u.life > 2.2 ? Math.max(0, 1 - (u.life - 2.2) * 3) : 1;
      if (u.life > 2.6) sp.visible = false;
    });
    render();
  }
  let lastFrame = 0;
  function step(now) {
    raf = requestAnimationFrame(step);
    if (mobile && now - lastFrame < 30) return; // about 30 frames a second on phones: smooth enough, and half the battery
    lastFrame = now; tick(Math.min(clock.getDelta(), 0.05));
  }
  function resume() { if (running || reduce) return; running = true; clock.getDelta(); raf = requestAnimationFrame(step); }
  function pause() { running = false; cancelAnimationFrame(raf); }

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  resize();
  const ready = renderer.compileAsync(scene, camera).catch(() => {}).then(() => { warm = true; placeCamera(); render(); });
  if (reduce) { animators.forEach(f => f(1.6, 0)); render(); fontsReady.then(() => setTimeout(render, 80)); }

  return {
    ready,
    focus(kind, instant) { setTarget(kind, instant || reduce); if (reduce || !running) { placeCamera(); render(); } },
    look(x, y, z, h) { Object.assign(cam, { ttx: x, tty: y, ttz: z, th: h, tx: x, ty: y, tz: z, h }); placeCamera(); if (!running) render(); },   // used to render still pictures
    setLeftPad(p) { leftPad = p; setTarget(view, true); placeCamera(); if (!running) render(); },
    setDark(d) { dark = !!d; applyMode(); if (!running) render(); },
    advance(sec, n) { for (let i = 0; i < (n || 1); i++) tick(sec); },   // test hook: step the clock without animation frames
    pause, resume,
    info() { return Object.assign({}, renderer.info.render); },
    kinds: SHOPS.map(s => s.kind),
    dispose() { pause(); ro.disconnect(); textures.forEach(x => x.dispose()); pmrem.dispose(); renderer.dispose(); },
  };
}
