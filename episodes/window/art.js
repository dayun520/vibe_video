import * as T from "three";
import { spring, interpolate } from "remotion";
const W = 720,
  H = 1280,
  S = window.S,
  out = document.querySelector("#film");
out.width = W * S;
out.height = H * S;
const c = out.getContext("2d", { alpha: false }),
  pi = Math.PI,
  tau = pi * 2,
  si = Math.sin,
  co = Math.cos,
  pow = Math.pow,
  abs = Math.abs,
  min = Math.min,
  max = Math.max,
  ink = "#21213d",
  yellow = "#ffdc50",
  aqua = "#27dbdf",
  cream = "#fff5dc",
  red = "#fb5540",
  blue = "#245b96";
let t, f;
const clamp = (n) => max(0, min(n, 1)),
  p = (a, b, x = t) => clamp((x - a) / (b - a)),
  ease = (a, b, x = t) => 0.5 - 0.5 * co(p(a, b, x) * pi),
  ramp = (a, b, x = t) => 1 - (1 - p(a, b, x)) ** 3,
  mix = (a, b, v) => a + (b - a) * v;
const pop = (at, damp = 13) =>
  spring({ frame: f - at * 30, fps: 30, config: { mass: 0.68, damping: damp, stiffness: 260 } });
function group(x, y, a = 0, s = 1, sy = s) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, sy);
}
const end = () => c.restore();
function paint(col, line, width = 3) {
  if (col) {
    c.fillStyle = col;
    c.fill();
  }
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = width;
    c.stroke();
  }
}
function path(d, col, line, width = 3) {
  const b = new Path2D(d);
  if (col) {
    c.fillStyle = col;
    c.fill(b);
  }
  if (line) {
    c.lineWidth = width;
    c.strokeStyle = line;
    c.stroke(b);
  }
}
function oval(x, y, w, h, col, line, lw, a = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  paint(col, line, lw);
}
function box(x, y, w, h, r, col, line, lw) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(col, line, lw);
}
function lines(arr, col, lw = 3, close = false, fill) {
  c.beginPath();
  arr.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
  if (close) c.closePath();
  paint(fill, col, lw);
}
function grad(x1, y1, x2, y2, ...cols) {
  let g = c.createLinearGradient(x1, y1, x2, y2);
  cols.forEach((s, i) => g.addColorStop(i / (cols.length - 1), s));
  return g;
}
function glow(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  oval(x, y, r, r, g);
}
function star(x, y, s, rot = 0, color = "#fffeda") {
  group(x, y, rot, s);
  path("M 0 -1 Q .07 -.1 .72 0 Q .08 .06 0 1 Q -.08 .05 -.72 0 Q -.07 -.1 0 -1", color);
  end();
}
function glint(x, y, t0, s = 40) {
  let q = p(t0, t0 + 0.65);
  if (q > 0 && q < 1) {
    star(x, y, s * si(pi * q), q * 1.5);
    star(x + s * 0.73, y - 0.66 * s, s * 0.33 * si(pi * q), -0.5);
  }
}
function seed(n) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
}
const rnd = seed(2027);
function text(str, x, y, sz, color = "#fffff5", stroke = ink, sw = sz * 0.145, angle = 0, limit = 650) {
  group(x, y, angle);
  c.font = "1000 " + sz + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  c.textAlign = "center";
  c.textBaseline = "middle";
  const fit = min(1, limit / c.measureText(str).width);
  c.scale(fit, 1);
  const yy = sz * 0.035;
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = sw * 1.72;
    c.strokeText(str, 0, yy + sw * 0.52);
    c.lineWidth = sw * 1.59;
    c.strokeText(str, 0, yy);
  }
  c.strokeStyle = color;
  c.lineWidth = sz * 0.025;
  c.strokeText(str, 0, yy);
  c.fillStyle = color;
  c.fillText(str, 0, yy);
  end();
}
function sub(start, pieces, sz = 63) {
  const j = pop(start, 16);
  if (j <= 0) return;
  group(360, 1055 + 32 * (1 - j), -0.012, 0.91 + 0.09 * j);
  c.font = "1000 " + sz + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  let span = pieces.map(([s]) => c.measureText(s).width),
    ww = span.reduce((a, b) => a + b, 0);
  let sc = min(1, 622 / ww);
  c.scale(sc, sc);
  let x = -ww / 2;
  for (let i = 0; i < pieces.length; i++) {
    let [s, at] = pieces[i];
    const hot = at !== undefined && t >= at;
    let jump = hot ? si(pi * p(at, at + 0.24)) : 0;
    group(x + span[i] / 2, -8 * jump, 0, 1 + 0.09 * jump);
    text(s, 0, 0, sz, hot ? yellow : "#fffef9", ink, 9);
    end();
    x += span[i];
  }
  end();
}
const cloudBanks = Array.from({ length: 7 }, (_, i) =>
  Array.from({ length: 20 }, (_, j) => {
    const u = (j / 19 - 0.5) * 2;
    return [
      u * 201,
      -26 - rnd() * 30 - 72 * (1 - u * u) * (0.5 + rnd() * 0.5),
      24 + (0.42 + rnd()) * (1 - u * u) * 48,
    ];
  }),
);
function cloud(x, y, size, idx, warm = 0, opacity = 1) {
  if (x + size * 240 < 0 || x - size * 240 > 720) return;
  group(x, y, 0, size);
  c.globalAlpha *= opacity;
  const arr = cloudBanks[idx % 7],
    sunlit = warm ? "#fff1cc" : "#fffffa",
    lit = warm ? "#ffcfac" : "#ecf9ff",
    shade = warm ? "#df8e96" : "#a7d6f4";
  for (const [a, b, r] of arr) oval(a, b, r + 1, r + 4, sunlit);
  for (const [a, b, r] of arr) oval(a - 4, b + 10, r, r, lit);
  for (const [a, b, r] of arr) oval(a, b * 0.54, r * 1.24, r * 0.95, shade);
  oval(0, 8, 210, 42, shade);
  oval(0, -51, 185, 50, lit);
  for (let j = 0; j < 6; j++) {
    let [a, b, r] = arr[2 + j * 3];
    oval(a, b * 0.28, r + 12, r * 0.6, shade);
  }
  oval(55, 1, 220, 9, shade);
  oval(-134, 22, 190, 4, shade);
  end();
}
function sky(time, warm = 0, drift = 1) {
  box(
    -60,
    -60,
    840,
    1450,
    0,
    warm
      ? grad(0, -50, 0, 1320, "#34538f", "#a482b2", "#ffae83", "#ffdd99", "#f9aca0")
      : grad(0, -100, 0, 1290, "#1464be", "#2aa6eb", "#83dcfc", "#ffedd0", "#82c5f3"),
  );
  let sx = 565 - 12 * si(time),
    sy = warm ? 430 : 310;
  glow(sx, sy, 390, warm ? "#ffcc6fb0" : "#fffcdc99");
  group(sx, sy, time * 0.029);
  for (let a of [0.35, 0.49, 1.65, 2.4, 2.58, 3.6, 4.9]) {
    group(0, 0, a);
    path("M0 0 L1200 -27 L1200 52 Z", "#fffbe417");
    end();
  }
  end();
  oval(sx, sy, warm ? 109 : 81, warm ? 109 : 81, warm ? "#fff2be" : "#fffbd9");
  for (let i = 0; i < 26; i++) {
    let x = ((((i * 271 - time * (14 + 18 * (i % 3)) * drift) % 1300) + 1300) % 1300) - 260,
      y = ((i * 99) % 960) + 97;
    group(x, y, -0.11);
    oval(0, 0, 23 + (i % 6) * 12, 1 + (i % 3) * 0.7, "#fffdf057");
    end();
  }
  for (let i = 0; i < 11; i++) {
    let x = ((((i * 349 - time * 48 * drift) % 1900) + 1900) % 1900) - 570,
      y = 470 + ((i * 83) % 515);
    cloud(x, y, 0.36 + (i % 3) * 0.25, i, warm, 0.68);
  }
  for (let layer = 0; layer < 3; layer++) {
    let xoff = time * (10 + layer * 12) * drift;
    for (let i = -2; i <= 6; i++) {
      let x = i * 229 - (((xoff % 229) + 229) % 229),
        y = 876 + layer * 110 + si((i + Math.floor(xoff / 229)) * 41 + layer) * 83;
      let cc = warm ? ["#dd8394", "#ab789d", "#795793"][layer] : ["#74b5dc", "#5e9fcf", "#376fa9"][layer];
      group(x, y, 0, 0.8 + layer * 0.1);
      path("M-380 415 L-79 87 L-46 75 L0 0 L44 40 L67 43 L237 245 L520 482 Z", cc);
      path(
        "M-88 106 L-46 75 L0 0 L44 40 L67 43 L104 88 L56 68 L54 98 L13 36 L-3 82 L-18 59 Z",
        warm ? "#ffc7b1" : "#e8faff",
      );
      end();
    }
  }
  for (let i = 0; i < 6; i++)
    cloud(
      ((((i * 378 - time * 112 * drift) % 2200) + 2200) % 2200) - 700,
      1240 + 47 * si(i * 45),
      1.45 + (i % 3) * 0.56,
      i,
      warm,
    );
}
function whoosh(start) {
  let x = p(start, start + 0.38);
  if (x === 0 || x === 1) return;
  group(360 + 2010 * (0.5 - x), 640, -0.35);
  for (let i = 0; i < 4; i++)
    box(-329 - i * 93, -1130, 650 + i * 153, 2220, 92, ["#fffcea", "#bdedff", "#e4faff", "#ffffff"][3 - i]);
  end();
}

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(1000 * S, 880 * S, false);
renderer.setClearColor(0, 0);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(33, 1000 / 880, 0.1, 150);
const jet = new T.Group();
scene.add(jet);
scene.add(new T.HemisphereLight(0xfffffc, 0xa6bcff, 1.91));
for (const [x, y, z, col, val] of [
  [6, 7, 4, 0xfff1d7, 2.15],
  [-5, 3, -4, 0xffefe2, 3.1],
]) {
  let light = new T.DirectionalLight(col, val);
  light.position.set(x, y, z);
  scene.add(light);
}
const white = 0xfff9e9,
  navy = 0x192342,
  azure = 0x0787a8,
  coral = 0xf44123,
  gold = 0xffb825;
function solid(geo, color, x = 0, y = 0, z = 0, outline = 0.024, mat) {
  let obj = new T.Mesh(geo, mat || new T.MeshStandardMaterial({ color, roughness: 0.61, metalness: 0.03 }));
  obj.position.set(x, y, z);
  if (outline) {
    let shell = geo.clone();
    const pos = shell.attributes.position,
      n = shell.attributes.normal;
    for (let j = 0; j < pos.count; j++)
      pos.setXYZ(
        j,
        pos.getX(j) + n.getX(j) * outline,
        pos.getY(j) + n.getY(j) * outline,
        pos.getZ(j) + n.getZ(j) * outline,
      );
    obj.add(new T.Mesh(shell, new T.MeshBasicMaterial({ color: navy, side: T.BackSide })));
  }
  jet.add(obj);
  return obj;
}
function ball(x, y, z, sx, sy, sz, col, l = 0.026) {
  const geo = new T.SphereGeometry(1, 48, 32);
  geo.scale(sx, sy, sz);
  return solid(geo, col, x, y, z, l);
}
function bodyMesh(arr, col, x = 0, y = 0, z = 0, ol = 0.034, mat) {
  const geo = new T.LatheGeometry(
    arr.map(([a, b]) => new T.Vector2(b, a)),
    88,
  );
  geo.rotateZ(-pi / 2);
  return solid(geo, col, x, y, z, ol, mat);
}
function rudder(points, z, dep, col) {
  const shape = new T.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    steps: 1,
    depth: dep,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelThickness: 0.028,
    bevelSize: 0.026,
  });
  geo.translate(0, 0, -dep / 2);
  return solid(geo, col, 0, 0, z, 0.008);
}
const bodyprofile = [
  [-4.96, 0.01],
  [-4.9, 0.14],
  [-4.65, 0.23],
  [-4.2, 0.34],
  [-3.8, 0.46],
  [-3.3, 0.65],
  [-2.75, 0.82],
  [-2.28, 0.945],
  [-1.78, 0.99],
  [-1, 1.01],
  [0.55, 1.01],
  [1.65, 0.99],
  [2.08, 0.957],
  [2.4, 0.88],
  [2.62, 0.77],
  [2.8, 0.62],
  [2.94, 0.46],
  [3.02, 0.28],
  [3.055, 0.14],
  [3.065, 0.001],
];
const body = bodyMesh(bodyprofile, white);
const att = body.geometry.attributes.position,
  col = [];
for (let i = 0; i < att.count; i++) {
  let y = att.getY(i),
    x = att.getX(i);
  if (x < -1.78) {
    y += (-x - 1.78) * 0.18;
    att.setY(i, y);
  }
  if (x > 2.08) att.setY(i, y - 0.16 * (x - 2.08) ** 1.6);
}
body.geometry.computeVertexNormals();
body.children[0].geometry.dispose();
const shell = body.geometry.clone(),
  va = shell.attributes.position,
  nn = shell.attributes.normal;
for (let i = 0; i < va.count; i++)
  va.setXYZ(
    i,
    va.getX(i) + nn.getX(i) * 0.033,
    va.getY(i) + nn.getY(i) * 0.033,
    va.getZ(i) + nn.getZ(i) * 0.033,
  );
body.children[0].geometry = shell;
body.material.onBeforeCompile = (sh) => {
  sh.vertexShader =
    "varying vec3 pt;\n" +
    sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npt=position;");
  sh.fragmentShader =
    "varying vec3 pt;\n" +
    sh.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 float h = pt.y - 0.025*pow(max(0.,-pt.x-0.4),2.) + .12;
 if(h<.026)diffuseColor.rgb=vec3(.008,.032,.098);
 if(h<.00)diffuseColor.rgb=vec3(.012,.367,.47);
 if(h<-.25)diffuseColor.rgb=vec3(.012,.16,.38);
 if(h<-.30)diffuseColor.rgb=vec3(.012,.055,.17);
 if(h>0.113&&h<.189)diffuseColor.rgb=vec3(.97,.115,.036);
 `,
    );
};
rudder(
  [
    [-4.65, 0.6],
    [-5.06, 2.24],
    [-4.57, 2.25],
    [-4.35, 2.18],
    [-2.54, 0.68],
  ],
  0,
  0.14,
  coral,
);
for (let d of [-1, 1]) {
  rudder(
    [
      [-4.76, 1.04],
      [-4.83, 1.34],
      [-3.55, 1.47],
      [-3.23, 1.21],
    ],
    d * 0.104,
    0.01,
    gold,
  );
  const wing = (pts, y, thick, color) => {
    let geo = new T.ExtrudeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -d * z))), {
      depth: thick,
      bevelEnabled: true,
      bevelSize: 0.043,
      bevelThickness: 0.036,
      bevelSegments: 4,
    });
    geo.rotateX(-pi / 2);
    let attr = geo.attributes.position;
    for (let i = 0; i < attr.count; i++) attr.setY(i, attr.getY(i) + abs(attr.getZ(i)) * 0.091);
    geo.computeVertexNormals();
    const res = solid(geo, color, 0, y, 0, 0.011);
    let seg = new T.LineSegments(new T.EdgesGeometry(geo, 32), new T.LineBasicMaterial({ color: navy }));
    res.add(seg);
  };
  wing(
    [
      [0.68, 0.5],
      [-1.41, 4.75],
      [-2.15, 4.75],
      [-1.82, 2.56],
      [-1.65, 0.5],
    ],
    -0.59,
    0.1,
    white,
  );
  wing(
    [
      [-1.41, 4.72],
      [-1.59, 5.13],
      [-2.2, 5.13],
      [-2.15, 4.72],
    ],
    -0.59,
    0.105,
    coral,
  );
  wing(
    [
      [-3.23, 0.1],
      [-4.36, 1.84],
      [-4.97, 1.84],
      [-4.46, 0.1],
    ],
    0.45,
    0.06,
    white,
  );
  rudder(
    [
      [-2.18, -0.055],
      [-2.35, 0.44],
      [-2.12, 0.42],
      [-1.6, -0.05],
    ],
    d * 5.1,
    0.048,
    coral,
  );
  const ez = d * 2.13,
    ey = -0.86;
  ball(0.0, -0.55, ez, 0.56, 0.36, 0.096, 0x6c9ebf);
  bodyMesh(
    [
      [-0.83, 0.03],
      [-0.73, 0.26],
      [-0.39, 0.44],
      [0.06, 0.49],
      [0.42, 0.46],
      [0.53, 0.404],
      [0.48, 0.045],
    ],
    coral,
    0,
    ey,
    ez,
    0.031,
  );
  bodyMesh(
    [
      [0.37, 0.47],
      [0.46, 0.47],
      [0.53, 0.45],
      [0.57, 0.398],
      [0.55, 0.35],
      [0.48, 0.34],
    ],
    0xfff2c5,
    0,
    ey,
    ez,
    0.01,
  );
  ball(0.534, ey, ez, 0.04, 0.36, 0.36, navy, 0.004);
  for (let j = 0; j < 10; j++) {
    let a = (j * tau) / 10;
    ball(0.57, ey + 0.225 * si(a), ez + 0.225 * co(a), 0.01, 0.112, 0.018, 0x527795, 0).rotation.x =
      pi / 2 - a - 0.25;
  }
  ball(0.598, ey, ez, 0.138, 0.11, 0.11, 0xb4d8e4, 0.01);
  for (let j = 0; j < 8; j++) {
    const x = 1.42 - 0.447 * j,
      y = 0.325,
      zz = Math.sqrt((1.01 - max(0, x - 0.48) * 0.02) ** 2 - y * y);
    let o = ball(x, y, d * zz, 0.138, 0.193, 0.038, navy, 0.012);
    o.rotation.x = -d * 0.33;
    ball(x, y + 0.015, d * (zz + 0.007), 0.109, 0.15, 0.044, 0x094563, 0).rotation.x = -d * 0.33;
    ball(x + 0.031, y + 0.088, d * (zz + 0.021), 0.054, 0.035, 0.022, 0xc4fcff, 0);
  }
}
function cockpit(a1, a2) {
  const vv = [],
    idx = [];
  for (let i = 0; i <= 16; i++) {
    let a = mix(a1, a2, i / 16);
    for (let j = 0; j <= 5; j++) {
      let y = mix(0.185 + 0.06 * abs(a), 0.512 - 0.02 * abs(a), j / 5),
        r = Math.sqrt(1 - ((y + 0.12) / 1.07) ** 2);
      vv.push(1.84 + 1.242 * r * co(a), y, 1.029 * r * si(a));
      let u = i * 6 + j;
      if (i > 0 && j > 0) idx.push(u - 7, u - 1, u, u - 7, u, u - 6);
    }
  }
  let geo = new T.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute("position", new T.Float32BufferAttribute(vv, 3));
  geo.computeVertexNormals();
  solid(geo, navy, 0, 0, 0, 0, new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0x142846 }));
}
for (let d of [-1, 1]) {
  cockpit(0.028 * d, 0.63 * d);
  cockpit(0.69 * d, 1.3 * d);
}
ball(-0.82, 1.05, 0, 0.105, 0.089, 0.105, coral, 0);
ball(2.88, -0.365, 0.39, 0.087, 0.057, 0.072, 0xffcf65, 0);
function plane(x, y, scale, theta, ang, bank, sun) {
  cam.position.set(15 * si(theta), ang, 15 * co(theta));
  cam.lookAt(-0.58, 0, 0);
  jet.rotation.z = 0.06;
  jet.rotation.x = bank;
  jet.rotation.y = 0;
  renderer.render(scene, cam);
  group(x, y, 0, scale);
  c.drawImage(renderer.domElement, -500, -440, 1000, 880);
  end();
}

function intro() {
  sky(t * 2.6, 0, 1.56);
  const u = p(0, 1.7),
    rush = ease(1.19, 1.62);
  const x = 325 + 70 * u + 980 * rush,
    y = 665 - 65 * u + si(u * 5) * 24 - 65 * rush;
  group(x, y, -0.09 - 0.16 * u);
  for (let d of [-1, 1]) {
    group(-260, 55 * d);
    path("M0 0L-740 -48L-760 25Z", "#ffffec99");
    end();
  }
  end();
  plane(x, y, 0.81 + 0.27 * u + 0.58 * rush, 1.02 - 0.6 * u, 2.8 + 3 * si(u * 3.5), 0.15 - 0.42 * u);
  cloud(-128 - 250 * u, 503, 0.96, 2, 0, 0.91);
  cloud(910 - 465 * u, 1112, 1.24, 6);
  group(360, 242 - 28 * u, -0.08, 0.91 + 0.09 * pop(0.04));
  text("飞机的舷窗", 0, 0, 103, "#fffbea", ink, 13);
  star(-288, -67, 34, 0.1, yellow);
  star(284, 59, 35, -0.13, yellow);
  end();
  const j = pop(0.15);
  if (j > 0) {
    group(360, 984 + 50 * (1 - j), 0.022, j);
    text("为什么是圆角？", 0, 0, 84, yellow, ink, 11);
    end();
  }
}
window.draw = (i) => {
  f = i;
  t = i / 30;
  c.setTransform(S, 0, 0, S, 0, 0);
  c.lineCap = "round";
  c.lineJoin = "round";
  if (t < 1.4) intro();
  else if (t < 2.8) windowSeat(false);
  else if (t < 6.64) section();
  else if (t < 13.2) stressField();
  else windowSeat(true);
  const flash = (x) => max(0, 1 - abs(t - x) * 9);
  const ff = max(
    0.53 * flash(1.4),
    0.4 * flash(2.8),
    0.66 * flash(6.64),
    0.4 * flash(10.77),
    0.6 * flash(13.2),
  );
  if (ff > 0) {
    c.globalAlpha = ff;
    box(0, 0, 720, 1280, 0, "#fffff0");
    c.globalAlpha = 1;
  }
  if (window.interactive) return;
  return out.toDataURL("image/jpeg", 0.977).split(",")[1];
};

function hand(x, y, a = 0) {
  group(x, y, a);
  path(
    "M-11 11 Q-23 1 -16 -6 Q-12 -10 -8 -4 Q-9 -23 -3 -22 Q3 -22 3 -9 Q13 -17 16 -7 Q22 3 10 12 Q0 17 -11 11",
    cream,
    ink,
    4,
  );
  end();
}
function hero(x, y, size, feel = "huh", lean = 0) {
  const b = si(t * 5),
    blink = [1.77, 3.39, 5.63, 7.3, 9.93, 11.07, 13.62, 14.7].reduce(
      (a, v) => max(a, clamp(1 - abs(t - v) * 17)),
      0,
    );
  const joy = feel === "smile",
    shock = feel === "oh",
    point = feel === "point",
    seat = feel === "seat";
  group(x, y + 3 * b, lean, size);
  // A little orange flight suit, boots and flying scarf
  for (let d of [-1, 1]) {
    if (seat) {
      group(25 * d, 181, d * 0.16 + 0.18 * co(6 * t + d));
      path("M0 0 Q0 27 3 61", null, ink, 11);
      box(-13, 47, 34, 24, 10, ink, ink, 4);
      box(-10, 54, 28, 12, 6, "#51517a");
      end();
    } else {
      path("M" + d * 22 + " 182 L" + d * 29 + " 261", null, ink, 10);
      oval(d * 31, 258, 20, 13, ink);
    }
  }
  group(-18, 80, 0.12 + 0.1 * b);
  path(
    "M 0 12 Q-54 31 -96 7 Q-135 -10 -159 -1 L-146 21 L-171 40 Q-124 24 -97 44 Q-58 70 0 41 Z",
    "#ffac20",
    ink,
    5,
  );
  path("M-109 12 Q-75 31 -47 28", null, "#ffdb51", 8);
  end();
  path(
    "M-34 68 Q-78 138 -55 180 Q-36 207 25 199 Q84 192 32 72 Z",
    grad(-55, 100, 51, 154, "#ff9c38", "#ff642e", "#db3828"),
    ink,
    7,
  );
  path("M-54 164 Q0 177 54 161 L54 180 Q0 202 -54 185 Z", ink);
  box(-12, 169, 25, 18, 3, yellow, ink, 4);
  path("M0 109L0 166", null, ink, 4);
  box(12, 127, 26, 18, 3, cream, ink, 3);
  lines(
    [
      [18, 134],
      [32, 134],
    ],
    "#e44527",
    3,
  );
  for (let d of [-1, 1]) {
    group(d * 43, 113, 0, d, 1);
    if ((joy && d === 1) || shock || (point && d === 1)) {
      const angle = joy ? 0.43 * si(17 * t) : point ? -0.15 + 0.09 * b : 0.03 * si(t * 16);
      group(0, 0, angle);
      if (point) {
        path("M0 0 Q97 -16 107 -117", null, ink, 9);
        hand(108, -122, 0.4);
      } else {
        path("M0 0 Q64 8 78 -66", null, ink, 9);
        hand(78, -70, 0.27);
      }
      end();
    } else if (seat) {
      path("M0 0 Q39 36 10 57", null, ink, 8);
      hand(9, 54, 2.68);
    } else if (!joy && d === 1) {
      path("M0 0 Q42 1 39 -17 L13 -44", null, ink, 9);
      hand(10, -46, -0.23);
    } else {
      path("M0 0 Q25 17 28 60", null, ink, 8);
      hand(28, 60, pi + 0.11);
    }
    end();
  }
  path("M-60 80 Q-5 98 51 75 L52 101 Q8 128 -60 105 Z", yellow, ink, 6);
  group(0, -2 + 1.6 * b, (joy ? -0.07 : seat ? 0.03 : point ? 0.03 : -0.095) + 0.042 * si(t * 4));
  // flight helmet
  path(
    "M-106 11 Q-117 -105 -5 -112 Q107 -118 106 5 Q107 73 39 89 L-66 80 Q-106 74 -106 11",
    grad(-64, -102, 63, 87, "#f99349", "#cb4825", "#702735"),
    ink,
    6,
  );
  path("M-19 -110 Q-2 -115 16 -110 L25 -42 L-15 -42 Z", yellow, ink, 4);
  path("M-98 5 Q-84 -57 7 -62 Q99 -68 102 17 Q105 91 6 96 Q-102 100 -98 5", "#ecb47c", ink, 8);
  path("M-94 8 Q-86 -54 6 -57 Q95 -60 99 16 Q94 85 9 86 Q-96 89 -94 8", "#fff2cc");
  path(
    "M-96 17 Q-75 31 -66 -11 Q-31 0 -6 -28 Q23 -12 50 -26 Q79 -12 98 23 L96 -30 L47 -65 L-59 -70 L-92 -39 Z",
    "#673038",
    ink,
    5,
  );
  for (let d of [-1, 1]) {
    group(101 * d, 18, d * 0.1);
    box(-14, -17, 28, 60, 13, "#b75434", ink, 5);
    box(-9, -9, 18, 31, 9, "#ffae42", ink, 3);
    end();
  }
  path("M-106 -51 Q-1 -78 100 -51", null, ink, 20);
  path("M-106 -51 Q-1 -78 100 -51", null, "#ffc147", 10);
  for (let d of [-1, 1]) {
    group(d * 48, -61, 0.16 * d);
    box(-45, -35, 90, 68, 26, "#ffb537", ink, 6);
    box(-36, -27, 72, 52, 21, grad(0, -29, 4, 30, "#233153", "#237090", "#61d8de"), ink, 5);
    c.save();
    c.clip();
    path("M-43 25 L-13 -27 L2 -27 L-29 25 Z M-19 26 L13 -31 L20 -31 L-11 26Z", "#d9ffffa6");
    c.restore();
    oval(20, -14, 7, 3, "#fff9da");
    end();
  }
  // expressive eyebrows, eyes, mouth
  const look = point ? 12 : seat ? 8 * si(t * 4) : joy ? -3 : 8;
  group(look, 0);
  for (let d of [-1, 1]) {
    let a = shock ? -0.25 * d : joy ? 0.13 * d : seat ? 0.15 * d : point ? -0.12 * d : 0.25;
    group(39 * d, (shock ? -6 : 4) + (joy ? 3 : 0) + (feel === "huh" ? d * 6 : 0));
    group(0, -7, a);
    path("M -13 0 Q-4 -6 12 -2", null, ink, 5);
    end();
    if (joy || blink > 0.84) {
      path("M-11 23 Q0 4 11 22", null, ink, 6);
    } else {
      let h = (shock ? 21 : 14) * (1 - blink);
      oval(0, 16, shock ? 16 : 8, h, shock ? "#fff" : ink, ink, shock ? 4 : 1);
      if (shock) oval(3, 15, 6, h * 0.58, ink);
    }
    end();
  }
  if (joy) {
    path("M-20 41 Q0 47 22 40 Q15 83 -4 71 Q-20 62 -20 41Z", ink, ink, 4);
    path("M-11 62 Q0 53 12 61 Q1 81 -11 62", "#ff6a52");
  } else if (shock || feel === "huh") oval(3, 56, shock ? 15 : 9, shock ? 19 : 11, ink);
  else if (seat) path("M-14 50 Q0 66 14 50", null, ink, 5);
  else path("M-13 53 Q0 43 13 51", null, ink, 5);
  end();
  if (shock) {
    path("M-79 18 Q-109 52 -85 56 Q-60 58 -79 18", "#66dcff", ink, 4);
  }
  end();
  end();
}
function rivet(x, y, r = 5) {
  oval(x, y + 1, r, r, "#6685a4");
  oval(x, y - 1, r - 1, r - 1, "#d5ecf2");
  oval(x - 1, y - 2, r * 0.5, r * 0.4, "#ffffff");
}
function porthole(x, active, joy) {
  group(x, 0);
  box(-184, -260, 368, 523, 166, "#7197ad", "#48647c", 5);
  box(-181, -261, 362, 506, 167, grad(-50, -220, 45, 250, "#fffdfa", "#dae4e9", "#fffdfa"), ink, 4);
  box(-166, -236, 332, 467, 152, grad(0, -236, -12, 222, "#657891", "#bed1e2", "#f8f7e6"), ink, 4);
  box(-151, -218, 302, 427, 139, "#202f54", ink, 6);
  box(
    -142,
    -208,
    284,
    409,
    133,
    grad(0, -196, 0, 212, joy ? "#ffcca1" : "#d9edff", joy ? "#ba8493" : "#7fa8cc", "#28426f"),
  );
  c.save();
  c.clip();
  path("M-198 -102 Q-45 -210 169 -105 L152 -250 L-186 -256 Z", "#fef5e6", "#617797", 4);
  box(-120, -36, 240, 313, 54, "#244778", ink, 5);
  box(-107, -18, 214, 116, 37, "#438bb2", ink, 4);
  if (active) hero(-7, 16 + 7 * si(t * 6), joy ? 0.94 : 0.98, joy ? "smile" : "huh", joy ? 0.085 : -0.035);
  path(
    "M -230 -56 L-133 -210 L-11 -210 L-244 163 Z M-202 146 L28 -242 L64 -242 L-183 188 Z M23 224 L155 6 L160 85 L83 226Z",
    "#f4ffff39",
  );
  c.restore();
  path("M-119 -119 Q-99 -166 -60 -175", null, "#ffffffbb", 7);
  end();
}
function windowSeat(joy) {
  let u = joy ? p(13.16, 15) : p(1.36, 2.84),
    j = joy ? 1 : pop(1.66);
  sky(t, joy ? 1 : 0);
  const z = joy ? 1.14 - 0.45 * u : 1.1 + 0.28 * u;
  group(360 - (joy ? 0 : 368 * (1 - ramp(1.36, 1.83))), 588 + 11 * si(t * 4), joy ? -0.133 : -0.071, z);
  box(
    -1700,
    -593,
    3400,
    1300,
    0,
    grad(
      0,
      -590,
      0,
      650,
      joy ? "#ffe7ae" : "#e9f9ff",
      joy ? "#fffadb" : "#fffef3",
      joy ? "#eab6a5" : "#c0dbed",
      "#527ca1",
    ),
    ink,
    7,
  );
  for (let i = -3; i <= 2; i++) {
    let x = 250 + 500 * i;
    lines(
      [
        [x, -610],
        [x, 620],
      ],
      "#7397ac",
      2,
    );
    lines(
      [
        [x + 3, -610],
        [x + 3, 620],
      ],
      "#fffbea",
      2,
    );
    for (let y = -530; y < 585; y += 49) rivet(x - 12, y, 4);
  }
  for (let y of [-364, 290]) {
    lines(
      [
        [-1600, y],
        [1600, y],
      ],
      "#7695ab",
      2,
    );
    for (let i = -24; i < 24; i++) rivet(48 * i, y + 10, 3.6);
  }
  box(-1540, 324, 3080, 47, 0, "#fb5634", ink, 3);
  box(-1540, 404, 3080, 299, 0, grad(0, 404, 0, 642, "#29c0c1", "#136a9e", "#133b68"), ink, 6);
  box(-1540, 510, 3080, 195, 0, grad(0, 500, 0, 693, "#14648a", "#103463"), ink, 3);
  for (let i = -2; i <= 2; i++) porthole(i * 500, i === 0, joy);
  if (!joy && j > 0) {
    group(127, -167, 0.15 + 0.09 * si(t * 7), j);
    text("?", 0, 0, 169, yellow, ink, 15);
    end();
    if (j > 0.83) star(-143, 64, 27 + 5 * si(t * 11), -0.22, "#fff16a");
  } else if (joy) {
    glint(-153, -118, 13.24, 68);
    glint(139, 149, 13.8, 63);
    for (let d of [-1, 1])
      for (let n = -1; n < 2; n++) {
        let a = n * 0.37;
        lines(
          [
            [d * (203 + 6 * n), -66 + n * 43],
            [d * (245 + si(t * 14) * 12), -69 + n * 69],
          ],
          ink,
          13,
        );
        lines(
          [
            [d * (203 + 6 * n), -66 + n * 43],
            [d * (245 + si(t * 14) * 12), -69 + n * 69],
          ],
          yellow,
          7,
        );
      }
  }
  end();
  if (!joy) sub(1.366, [["为什么都是"], ["圆角", 1.92], ["的？"]], 69);
  else sub(13.175, [["就"], ["不容易裂", 13.3], ["了！"]], 74);
}

function arrow(x, y, ang, len, color, width = 19) {
  group(x, y, ang);
  const a = len,
    b = width * 0.5,
    h = width * 1.15;
  lines(
    [
      [0, -b],
      [a - h * 1.16, -b],
      [a - h * 1.16, -h],
      [a, 0],
      [a - h * 1.16, h],
      [a - h * 1.16, b],
      [0, b],
    ],
    ink,
    width * 0.22,
    true,
    color,
  );
  lines(
    [
      [3, -b + 3],
      [a - h * 1.18, -b + 3],
    ],
    "#fff8b7",
    3,
  );
  end();
}
function chair(x, d) {
  group(x, 0, 0, d, 1);
  box(-38, 55, 74, 74, 12, "#637ea0", ink, 5);
  box(-80, -90, 160, 183, 35, "#244779", ink, 6);
  box(-73, -85, 146, 142, 30, grad(-49, -92, 69, 38, "#62d8e7", "#2775b5", "#1c4f8c"), ink, 4);
  path("M-58 -54 Q-44 -7 -49 31 M58 -54 Q44 -7 49 31", null, "#133d72", 3);
  box(-62, -100, 124, 68, 22, "#89e7f1", ink, 5);
  box(-54, -97, 108, 46, 15, "#fff9e9", ink, 3);
  box(-77, 39, 154, 48, 17, "#51a6dc", ink, 5);
  box(-63, 51, 132, 27, 11, "#2365a5");
  for (let j of [-1, 1]) {
    box(77 * j - 12, 19, 24, 69, 6, "#556694", ink, 4);
    box(77 * j - 17, 11, 34, 21, 6, "#ffffec", ink, 4);
  }
  end();
}
function suitcase(x, y, w, h, shade, ang) {
  group(x, y, ang);
  box(-15, -h / 2 - 12, 30, 22, 5, null, ink, 6);
  box(-w / 2, -h / 2, w, h, 11, shade, ink, 4);
  for (let d of [-1, 1]) box(d * w * 0.29 - 4, -h / 2, 8, h, 2, cream, ink, 2);
  lines(
    [
      [-w * 0.41, -h * 0.35],
      [w * 0.39, -h * 0.35],
    ],
    "#ffffff66",
    3,
  );
  end();
}
function section() {
  const a = t - 2.8,
    u = p(2.8, 6.64),
    j = p(3.77, 4.26),
    push = ease(5.15, 5.47),
    cycle = 0.5 + 0.5 * co((t - 5.61) * 9.6);
  sky(2 + t * 0.85, 0, 1.03);
  const zoom = 1.62 - 0.7 * ramp(2.8, 3.72) + 0.048 * u + 0.13 * ease(5.7, 6.65);
  group(360, 621 - 77 * ease(3.06, 3.84) + si(t * 4) * 9, -0.045 * co(t * 2.1), zoom);
  // wings, engines and tail seen head-on
  for (let d of [-1, 1]) {
    group(0, 0, 0, d, 1);
    path(
      "M145 60 L728 -30 L761 -84 L775 -84 L750 -6 L240 149Z",
      grad(300, 38, 318, 114, "#ebfbff", "#84bad8", "#37587e"),
      ink,
      6,
    );
    lines(
      [
        [316, 49],
        [695, -12],
      ],
      "#fffce6",
      8,
    );
    oval(473, 145, 99, 103, "#ff7951", ink, 7);
    oval(473, 145, 83, 87, "#fff5cc", ink, 4);
    oval(473, 145, 71, 73, ink);
    for (let i = 0; i < 12; i++) {
      group(473, 145, t * 6 + (i * pi) / 6);
      oval(44, 0, 21, 6, "#42618d", null, 0, 0.21);
      end();
    }
    oval(473, 145, 18, 19, "#dadff2", ink, 4);
    end();
  }
  const stretch = 1 + push * (0.026 + 0.026 * cycle);
  group(0, 0, 0, stretch);
  oval(0, 6, 310, 314, "#142846", ink, 7);
  oval(0, 0, 308, 308, grad(-8, -280, 88, 286, "#fffef8", "#f3f9f9", "#8fb6d9", "#315b8c"), ink, 5);
  oval(0, 0, 291, 291, "#9dbcd1", ink, 3);
  for (let i = 0; i < 48; i++) {
    group(0, 0, (tau * i) / 48);
    box(-12, -289, 24, 17, 4, i % 2 === 0 ? "#527391" : "#7898b7", ink, 2.5);
    rivet(0, -300, 3.6);
    end();
  }
  oval(0, 0, 268, 268, grad(0, -274, 0, 260, "#fff6d5", "#daeffe", "#8bb6da", "#5179ac"), ink, 6);
  c.save();
  c.clip();
  for (let i = 0; i < 3; i++) oval(0, -18, 240 - i * 15, 239 - i * 11, null, "#5884b55c", 2);
  for (let d of [-1, 1]) {
    group(0, 0, 0, d, 1);
    path(
      "M96 -255 Q98 -188 183 -132 L240 -84 L280 -156 L164 -259Z",
      grad(198, -223, 141, -125, "#e6edf1", "#ccdbef", "#90a8cb"),
      ink,
      4,
    );
    path("M143 -179 Q169 -148 198 -137", null, "#fffdef", 7);
    box(161, -168, 33, 8, 4, ink);
    group(219, -24, 0.12);
    box(-29, -56, 58, 110, 26, "#fffdf0", ink, 4);
    box(-19, -47, 38, 91, 19, grad(0, -36, 0, 35, "#2d93dc", "#9de9fd", "#fbfcff"), ink, 3);
    c.save();
    c.clip();
    oval(-13, 22, 25, 6, "white");
    c.restore();
    end();
    end();
  }
  box(-61, -238, 122, 24, 12, "#fff9e3", "#46698a", 4);
  box(-43, -235, 86, 13, 6, "#ffffff");
  box(-280, 113, 560, 169, 1, "#39547b", ink, 5);
  for (let i = 0; i < 13; i++)
    lines(
      [
        [-250 + i * 44, 128],
        [-276 + i * 49, 265],
      ],
      "#22375b",
      4,
    );
  box(-258, 110, 516, 19, 0, "#8fb7cb", ink, 4);
  suitcase(-97, 173, 96, 68, "#f9b72e", -0.08);
  suitcase(74, 171, 146, 56, "#41afb4", 0.075);
  suitcase(-1, 229, 111, 45, "#fc7243", -0.04);
  chair(-90, 1);
  chair(90, -1);
  group(89, 34, 0.04);
  box(-45, -66, 90, 116, 19, "#f8bb3e", ink, 5);
  box(-39, -11, 78, 53, 14, "#ff8546", ink, 4);
  lines(
    [
      [-28, 4],
      [25, 4],
    ],
    ink,
    4,
  );
  box(-7, -47, 21, 18, 4, cream);
  path("M-14 -66 Q-14 -88 14 -85 L17 -69", null, ink, 6);
  end();
  hero(-90, -57, 0.633, "seat", 0.055 * si(5 * t));
  c.restore();
  if (j > 0) {
    for (let i = 0; i < 8; i++) {
      let a = (i * tau) / 8 - pi / 2 + pi / 8,
        cue = (a + 4) * 0.35,
        spike = push * (0.5 + 0.5 * si((t - 5.15) * 10 + cue));
      group(0, 0, a);
      c.globalAlpha = j;
      arrow(183 + 7 * spike, 0, 0, 35 + 32 * j + 14 * spike, push ? yellow : "#ff9e39", 18 + j * 5);
      if (push) {
        lines(
          [
            [168 + 10 * spike, 0],
            [175 + 10 * spike, 0],
          ],
          "#fff5a6",
          5,
        );
      }
      end();
    }
  }
  end();
  end();
  if (j > 0) {
    group(360, 144 - 5 * si(t * 4), -0.04, pop(3.78));
    text("舱外气压低", 0, 0, 53, "#e6fcff", ink, 7);
    end();
    group(360, 384 + 6 * si(t * 4), -0.03, pop(3.85));
    text("舱内气压高", 0, 0, 40, yellow, ink, 6);
    end();
  }
  if (t < 3.8) sub(2.82, [["高空中", 2.83]], 76);
  else if (t < 5.24) sub(3.8, [["舱内"], ["气压", 4.08], ["比外面"], ["大", 4.69]], 63);
  else sub(5.24, [["把机身"], ["往外撑", 5.66]], 75);
}

function stressField() {
  const round = ease(10.76, 11.58),
    good = t >= 10.77,
    heat = ease(7.68, 8.34),
    shock = ramp(9.7, 10.17) * (1 - ease(10.71, 10.88));
  const z = ease(8.41, 9.46) * (1 - ease(10.45, 11.34)),
    delta = t - 9.82,
    shake = delta > 0 ? 13 * Math.exp(-delta * 7) * si(100 * delta) : 0;
  const scale = 0.94 + 0.055 * si((t - 6.6) * 2) + z * 1.11 + 0.047 * round;
  const a = -0.035 * si(t * 1.67) + 0.07 * z;
  const r = 3 + round * 150,
    w = 161,
    h = 209;
  const mat = good ? "#6cfff0" : "#ffa038";
  group(360 - z * 309 + shake, 558 + z * 400 + shake * 0.72, a, scale);
  // Fuselage and fasteners
  box(
    -1350,
    -1520,
    2700,
    2940,
    0,
    grad(-280, -710, 80, 780, "#56b0cf", "#99d4df", "#ddf1eb", "#99cbd7", "#4b96b3", "#246494"),
  );
  for (let x = -1600; x < 1400; x += 78) {
    lines(
      [
        [x, -1600],
        [x + 365, 1270],
      ],
      "#fffef616",
      2,
    );
  }
  for (let d of [-1, 1]) {
    group(0, 0, 0, d, 1);
    for (let i = 0; i < 2; i++) {
      lines(
        [
          [321 + i * 313, -1280],
          [321 + i * 313, 1280],
        ],
        "#467794",
        3,
      );
      lines(
        [
          [324 + i * 313, -1280],
          [324 + i * 313, 1280],
        ],
        "#fffef0",
        2,
      );
      for (let k = -13; k < 14; k++) rivet(302 + i * 313, 53 * k, 4.7);
    }
    end();
  }
  for (let y of [-354, 345, 399]) {
    box(-1500, y, 3000, 44, 2, y === 399 ? "#1a6b9b" : "#ffffff27");
    lines(
      [
        [-1500, y],
        [1500, y],
      ],
      "#447998",
      3,
    );
    lines(
      [
        [-1500, y + 3],
        [1500, y + 3],
      ],
      "#f5f9e1",
      2,
    );
    for (let i = -25; i < 26; i++) rivet(44 * i, y + 16, 4.1);
  }
  for (let d of [-1, 1]) {
    group(0, 0, 0, 1, d);
    for (let i = 0; i < 3; i++) {
      let x = (i - 1) * 193;
      group(x, -274, -pi / 2, 0.8);
      c.globalAlpha = 1 - ease(7.75, 8.38);
      arrow(0, 0, 0, 68 + 8 * co(7 * t), good ? "#49ebde" : "#ffe985", 19);
      end();
    }
    end();
  }
  // Portal
  box(-w - 25, -h - 25, w * 2 + 50, h * 2 + 50, r + 23, "#6291a5", ink, 5);
  box(
    -w - 21,
    -h - 23,
    w * 2 + 42,
    h * 2 + 42,
    r + 19,
    grad(-60, -222, 86, 231, "#fffce4", "#e3edf0", "#abbbc9", "#fffde9"),
    ink,
    3,
  );
  box(-w - 9, -h - 8, w * 2 + 18, h * 2 + 18, r + 8, "#3f637b", ink, 4);
  box(-w, -h, 2 * w, 2 * h, r, "#87d6ff", ink, 5);
  c.save();
  c.clip();
  group(-360, -578, 0, 1);
  sky(t * 1.3, 0, 1.55);
  cloud(461 - ((t * 67) % 270), 710, 1.03, 2);
  group(336, 603 + 9 * si(3 * t), -0.076 + 0.038 * si(2.2 * t));
  path(
    "M-237 -70 L119 -20 L182 -89 L160 25 L-242 127Z",
    grad(0, -31, 5, 111, "#ffffff", "#e8eff5", "#82b8d4"),
    ink,
    5,
  );
  path("M102 -20 L119 -20 L182 -89 L160 25 L133 26Z", "#ff5731", ink, 4);
  path("M-215 20 L82 2 L73 16 L-215 66 M-91 -38 L-44 -10 L-41 77 M0 -30L24 0L20 53", null, "#568db0", 2);
  end();
  end();
  path("M-197 29L-12 -256L55 -255L-185 118Z M-198 160L91 -280L109 -280L-198 181Z", "#ffffff32");
  c.restore();
  // Streaks curve around the aperture
  const work = heat * (1 - ease(10.58, 10.87)) + ease(11.12, 11.68);
  if (work > 0 && good) {
    group(0, 0);
    for (let i = 0; i < 4; i++) {
      const g = 40 + i * 17;
      c.globalAlpha = work * (1 - 0.16 * i);
      box(-w - g, -h - g, 2 * (w + g), 2 * (h + g), r + g, null, "#118ea5", 2.6);
      c.setLineDash([29, 32]);
      c.lineDashOffset = t * 110 + i * 11;
      box(-w - g, -h - g, 2 * (w + g), 2 * (h + g), r + g, null, "#cdffef", 4);
      c.setLineDash([]);
    }
    end();
  } else if (work > 0) {
    for (let side of [-1, 1]) {
      group(0, 0, 0, side, 1);
      for (let i = 0; i < 5; i++) {
        const x = (34 + i * 28) * (1 - round) + (14 + i * 9) * round,
          edge = w + 34 + i * (9 + 6 * round),
          k = h + 45 + i * (8 + 9 * round),
          q = 42 + 7 * i + 110 * round;
        c.beginPath();
        c.moveTo(x, -630);
        c.lineTo(x, -k - 85);
        c.bezierCurveTo(x, -k - 8, max(x, edge - q - 40), -k, edge - q, -k);
        c.bezierCurveTo(edge - q * 0.36, -k, edge, -k + q * 0.37, edge, -k + q);
        c.lineTo(edge, k - q);
        c.bezierCurveTo(edge, k - q * 0.37, edge - q * 0.36, k, edge - q, k);
        c.bezierCurveTo(max(x, edge - q - 40), k, x, k + 36, x, k + 90);
        c.lineTo(x, 770);
        c.globalAlpha = 0.53 * work;
        c.strokeStyle = good ? "#048c9d" : "#e26832";
        c.lineWidth = 3.2;
        c.stroke();
        c.globalAlpha = 0.93 * work;
        c.lineWidth = 4.5;
        c.strokeStyle = good ? "#9cfff0" : "#ffed78";
        c.setLineDash([14, 43]);
        c.lineDashOffset = -t * 99 + i * 28;
        c.stroke();
        c.setLineDash([]);
      }
      end();
    }
  }
  // Red sharp-corner hot spots or continuous cool arcs
  if (!good) {
    for (let d of [-1, 1])
      for (let v of [-1, 1]) {
        group(d * (w + 19), v * (h + 19));
        const flash = 0.5 + 0.5 * si(t * 10),
          amp = 0.3 + 0.7 * heat;
        c.globalAlpha = amp;
        glow(0, 0, 67 + 16 * flash, "#ff1b0de6");
        glow(0, 0, 32 + 10 * flash, "#ffad18fd");
        oval(0, 0, 6, 6, "#ffffa0");
        let rad = 15 + 44 * ((t * 1.49) % 1);
        c.globalAlpha = amp * (1 - (rad - 15) / 45);
        oval(0, 0, rad, rad, null, "#ff431e", 4);
        end();
      }
  } else {
    c.save();
    c.globalAlpha = round;
    c.shadowColor = "#00ffe1";
    c.shadowBlur = 21;
    box(-w - 23, -h - 23, w * 2 + 46, h * 2 + 46, r + 23, null, "#0aab94", 12);
    box(-w - 23, -h - 23, w * 2 + 46, h * 2 + 46, r + 23, null, "#93fff2", 6);
    c.restore();
    for (let d of [-1, 1])
      for (let v of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          let q = (pi * 0.5 * (i + 0.5)) / 7,
            x = d * (w - r + (r + 23) * si(q)),
            y = v * (h - r + (r + 23) * co(q));
          glow(x, y, 28 + 5 * si(7 * t + i), "#2cffe76a");
        }
      }
    glint(w - 4, -h + 91, 11.18, 56);
    glint(-w + 8, h - 82, 12.18, 59);
  }
  if (shock > 0) {
    group(w + 16, -h - 17, -0.1, 0.8);
    let gp = [
      [0, 0],
      [19, -14],
      [15, -27],
      [36, -38],
      [34, -48],
      [68, -67],
      [73, -82],
      [93, -104],
      [84, -80],
      [82, -61],
      [49, -44],
      [50, -32],
      [25, -21],
      [27, -9],
      [0, 0],
    ];
    c.save();
    c.beginPath();
    c.rect(-10, 10, 145 * shock, -119 * shock);
    c.clip();
    lines(gp, ink, 1, true, ink);
    path(
      "M36 -40 L71 -33 L84 -38 L110 -29 L85 -33 L72 -28Z M22 -23L16 -46 L-2 -57 L-8 -78 L2 -59 L20 -51 Z",
      ink,
    );
    c.restore();
    end();
    glint(w + 17, -h - 18, 9.64, 48);
  }
  end();
  if (t > 7.26 && t < 10.75) {
    let m = pop(7.26);
    group(360 - z * 309 + shake, 558 + z * 400 + shake * 0.72, a, scale);
    c.globalAlpha = 1 - ease(9.45, 9.81);
    group(w - 35 - 5 * si(t * 8), -h + 26 + 6 * si(t * 8), -0.68, m * (1 - z * 0.25));
    arrow(0, 0, 0, 56, red, 21);
    end();
    end();
  }
  const j = pop(6.69),
    nc = pop(10.81);
  if (j > 0) {
    group(360, 160, -0.036 + si(4 * t) * 0.013, good ? 0.8 + 0.2 * nc : j);
    if (good) {
      text("圆角", 32, 0, 78, "#adfff1", ink, 11);
      lines(
        [
          [-146, -3],
          [-119, 24],
          [-69, -32],
        ],
        ink,
        29,
      );
      lines(
        [
          [-146, -3],
          [-119, 24],
          [-69, -32],
        ],
        "#70ffd4",
        15,
      );
    } else {
      text("尖角", 32, 0, 78, "#fff6cc", ink, 11);
      for (let a of [1, -1]) {
        lines(
          [
            [-139, -25 * a],
            [-87, 25 * a],
          ],
          ink,
          29,
        );
        lines(
          [
            [-139, -25 * a],
            [-87, 25 * a],
          ],
          "#ff6143",
          16,
        );
      }
    }
    end();
  }
  const ha = pop(6.72);
  if (ha > 0) {
    group(168, 872 + 410 * (1 - ha) + si(6 * t) * 6, -0.085, 1.16);
    oval(-18, 312, 91 + si(t * 6) * 6, 13, "#15204747");
    hero(0, 0, 1.14, good ? "smile" : t > 9.5 ? "oh" : "point", -0.06);
    if (!good && t > 9.5) {
      text("!", 104, -146, 106, yellow, ink, 12, 0.23);
    }
    end();
  }
  group(0, 57);
  if (t < 8.02) sub(6.7, [["要是窗角"], ["太尖", 7.21]], 70);
  else if (t < 9.59) sub(8.02, [["应力", 8.04], ["就会"], ["集中", 8.55], ["在这儿"]], 61);
  else if (t < 10.76) sub(9.59, [["容易"], ["开裂", 9.8], ["！"]], 80);
  else if (t < 11.94) sub(10.77, [["换成"], ["圆角", 11.18]], 74);
  else sub(11.94, [["应力"], ["更分散", 12.26]], 76);
  end();
}
