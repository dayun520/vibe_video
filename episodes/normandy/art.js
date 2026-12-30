import episode from "./episode.json";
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
  ink = "#161c2c",
  yellow = "#ffd066",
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

const time = [...episode.lines.map((line) => line.start), episode.duration],
  fog = "#9bc2c8",
  gold = "#ffca6b",
  bone = "#fff1d5",
  moss = "#778763",
  teal = "#77d3d1",
  red2 = "#ff7859";
let k, u, r;
const captions = [
  [
    [0, "诺曼底登陆那天", "诺曼底"],
    [1.5, "英军接到了一道"],
    [2.49, "特别的命令", "命令"],
  ],
  [
    [0, "拦住德军过桥", "过桥"],
    [1.58, "却不能把桥炸掉", "不能"],
  ],
  [
    [0, "1944年6月6日"],
    [1.84, "凌晨零点十六分", "零点十六分"],
  ],
  [
    [0, "离第一批登陆艇靠岸", "登陆艇"],
    [1.76, "还有六个多小时", "六个多小时"],
  ],
  [
    [0, "一架英军滑翔机", "滑翔机"],
    [1.55, "借着夜色"],
    [2.5, "降落在卡昂运河桥旁", "卡昂运河桥"],
  ],
  [
    [0, "不到十分钟", "十分钟"],
    [1.22, "英军就夺下了这座桥"],
    [3.4, "还有附近的奥恩河桥", "奥恩河桥"],
  ],
  [
    [0, "可为什么"],
    [1.05, "非得把桥留着？", "留着"],
  ],
  [
    [0, "看地图"],
    [0.99, "盟军要从五处海滩登陆", "五处海滩"],
    [3.2, "最东边是剑滩", "剑滩"],
  ],
  [
    [0, "炸掉这两座桥", "两座桥"],
    [1.44, "能挡住东边的德军", "德军"],
    [3, "也会切断盟军自己的", "切断"],
    [4.41, "增援路线", "增援路线"],
  ],
  [
    [0, "清晨六点半", "六点半"],
    [1.28, "美军在奥马哈海滩", "奥马哈海滩"],
    [3, "迎面撞上了"],
    [3.92, "德军的猛烈火力", "猛烈火力"],
  ],
  [
    [0, "而在东边"],
    [0.97, "从剑滩上岸的突击队", "剑滩"],
    [2.6, "终于赶到桥头", "桥头"],
    [4.03, "和空降部队会合", "会合"],
  ],
  [
    [0, "这一天"],
    [0.98, "约十五万六千名盟军", "十五万六千"],
    [2.88, "从海上和空中"],
    [4.22, "抵达诺曼底", "诺曼底"],
  ],
  [
    [0, "二十天后", "二十天后"],
    [1.18, "那座运河桥"],
    [2.32, "有了个新名字"],
    [3.59, ""],
  ],
];
function title(s, x, y, size, color = bone, stretch = 1, tracking = 3) {
  group(x, y);
  c.font = "900 " + size + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  c.textBaseline = "middle";
  c.textAlign = "center";
  const a = Array.from(s),
    w = a.map((q) => c.measureText(q).width + tracking),
    wide = w.reduce((a, b) => a + b) - tracking;
  c.scale(min(1, 646 / wide), stretch);
  c.fillStyle = color;
  c.strokeStyle = color;
  c.lineWidth = size * 0.015;
  let at = -wide / 2;
  for (let i = 0; i < a.length; i++) {
    const xx = at + (w[i] - tracking) * 0.5;
    c.strokeText(a[i], xx, 0);
    c.fillText(a[i], xx, 0);
    at += w[i];
  }
  end();
}
function sub() {
  const [start, line, key] = captions[k].filter((q) => q[0] <= u + 0.0001).at(-1);
  if (!line) return;
  let j = ramp(start - 0.04, start + 0.14, u);
  group(360, 1071 + 16 * (1 - j), 0, 0.965 + 0.035 * j);
  let z = min(63, 602 / line.length),
    arr = key ? line.split(key) : [line];
  c.font = "1000 " + z + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const seg = key ? [arr[0], key, arr[1]] : [line],
    wid = seg.map((s) => c.measureText(s).width);
  let pos = -wid.reduce((a, b) => a + b) / 2;
  for (let i = 0; i < seg.length; i++) {
    if (seg[i]) text(seg[i], pos + wid[i] / 2, 0, z, i === 1 ? gold : "#fffcee", "#131d30", 7.3);
    pos += wid[i];
  }
  end();
}
function label(str, x, y, size = 30, col = bone, angle = 0) {
  group(x, y, angle);
  c.font = "900 " + size + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const w = c.measureText(str).width + size * 0.92;
  box(-w / 2, -size * 0.72, w, size * 1.48, 4, "#18273af5", "#121c2e", 1.4);
  box(-w / 2, -size * 0.72, 5, size * 1.48, 1, gold);
  title(str, 1, 0, size, col, 1, 0);
  end();
}
function rule(s, y = 126, col = gold) {
  const w = Array.from(s).length * 20 + 45;
  title(s, 360, y, 23, col, 0.99, 4);
  for (let d of [-1, 1])
    lines(
      [
        [360 + d * (w / 2 + 12), y],
        [360 + d * (w / 2 + 83), y],
      ],
      col,
      2,
    );
}
function randoms(n, s) {
  let a = seed(s);
  return Array.from({ length: n }, () => Array.from({ length: 7 }, a));
}
const rr = randoms(350, 77);
const cloudData = randoms(21, 144);
function cloud(x, y, z, nn, tint, edge) {
  group(x, y, 0, z, z * 0.82);
  c.save();
  c.beginPath();
  c.rect(-560, -260, 1120, 259);
  c.clip();
  for (let n = 0; n < 2; n++) {
    for (let i = 0; i < 21; i++) {
      let [a, b, d] = cloudData[(i + nn) % 21],
        xx = 29 * (i - 10),
        rad = 18 + (0.32 + 0.68 * co((pi * (i - 10)) / 22)) * (b * 70 + 8);
      oval(xx + n * 2, 4 - a * 21 + n * 6, rad * 1.31, rad * 0.62, n ? tint : edge);
    }
  }
  c.restore();
  oval(12, 0, 346, 6, tint);
  oval(-51, 15, 223, 3, tint);
  end();
}
const moods = [
  ["#0b1635", "#223862", "#42718b", "#a4b7bd", "#3b5674", "#6990a5", "#c9ebf5"],
  ["#2b4961", "#6a8493", "#db9b79", "#ffe4ab", "#756e76", "#efae85", "#ffeda6"],
  ["#447693", "#74a9b4", "#fdce92", "#ffebbe", "#a2b9b4", "#fff1cb", "#fff5c1"],
  ["#364568", "#a96673", "#fa9462", "#ffe09a", "#984f58", "#ffbd79", "#ffe394"],
];
function sky(m, h = 660, sx = 509, sy = 323, drift = 1) {
  const [a, b, d, e, cc, ce, sun] = moods[m];
  box(-850, -900, 2500, 2900, 0, grad(0, -95, 0, h + 60, a, b, d, e));
  if (m === 0)
    for (let i = 0; i < 102; i++) {
      const [aa, bb, r, c1] = rr[i];
      oval(aa * 770, bb * 490, r * 1.8, r * 1.8, "rgba(222,247,255," + (0.37 + 0.25 * si(3 * t + i)) + ")");
    }
  glow(sx, sy, m === 0 ? 242 : 424, m === 0 ? "#c2eff966" : "#ffd48bb8");
  glow(sx, sy, 160, m === 0 ? "#a9e8ff48" : "#fff6a66e");
  const radius = [76, 85, 75, 91][m];
  oval(sx, sy, radius, radius, sun);
  if (m === 0) {
    for (let i = 0; i < 18; i++) {
      let [a, b, d] = rr[27 + i],
        an = a * tau;
      oval(sx + co(an) * b * 56, sy + si(an) * b * 50, 3 + d * 10, 3 + d * 10, "#9fc4d644");
    }
  }
  for (let i = 0; i < 12; i++) {
    let [a, b, d, e] = rr[101 + i],
      x = ((((a * 2060 + t * (3 + b * 5) * drift) % 2060) + 2060) % 2060) - 665;
    c.save();
    c.globalAlpha = 0.26 + 0.45 * d;
    cloud(x, (0.18 + e * 0.8) * h, 0.47 + b * 0.7, i, cc, ce);
    c.restore();
  }
  for (let i = 0; i < 52; i++) {
    let [a, b, d, e] = rr[234 + i];
    oval(
      ((((a * 1280 + t * 11 * drift) % 1280) + 1280) % 1280) - 258,
      h * (0.21 + 0.77 * b),
      14 + 111 * d,
      1 + 2 * e,
      m === 0 ? "#95cde12a" : "#fff9d33a",
    );
  }
}
function sea(m, h = 585, rx = 485, speed = 1, river = false) {
  const cols = [
    ["#47627b", "#1a3956", "#071727"],
    ["#b6a290", "#456c7e", "#15364a"],
    ["#9ac4bc", "#4e96a5", "#185771"],
    ["#f0ad78", "#a37273", "#303958"],
  ][m];
  box(-860, h, 2500, 1800, 0, grad(0, h, 0, h + 629, ...cols));
  for (let i = 0; i < 300; i++) {
    const [a, b, d, e, g, j] = rr[i],
      depth = b * b;
    let x = ((((a * 1750 - t * (8 + depth * 118) * speed) % 1750) + 1750) % 1750) - 496;
    let y = h + depth * 962 + (2.3 + 4 * b) * si(3 * t * speed + e * 90),
      size = (6 + depth * 107) * d;
    const near = abs(rx - x) < (60 + depth * 145) * g;
    const color = near ? (m === 0 ? "#c7f2ffab" : "#fff2b7ca") : j > 0.49 ? "#bbf6fe56" : "#08193249";
    if (river || near) oval(x, y, size + 7, 1 + depth * 3, color);
    else
      lines(
        [
          [x - size, y + 2],
          [x - size * 0.4, y],
          [x + 2, y - 2 * b],
          [x + size, y + 1],
        ],
        color,
        1.6 + b * 4,
      );
  }
  for (let i = 0; i < 46; i++) {
    let [a, b, r, g] = rr[i],
      x = rx + (a - 0.5) * (130 + b * 322),
      y = h + b * b * 600;
    oval(
      x,
      y + si(t * 3 + g * 12) * 5,
      (3 + 30 * r) * (0.9 + 0.33 * co(t * 4 + i)),
      0.8 + b * 2,
      m === 0 ? "#c1e3ea8b" : "#ffebab98",
    );
  }
}
function spray(x, y, z, when, amount = 24) {
  const a = t - when;
  if (a < 0 || a > 1.6) return;
  group(x, y, 0, z);
  for (let i = 0; i < amount; i++) {
    const [q, w, e, r] = rr[i];
    let speed = 154 + 366 * w,
      h = -a * speed + a * a * 394;
    if (h > 1) continue;
    let x = (q - 0.5) * a * 340;
    oval(x, h, 2 + r * 10, 3 + e * 18, i % 3 ? "#e9f7edd9" : "#ace2ebed", null, 1, (q - 0.5) * 0.67);
  }
  end();
}
function smoke(x, y, z, a = 0, night = false) {
  group(x, y, 0, z);
  for (let i = 0; i < 38; i++) {
    const [v, b, e, h] = rr[24 + i],
      u = (v + t * 0.119 + a) % 1,
      W = 31 + u * 95;
    c.globalAlpha = 0.91 - 0.85 * u;
    oval(
      -u * u * 165 + (b - 0.5) * W * 1.4,
      -u * 410,
      W * 0.75,
      W,
      i % 2 ? (night ? "#23304b" : "#514756") : night ? "#344865" : "#735d61",
    );
  }
  end();
}
function ship(x, y, size, m, mirror = 1) {
  group(x, y, 0, size * mirror, size);
  let col = m === 0 ? "#142238" : "#30404c",
    light = m === 0 ? "#39495e" : "#596970";
  path("M-177 -37 L88 -29 L187 -46 L153 -2 L-134 1Z", col, ink, 2);
  box(-104, -48, 181, 18, 2, light, ink, 2);
  box(-59, -73, 86, 32, 0, col, ink, 2);
  box(-47, -103, 27, 39, 2, light, ink, 2);
  box(-51, -104, 35, 8, 0, ink);
  box(0, -86, 30, 42, 1, light, ink, 2);
  for (let i = 0; i < 4; i++) box(2 + i * 7, -79, 4, 5, 0, bone);
  lines(
    [
      [-100, -58],
      [12, -139],
      [71, -54],
    ],
    col,
    2,
  );
  lines(
    [
      [12, -50],
      [12, -156],
    ],
    col,
    5,
  );
  lines(
    [
      [-19, -115],
      [40, -115],
    ],
    col,
    4,
  );
  for (let i of [-123, 92]) {
    box(i - 16, -52, 30, 21, 4, col, ink, 2);
    lines(
      [
        [i, -49],
        [i + 54, -62],
      ],
      col,
      6,
    );
  }
  for (let i = 0; i < 15; i++) oval(i * 17 - 118, -21, 2, 2, m === 0 ? "#8d8c78" : "#8da5a5");
  oval(-39, 0, 232, 4, "#fbf6d7a4");
  end();
}
function wings(x, y, z, angle, col = ink) {
  group(x, y, angle, z);
  path(
    "M-57 -2 L-37 -2 L-8 -5 L5 -40 L13 -39 L8 -4 Q43 -5 45 0 Q43 5 8 4 L13 39 L5 40 L-8 5 L-38 2 L-45 12 L-49 11 L-48 2 Z",
    col,
  );
  end();
}
function gulls(x, y, z) {
  for (let i = 0; i < 5; i++) {
    let [a, b, d] = rr[i];
    group(x + 190 * a + ((t * 17) % 200) - 100, y + 108 * b + 10 * si(t * 1.3 + i), -0.15, z * (d + 0.45));
    let h = -9 * si(t * 5 + 3 * i);
    lines(
      [
        [-17, h],
        [-7, h * 0.73],
        [0, 3],
        [8, h * 0.84],
        [19, h],
      ],
      "#34354b",
      2.5,
    );
    end();
  }
}
function tree(x, y, z, night = false, aut = false) {
  group(x, y, si(t * 1.5 + x) * 0.019, z);
  path("M-6 0L-4 -84 L-15 -99 L-2 -91 L2 -143 L5 -77 L25 -99 L6 -66 L7 0Z", night ? "#192339" : "#433734");
  for (let i = 0; i < 14; i++) {
    let [a, b, u] = rr[i + 45];
    oval(
      (a - 0.5) * 48,
      -66 - b * 100,
      12 + 15 * u,
      26 + 33 * b,
      night
        ? i % 2
          ? "#293f4d"
          : "#1e3246"
        : aut
          ? i % 2
            ? "#ab5537"
            : "#db7b38"
          : i % 2
            ? "#41654c"
            : "#4e784d",
    );
  }
  for (let i = 0; i < 7; i++) {
    let [a, b, u] = rr[i + 44];
    oval(
      5 + 23 * a,
      -103 - b * 92,
      8 + 8 * u,
      13 + 19 * b,
      night ? "#3e5863" : aut ? "#f7a449" : "#8caa52",
    );
  }
  end();
}
function village(x, y, z, m) {
  const night = m === 0;
  group(x, y, 0, z);
  for (let i = 0; i <= 11; i++) {
    let [a, b, u] = rr[i + 12];
    group(-630 + i * 114, 0, 0, 1.1 - u * 0.5);
    box(-60, -76, 120, 81, 0, night ? "#324354" : "#e2b78a", ink, 3);
    box(28, -137, 13, 49, 0, night ? "#1a2b40" : "#b96344", ink, 2);
    path("M-69 -73 L-31 -120 L45 -120 L69 -73Z", night ? "#21273e" : "#8c4740", ink, 3);
    for (let j = 0; j < 4; j++)
      box(-48 + j * 25, -61, 13, 23, 0, (j + i) % 4 === 1 ? "#ffc674" : "#243148", ink, 2);
    box(-13, -29, 24, 33, 1, "#293545");
    end();
  }
  end();
}

function soldier(x, y, z, mode = "stand", id = 0, dir = 1, light = 1, typ = 0, phase = 0) {
  const run = mode === "run" || mode === "waveRun",
    salute = mode === "wave" || mode === "waveRun",
    look = mode === "look",
    relax = mode === "rest";
  const a = 2 * pi * (t * (run ? 2.48 : 0.95) + id * 0.16) + phase,
    bob = run ? -abs(si(a)) * 11 : si(a) * 2,
    tilt = run ? 0.15 : look ? -0.04 : 0;
  const coat = ["#7c804a", "#637553", "#797052", "#626f41"][id % 4],
    lite = light === 0 ? "#94beba" : "#e1c891",
    shade = light === 0 ? "#263752" : "#423b34";
  group(x, y, 0, z * dir, z);
  // stride from hip through knee to boot
  for (let d of [-1, 1]) {
    const q = a + (d < 0 ? pi : 0),
      X = run ? d * 4 + si(q) * 60 : d * 22,
      Y = run ? -10 + min(0, co(q)) * 34 : -4,
      kx = run ? X * 0.39 + 28 : d * 20,
      ky = Y * 0.43 - 38;
    let q1 = [
      [d * 15, -85 + bob],
      [kx, ky],
      [X, Y - 8],
    ];
    lines(q1, ink, 21);
    lines(q1, d === -1 ? "#44483b" : "#736842", 13);
    group(X, Y - 7, run ? -0.26 * co(q) : 0);
    box(-11, -18, 24, 22, 5, shade, ink, 4);
    box(-12, -3, 37, 14, 6, "#392e2b", ink, 5);
    lines(
      [
        [-7, -11],
        [7, -11],
      ],
      "#aa9264",
      2,
    );
    end();
  }
  group(0, -148 + bob, tilt);
  // webbing, field pack, bedroll
  box(-64, -14, 57, 81, 11, "#5a573c", ink, 5);
  box(-74, -22, 58, 21, 9, "#a39567", ink, 4);
  box(-63, -23, 11, 22, 2, "#474639", ink, 2);
  path("M-27 -23 Q-49 -2 -41 66 Q-22 79 34 70 Q44 1 21 -22Z", coat, ink, 6);
  path("M-29 -22 L-11 47 L-1 47 L-17 -22Z M30 -17 L17 42 L8 42 L17 -18Z", "#b0a275", ink, 3);
  box(-44, 42, 83, 18, 4, "#63533b", ink, 4);
  box(-7, 43, 17, 15, 2, "#d7ba7d", ink, 3);
  for (let d of [-1, 1]) {
    group(26 * d, 46, d * 0.08);
    box(-13, -9, 26, 26, 3, "#a68d54", ink, 3);
    lines(
      [
        [-11, -4],
        [1, 0],
        [12, -5],
      ],
      ink,
      2,
    );
    end();
  }
  if (!salute && !relax) {
    group(4, 19, -0.53 + 0.05 * si(a));
    path("M-82 -3L-52 -5L-32 -11L64 -10L65 -1L-34 3L-42 4L-78 12Z", "#844933", ink, 4);
    box(31, -13, 70, 6, 1, "#44444a", ink, 3);
    box(3, -10, 12, 19, 1, "#343439", ink, 3);
    end();
  }
  for (let d of [-1, 1]) {
    let fx = d === -1 ? -21 : 49,
      fy = d === -1 ? 32 : -3;
    if (salute && d === 1) {
      fx = 91 + 14 * si(13 * t);
      fy = -73 + 6 * co(t * 13);
    } else if (relax || salute) {
      fx = d * 51;
      fy = 56 + 4 * si(a);
    }
    let ex = d < 0 ? -53 : 49,
      ey = salute && d === 1 ? -3 : 36;
    const arm = [
      [d * 32, -2],
      [ex, ey],
      [fx, fy],
    ];
    lines(arm, ink, 21);
    lines(arm, coat, 13);
    oval(fx, fy, 11, 11, "#f3c795", ink, 4);
  }
  group(run ? 5 : 0, -65 + si(a) * 2, look ? -0.13 + 0.075 * si(t * 5) : 0.025 * co(a));
  oval(0, 0, 67, 57, "#d89a65", ink, 6);
  oval(1, -5, 64, 54, light === 0 ? "#edceaa" : "#ffe1b4");
  path("M-65 -17Q0 -10 63 -18L60 2Q9 -8 -54 5Z", "#ae7c5859");
  oval(-60, 11, 11, 15, "#facb9b", ink, 4);
  lines(
    [
      [-57, 8],
      [-52, 12],
    ],
    "#9b5c49",
    3,
  );
  path("M-54 -3 L-41 41 Q-6 69 30 46", null, ink, 8);
  path("M-54 -3 L-41 41 Q-6 69 30 46", null, "#726442", 3);
  const blink = max(0, 1 - abs(((t + id * 0.43) % 2.6) - 1.15) * 16);
  group(look ? 5 : run ? 15 : 6, 1, -0.015);
  for (let d of [-1, 1]) {
    let X = d * (23 + 2 * (id % 3));
    group(X, 1, relax ? d * 0.13 : look ? d * 0.21 : -d * 0.29);
    path("M-10 -6 Q0 -9 10 -7", null, ink, 5);
    end();
    if (relax && blink < 0.2) path("M" + (X - 6) + " 11 q6 -10 12 0", null, ink, 4);
    else oval(X, 10, 5.8, max(1, 10 * (1 - blink)), ink);
  }
  if (look) oval(0, 30, 6, 8, ink);
  else if (relax || salute) path("M-10 26 Q0 36 10 26", null, ink, 4);
  else path("M-10 30 Q1 24 11 30", null, ink, 4);
  end();
  if (typ === 1) {
    path("M-65 -11 Q-90 -43 -52 -60 L8 -80 Q73 -91 68 -30 L65 -16Z", "#225947", ink, 5);
    path("M-61 -14Q0 -25 65 -15", null, ink, 9);
    box(23, -53, 18, 24, 6, "#cea763", ink, 3);
  } else {
    const hat = grad(
      -48,
      -67,
      48,
      -8,
      light === 0 ? "#618485" : "#a9ad77",
      typ === 2 ? "#747d4c" : "#626f4b",
      "#3b4a40",
    );
    path("M-70 -8 Q-73 -78 -17 -82 Q60 -92 70 -12 Q15 -23 -70 -8Z", hat, ink, 6);
    c.save();
    c.clip();
    if (typ !== 2 || id % 3 === 0)
      for (let i = -6; i < 7; i++) {
        lines(
          [
            [i * 17 - 48, -94],
            [i * 17 + 23, -5],
          ],
          "#25353ac2",
          2,
        );
        lines(
          [
            [i * 17 + 48, -94],
            [i * 17 - 23, -5],
          ],
          "#25353a9b",
          2,
        );
      }
    path("M-59 -32Q-44 -82 11 -76", null, lite, 4);
    c.restore();
    path("M-74 -19Q-10 -31 71 -22L76 -8Q-5 -16 -73 -6Z", "#3a493c", ink, 4);
    path("M-77 -9 Q-26 -20 73 -12", null, lite, 3);
    if (id % 3 === 0 && typ !== 2) {
      group(-33, -33, -0.25);
      box(-13, -12, 26, 18, 3, "#b28644", ink, 2.8);
      lines(
        [
          [-6, 2],
          [0, -5],
          [6, 2],
        ],
        bone,
        2.7,
      );
      end();
    }
    if (typ === 2) box(-79, -17, 156, 10, 5, "#5e6b48", ink, 3);
  }
  end();
  end();
  end();
}
function breakers(y, side, z, op = 1) {
  group(360, y, 0, z);
  c.globalAlpha = op;
  for (let i = 0; i < 26; i++) {
    const [a, b, d] = rr[41 + i];
    let x = ((((i * 61 + t * 145 * side + 15500) % 1550) + 1550) % 1550) - 760;
    let y = 30 * si(i * 2.3 + 5 * t) + 16 * b;
    path(
      "M" + (x - 104) + " " + (y + 7) + " q80 -13 109 -36 q-2 18 41 28 q-96 14 -150 8",
      i % 3 ? "#cdf1efb8" : "#f9edd7a8",
    );
  }
  end();
}
function craft(x, y, z, mirror = 1, night = false, crew = true, id = 0) {
  group(x, y + si(t * 4.8 + id) * z * 10, 0.035 * si(t * 4.8 + id), z * mirror, z);
  const plate = night ? "#3d5667" : "#617a80",
    shadow = night ? "#243448" : "#344b5d";
  oval(-36, 3, 318, 26, "#0c2d419c");
  path("M-238 -28 L-217 -147 L159 -167 L212 -90 L195 -19Z", shadow, ink, 5);
  box(-217, -192, 78, 106, 6, plate, ink, 4);
  box(-211, -180, 58, 19, 1, ink);
  lines(
    [
      [-212, -191],
      [-220, -276],
    ],
    ink,
    5,
  );
  if (crew)
    for (let i = 0; i < 6; i++)
      soldier(-119 + i * 55, -62, 0.5 + 0.05 * (i % 2), "stand", i + 1, 1, night ? 0 : 1, 2);
  path("M-258 -120 L167 -127 L192 -158 L296 -142 L227 4 L-229 -4 Z", plate, ink, 6);
  path("M165 -124 L192 -158 L296 -142 L227 4 L131 -7Z", shadow, ink, 5);
  for (let i = 0; i < 5; i++)
    lines(
      [
        [198 + i * 19, -144 + i * 2],
        [153 + i * 18, -13],
      ],
      plate,
      9,
    );
  for (let i = 0; i < 6; i++) {
    let a = -224 + i * 65;
    lines(
      [
        [a, -114],
        [a + 7, -10],
      ],
      shadow,
      6,
    );
    for (let j = 0; j < 3; j++) oval(a + 4, -101 + 34 * j, 2.4, 2.4, ink);
  }
  lines(
    [
      [-255, -117],
      [161, -124],
    ],
    "#a8bec1",
    6,
  );
  box(-244, -94, 344, 5, 1, shadow);
  title("L  " + (3 + id) + "  " + (1 + id), 16, -59, 36, night ? "#8098a0" : "#d1d1b2", 1, 1);
  for (let i = 0; i < 24; i++) {
    const [a, b, d] = rr[i],
      l = (t * 1.16 + d) % 1;
    oval(
      231 - l * 576,
      5 - 120 * l * (1 - l) * b,
      14 + a * 29,
      4 + b * 14,
      night ? "#bdd6df99" : "#e4f2f2d9",
    );
  }
  end();
}
function landing() {
  let h = 541;
  sky(1, h, 537, 379);
  sea(1, h, 537, 1.18);
  for (let i = 0; i < 8; i++) {
    let [a, b, d] = rr[42 + i];
    ship(a * 1200 - 257 + t * 14, 543 + 70 * b, 0.19 + 0.336 * b, 1);
  }
  smoke(104 + 12 * t, 540, 0.8, 0);
  smoke(597, 519, 0.47, 1.3);
  for (let i = 0; i < 4; i++)
    wings(804 - 176 * t + i * 142, 303 + 51 * i + 12 * si(t + i), 0.38 + i * 0.05, pi + 0.17, "#253747");
  craft(543 + u * 58, 699, 0.51, 1, false, true, 1);
  craft(-89 + u * 53, 648, 0.33, 1, false, true, 2);
  if (u < 1.53) {
    let q = p(0, 1.53, u);
    craft(239 + u * 109, 896, 1.1 + 0.19 * q);
    breakers(943, -1, 0.95, 0.55);
  } else {
    let q = p(1.53, 3.63, u);
    group(360, 1170 + 12 * si(t * 4), 0.03 * si(t * 6), 1 + q * 0.15);
    path("M-660 10L-560 -529 L483 -538 L596 79Z", "#345364", ink, 7);
    soldier(-277, -32, 1.75, "stand", 5, 1, 1, 2);
    soldier(247, -22, 1.87, "stand", 4, 1, 1, 2);
    soldier(-34, 147, 3.01, "stand", 0, 1, 1);
    end();
  }
  group(360, 180 + 9 * co(t * 2), 0, 0.97 + 0.04 * ease(0, 1.3, u));
  title("1944   /   06   /   06", 0, -72, 27, "#ffe3ab", 1, 4);
  text("诺曼底登陆", 0, 29, 110, bone, ink, 12, -0.033);
  end();
}

window.draw = (i) => {
  f = i;
  t = i / 30;
  k = time.findLastIndex((q) => q <= t);
  u = t - time[k];
  r = u / (time[k + 1] - time[k]);
  c.setTransform(S, 0, 0, S, 0, 0);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  if (k === 0) landing();
  else later();
  c.restore();
  finishPass();
  box(0, 936, 720, 344, 0, grad(0, 936, 0, 1280, "#08152600", "#08152645", "#0815269a"));
  sub();
  dissolve();
  if (window.interactive) return;
  return out.toDataURL("image/jpeg", 0.965).split(",")[1];
};

function iron(x1, y1, x2, y2, w, m) {
  let a = [
    [x1, y1],
    [x2, y2],
  ];
  lines(a, ink, w + 4);
  lines(a, m === 0 ? "#4d6976" : "#7a8989", w);
  lines(
    [
      [x1 - 1, y1 - w * 0.25],
      [x2 - 1, y2 - w * 0.25],
    ],
    m === 0 ? "#88b3c5" : "#ffdbad",
    w * 0.15,
  );
}
function span(m, back = 0, small = false) {
  const metal = m === 0 ? "#566f7e" : "#b2b9ab",
    dark = m === 0 ? "#243346" : "#435362";
  group(0, 0);
  if (!small) {
    // bascule bridge rocker, trussed counterweight box and tension arms
    for (let i of [-1, 1]) {
      group(i * 12, -i * 7);
      let a = -211;
      path("M-276 -14L-266 -138L-239 -174L-204 -172L-145 -12Z", dark, ink, 5);
      path("M-258 -37 L-236 -138 L-177 -36 Z", metal, ink, 4);
      iron(-230, -141, 107, -16, 12, m);
      iron(-153, -229, 137, -21, 10, m);
      iron(-219, -174, -120, -218, 12, m);
      iron(-86, -231, 183, -25, 9, m);
      iron(-210, -142, -252, -222, 20, m);
      iron(-214, -142, -193, -221, 13, m);
      path("M-290 -256 L-86 -250 L-91 -179 L-286 -186 Z", dark, ink, 6);
      box(-277, -249, 180, 54, 1, metal, ink, 3);
      for (let j = 0; j < 4; j++) {
        let x = -277 + 45 * j;
        lines(
          [
            [x, -248],
            [x + 22, -198],
            [x + 44, -247],
          ],
          dark,
          6,
        );
        oval(x + 22, -218, 4, 4, dark);
      }
      box(-287, -190, 199, 11, 1, metal, ink, 3);
      oval(-220, -142, 23, 23, dark, ink, 4);
      oval(-220, -142, 12, 12, metal, ink, 4);
      end();
    }
  }
  path("M-258 -30 L-220 -65 L-120 -54 L115 -45 L234 -20 L245 14 L-259 14Z", dark, ink, 4);
  for (let j = 0; j < 16; j++) {
    let x = -244 + j * 30;
    box(x, -23, 25, 29, 1, metal, ink, 2.1);
  }
  end();
}
function rail(y, m, alpha = 1) {
  group(0, y);
  c.globalAlpha = alpha;
  for (let i = -12; i <= 12; i++) {
    let x = i * 40;
    iron(x, 1, x, -41, 4, m);
  }
  iron(-497, -42, 488, -42, 4, m);
  iron(-497, -21, 488, -21, 3, m);
  end();
}
function bridge(x, y, z, m, action = 0, small = false) {
  const night = m === 0;
  const concrete = night ? "#3f566b" : "#aa886c",
    grass = night ? "#344945" : "#7c8141",
    ironCol = night ? "#445866" : "#707c77";
  group(x, y, 0, z);
  for (let d of [-1, 1]) {
    group(0, 0, 0, d, 1);
    path("M191 111L219 22L1000 0 L1000 111Z", grass, ink, 4);
    path("M222 126L229 82L1000 58 L1000 121Z", night ? "#203345" : "#745942", ink, 3);
    box(186, 22, 94, 98, 0, concrete, ink, 4);
    box(179, 34, 107, 16, 1, "#394658", ink, 3);
    for (let i = 0; i < 5; i++)
      lines(
        [
          [192, 56 + i * 12],
          [263, 56 + i * 12],
        ],
        "#1a27464a",
        2,
      );
    end();
  }
  span(m, 1, small);
  rail(-13, m);
  box(-960, -8, 1920, 48, 2, ironCol, ink, 4);
  path("M-873 -11 L910 -11 L910 9 L-873 9Z", night ? "#647f8f" : "#d8b38c");
  if (action === 1) {
    for (let i = 0; i < 9; i++) {
      let xs = 122 - (t - 18.32) * 246 + 112 * i;
      if (abs(xs) < 730) soldier(xs, 0, 0.412 + (i % 3) * 0.02, "run", i, -1, night ? 0 : 1);
    }
  }
  if (action === 2) {
    for (let i = 0; i < 6; i++) soldier(-660 + (t - 45.4) * 204 - i * 114, -2, 0.36, "run", i, 1, 1, 1);
  }
  if (action === 3) {
    for (let i = 0; i < 5; i++) soldier(-350 + ((i * 150 + t * 52) % 710), 2, 0.24, "stand", i, 1, 1);
  }
  // foreground frame
  box(-350, 7, 700, 35, 2, ironCol, ink, 4);
  for (let i = 0; i < 32; i++) {
    let x = -330 + i * 21;
    box(x, 12, 5, 26, 0, night ? "#243749" : "#505867");
    oval(x + 10, 19, 2, 2, "#abb4ac");
    oval(x + 10, 33, 2, 2, "#abb4ac");
  }
  rail(6, m, 0.88);
  iron(-486, 6, 490, 6, 7, m);
  if (!small) {
    iron(-212, -138, -239, 13, 17, m);
    iron(-210, -139, -167, 10, 10, m);
    for (let j = 0; j < 7; j++) oval(-214 - j * 3, -114 + 18 * j, 3, 3, ink);
  }
  for (let i of [-303, 285]) {
    lines(
      [
        [i, -7],
        [i, -103],
        [i + 15, -127],
        [i + 37, -127],
      ],
      ink,
      5,
    );
    box(i + 23, -129, 24, 8, 4, ink);
    if (!night) {
      oval(i + 35, -121, 5, 4, "#fff0ba");
      glow(i + 35, -118, 28, "#ffdf9e9f");
    }
  }
  end();
}
function field(m, h, drift) {
  const night = m === 0;
  for (let i = 0; i < 4; i++) {
    const color = night
      ? ["#354a65", "#2d4355", "#243d4b", "#1b2f38"][i]
      : m === 3
        ? ["#aa6a63", "#7d5758", "#4d4754", "#283747"][i]
        : ["#8d9262", "#64724b", "#465e46", "#354f45"][i];
    c.beginPath();
    c.moveTo(-1090, 1660);
    for (let xx = -1090; xx <= 1840; xx += 22) {
      let v = xx + drift * (i + 1);
      c.lineTo(xx, h + 38 * i - 31 * si(v * 0.006 + i) - 11 * si(v * 0.019 + i * 12));
    }
    c.lineTo(1900, 1630);
    paint(color);
  }
}
function banks(m, z, pan, act = 0, small = false) {
  sky(m, 699, m === 0 ? 515 : 537, m === 0 ? 277 : 341);
  field(m, 501, pan * 0.3);
  village(360 + pan * 0.13, 618, 0.73, m);
  for (let i = 0; i < 25; i++) {
    let [a, b, d] = rr[i + 122];
    tree(i * 57 - 347 + pan * 0.36, 626 + 50 * a, 0.34 + d * 0.51, m === 0, m === 3 && i % 4 === 0);
  }
  sea(m, 671, 503, 0.21, true);
  if (m !== 0) gulls(170, 327, 1);
  // reflection
  c.save();
  c.beginPath();
  c.rect(-400, 690 + 118 * z, 1650, 510);
  c.clip();
  group(360 + pan, 690 + 236 * z, 0, z, -z);
  c.globalAlpha = 0.13;
  span(m, 0, small);
  c.restore();
  c.restore();
  bridge(360 + pan, 690, z, m, act, small);
  for (let i = 0; i < 59; i++) {
    let [a, b, d] = rr[i + 32];
    oval(720 * a, 690 + 119 * z + 314 * b + 4 * si(t * 3 + i), 56 * d + 3, 1.6, "#d9ffff3c");
  }
  for (let d of [-1, 1]) {
    group(360 + d * 465 + pan * 0.68, 1200, 0, d, 1);
    path("M-421 137 Q-178 -151 203 -248 L742 -369 L814 221Z", m === 0 ? "#152732" : "#343d39");
    for (let i = 0; i < 53; i++) {
      let [a, b, d] = rr[22 + i],
        x = -328 + 470 * a,
        y = -80 - x * 0.52 + b * 123;
      lines(
        [
          [x, y],
          [x - 26 * si(2.4 * t + i), y - d * 120],
        ],
        m === 0 ? "#1a2e35" : i % 2 ? "#776b34" : "#434827",
        5,
      );
    }
    end();
  }
}
function marker(x, y, s, txt, col = gold) {
  group(x, y, 0, s);
  oval(0, 0, 11, 11, col, ink, 3);
  oval(0, 0, 20 + 13 * si(t * 4) ** 2, 20 + 13 * si(t * 4) ** 2, null, col, 2);
  lines(
    [
      [0, -18],
      [0, -90],
    ],
    ink,
    6,
  );
  lines(
    [
      [0, -18],
      [0, -90],
    ],
    col,
    3,
  );
  label(txt, 0, -111, 31, col);
  end();
}
function blocked() {
  let q = ease(0, 2.97, u),
    v = ramp(1.51, 1.91, u);
  banks(0, 1.06 + 0.41 * q, 74 + 28 * q);
  rule("任务  /  守住通道", 141);
  if (u < 1.61) {
    let a = pop(time[k] + 0.1);
    if (a > 0) {
      group(360, 310, 0, a);
      text("不准过桥", 0, 0, 82, bone, ink, 10);
      end();
    }
    let endx = 686 - 286 * ramp(0.01, 1.27, u);
    lines(
      [
        [764, 636],
        [endx, 636],
      ],
      ink,
      31,
    );
    lines(
      [
        [764, 636],
        [endx, 636],
      ],
      red2,
      20,
    );
    lines(
      [
        [endx + 17, 596],
        [endx - 31, 636],
        [endx + 17, 674],
      ],
      ink,
      4,
      true,
      red2,
    );
    if (u > 0.61) {
      group(330, 634, 0, pop(time[k] + 0.61));
      for (let d of [-1, 1]) {
        lines(
          [
            [-38, -44 * d],
            [38, 44 * d],
          ],
          ink,
          24,
        );
        lines(
          [
            [-38, -44 * d],
            [38, 44 * d],
          ],
          bone,
          13,
        );
      }
      end();
    }
  } else {
    group(360, 305 + 32 * (1 - v), 0, 0.93 + 0.07 * v);
    text("还得保住桥", 0, 0, 78, gold, ink, 10);
    end();
    soldier(99 + 79 * v, 1211, 1.85, "look", 0, 1, 0);
    group(385, 712, -0.05, 0.5 + 0.55 * v);
    text("?", 0, 0, 156, gold, ink, 14, 0.18);
    end();
  }
}
function clockShot() {
  let q = ease(0, 3.6, u);
  sky(0, 930, -20, 234);
  field(0, 752, u * 3);
  group(365, 583 + q * 23, 0.19 - 0.24 * q, 0.91 + 0.29 * q);
  for (let d of [-1, 1]) {
    group(0, 0, 0, d, 1);
    path("M-12 316 Q104 86 248 122 Q330 152 287 250 L90 483 L-80 507Z", "#504940", ink, 8);
    path("M175 170Q226 140 270 198", null, "#9c794d", 10);
    end();
  }
  oval(0, -284, 54, 59, null, ink, 22);
  oval(0, -288, 54, 59, null, "#e6b460", 10);
  box(-35, -309, 70, 40, 7, "#997641", ink, 6);
  for (let i = 0; i < 8; i++)
    lines(
      [
        [-29 + 8 * i, -302],
        [-29 + 8 * i, -274],
      ],
      "#604234",
      3,
    );
  oval(0, 6, 269, 270, grad(-114, -253, 115, 245, "#f7d78f", "#7e5131", "#e1c27a", "#56402b"), ink, 7);
  oval(0, 0, 248, 248, "#162634", ink, 5);
  oval(0, 0, 231, 231, "#243949", "#b27e52", 3);
  for (let j = 0; j < 60; j++) {
    let a = (j * pi) / 30;
    group(0, 0, a);
    lines(
      [
        [0, -225],
        [0, j % 5 === 0 ? -196 : -215],
      ],
      bone,
      j % 5 === 0 ? 6 : 2,
    );
    end();
    if (j % 5 === 0) title(j ? String(j / 5) : "12", si(a) * 165, -co(a) * 165, 44, "#efe5bb", 1, 0);
  }
  for (let [a, w, len] of [
    [((16 / 60) * pi) / 6, 15, 104],
    [(tau * 16) / 60, 9, 155],
    [(tau * (43 + Math.floor(4 * u) / 4)) / 60, 3, 207],
  ]) {
    group(0, 0, a);
    lines(
      [
        [0, 32],
        [0, -len],
      ],
      ink,
      w + 4,
    );
    lines(
      [
        [0, 32],
        [0, -len],
      ],
      w === 3 ? red2 : gold,
      w,
    );
    end();
  }
  oval(0, 0, 15, 15, bone, ink, 5);
  oval(0, 0, 6, 6, "#926f48");
  path("M-211 -39 Q-192 -184 -58 -212", null, "#bffaff44", 8);
  end();
  rule("法国   /   诺曼底", 127);
  text("1944 年 6 月 6 日", 360, 235, 54, bone, ink, 7);
  if (u > 1.83) {
    let y = pop(time[k] + 1.83);
    group(360, 919, 0, y);
    text("00 : 16", 0, 0, 74, gold, ink, 8);
    end();
  }
}
function fleetNight() {
  sky(0, 444, 482, 282);
  sea(0, 440, 482, 0.7);
  for (let i = 0; i < 12; i++) {
    let [a, b, d] = rr[i];
    ship(-160 + 1040 * a + u * (7 + 12 * d), 446 + b * 117, 0.09 + 0.33 * b, 0);
  }
  for (let i = 0; i < 9; i++) {
    let [a, b, d] = rr[i + 72];
    craft(
      (i % 3) * 430 - 494 + u * 117 + 144 * d,
      657 + 199 * Math.floor(i / 3) + 19 * d,
      0.3 + i * 0.052,
      1,
      true,
      true,
      i,
    );
  }
  for (let i = 0; i < 4; i++)
    wings(-310 + u * 257 + i * 171, 347 - 71 * i, 0.69 + 0.26 * i, -0.21, "#131f33");
  if (u > 1.78) {
    group(360, 262, 0, 0.9 + 0.1 * pop(time[k] + 1.78));
    text("6 个多小时", 0, 0, 91, gold, ink, 12);
    end();
  }
}
function crossing() {
  if (u < 3.4) {
    sky(0, 653, 483, 327, 1);
    field(0, 555, -u * 26);
    village(355 + u * 19, 643, 0.9, 0);
    for (let i = 0; i < 16; i++) tree(-300 + 96 * i + u * 18, 654, 0.65 + rr[i][0] * 0.6, true);
    sea(0, 664, 510, 0.2, true);
    let a = 3.75 - 2.18 * ramp(0.06, 3.2, u);
    bridge(656 - u * 97, 709, a, 0, 1);
    for (let i = 0; i < 8; i++) {
      let [a, b] = rr[i + 63],
        q = (t * 1.4 + i * 1.28) % 4.3;
      if (q < 0.28) glow(161 + a * 452, 510 + 138 * b, 75 * (1 - q / 0.28), "#ffac4eaf");
    }
    label("卡昂运河桥", 360, 195, 38);
    if (u < 1.18) text("不到 10 分钟", 360, 310, 62, gold, ink, 7);
  } else {
    banks(0, 1.05 + 0.13 * r, 33 * si(u * 2), 1, true);
    marker(347, 650, ramp(3.4, 3.74, u), "奥恩河桥");
  }
}
function ask() {
  banks(0, 1.03, 158 - 63 * r);
  soldier(334, 1264, 2.88 + 0.27 * r, "look", 0, 1, 0);
  group(568, 385 + 14 * si(5 * t), 0.13, pop(24.07));
  text("?", 0, 0, 184, gold, ink, 17);
  end();
  rule("两座桥   /   一个难题", 166);
}
function later() {
  [
    landing,
    blocked,
    clockShot,
    fleetNight,
    glider,
    crossing,
    ask,
    northCoast,
    detailMap,
    () => assault(false),
    relief,
    count,
    finale,
  ][k]();
}

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(1100 * S, 850 * S, false);
renderer.setClearColor(0, 0);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(33, 1100 / 850, 0.1, 150);
const craft3 = new T.Group();
scene.add(craft3);
scene.add(new T.HemisphereLight(0xb7e7ff, 0x7790ab, 1.28));
for (const [x, y, z, col, val] of [
  [2, 6, 4, 0xaedbff, 2.7],
  [-6, 2, -6, 0xd7ffff, 3.3],
]) {
  let light = new T.DirectionalLight(col, val);
  light.position.set(x, y, z);
  scene.add(light);
}
const olive = 0x778265,
  night = 0x101723,
  ivory = 0xf3f2dc,
  camogreen = 0x414944;
function solid(geo, color, x = 0, y = 0, z = 0, outline = 0.017) {
  let obj = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.81 }));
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
    obj.add(new T.Mesh(shell, new T.MeshBasicMaterial({ color: night, side: T.BackSide })));
  }
  craft3.add(obj);
  return obj;
}
function ball(x, y, z, sx, sy, sz, col, l = 0.018) {
  let g = new T.SphereGeometry(1, 30, 22);
  g.scale(sx, sy, sz);
  return solid(g, col, x, y, z, l);
}
function beam3(a, b, rad, col) {
  let v = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(v),
    o = solid(new T.CylinderGeometry(rad, rad, d.length(), 12), col, 0, 0, 0, 0.004);
  o.position.copy(v.addScaledVector(d, 0.5));
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  return o;
}
function wing3(pts, thick, col, x, y, z, side = false) {
  let g = new T.ExtrudeGeometry(new T.Shape(pts.map(([a, b]) => new T.Vector2(a, b))), {
    depth: thick,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.021,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.5 * thick);
  if (!side) g.rotateX(-pi / 2);
  let o = solid(g, col, x, y, z, 0);
  o.add(new T.LineSegments(new T.EdgesGeometry(g, 35), new T.LineBasicMaterial({ color: night })));
  return o;
}
const pf = [
  [-4.3, 0.04],
  [-4, 0.2],
  [-3.3, 0.25],
  [-2.2, 0.37],
  [-1.9, 0.44],
  [-1.1, 0.496],
  [-0.84, 0.54],
  [1.65, 0.543],
  [2.1, 0.53],
  [2.4, 0.48],
  [2.69, 0.32],
  [2.75, 0.06],
];
let tube = new T.LatheGeometry(
  pf.map(([x, y]) => new T.Vector2(y, x)),
  60,
);
tube.rotateZ(-pi / 2);
let gl = solid(tube, olive, 0, 0, 0, 0.029);
gl.material.onBeforeCompile = (sh) => {
  sh.vertexShader =
    "varying vec3 pt;\n" +
    sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\npt=position;");
  sh.fragmentShader =
    "varying vec3 pt;\n" +
    sh.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 if(sin(pt.x*4.+pt.y*5.)>.05)diffuseColor.rgb=vec3(.058,.092,.066);
 if(pt.y<-.18)diffuseColor.rgb=vec3(.011,.018,.027);

 if(pt.x> -2.18 && pt.x< -1.21)diffuseColor.rgb=vec3(mod(pt.x+2.18,.388)>.194?.013:.95);
 `,
    );
};
wing3(
  [
    [-4.43, 0.05],
    [-4.2, 1.44],
    [-3.96, 1.54],
    [-3.63, 1.5],
    [-3.23, 0.52],
    [-2.69, 0.08],
  ],
  0.084,
  olive,
  0,
  0,
  0,
  true,
);
for (let d of [-1, 1]) {
  wing3(
    [
      [-1, 0],
      [0.68, 0],
      [0.41, d * 4.98],
      [0.26, d * 5.23],
      [-0.26, d * 5.27],
      [-0.53, d * 4.93],
    ],
    0.094,
    olive,
    0,
    0.447,
    0,
  );
  wing3(
    [
      [-4.26, 0],
      [-3.28, 0],
      [-3.47, d * 1.55],
      [-3.93, d * 1.7],
      [-4.15, d * 1.58],
    ],
    0.054,
    camogreen,
    0,
    0.29,
    0,
  );
  for (let i = 0; i < 5; i++) {
    let a = d * (1.32 + i * 0.235),
      b = a + 0.23 * d,
      lo = -0.99 + 0.095 * abs(a),
      hi = 0.67 - 0.055 * abs(a);
    for (let sy of [-1, 1])
      wing3(
        [
          [lo, a],
          [hi, a],
          [hi, b],
          [lo, b],
        ],
        0.004,
        i % 2 ? night : ivory,
        0,
        0.447 + sy * 0.071,
        0,
      );
  }
  let tipx = -3.92;
  for (let j = 0; j < 3; j++)
    solid(
      new T.BoxGeometry(0.14, 0.424, 0.015),
      [0x9e3228, ivory, 0x143a60][j],
      tipx + 0.14 * j,
      1.04,
      d * 0.069,
      0,
    );
  for (let i = 0; i < 7; i++) {
    ball(1.53 - 0.357 * i, 0.125, 0.523 * d, 0.089, 0.089, 0.031, night, 0.012);
    ball(1.544 - 0.357 * i, 0.128, 0.539 * d, 0.065, 0.06, 0.021, 0x80bdd5, 0);
  }
  for (let [w, col] of [
    [0.29, 0xffc441],
    [0.255, 0x152e50],
    [0.16, ivory],
    [0.098, 0xc73920],
  ]) {
    ball(-2.57, 0.01, (0.342 + (0.29 - w) * 0.27) * d, w, w, 0.029, col, 0.002);
    ball(-0.018, 0.52 + (0.29 - w) * 0.064, 3.94 * d, w, 0.023, w, col, 0);
  }
  beam3([-0.16, -0.22, 0.25 * d], [-0.17, -0.75, 0.58 * d], 0.032, night);
  ball(-0.18, -0.69, 0.588 * d, 0.175, 0.178, 0.06, night);
  ball(-0.18, -0.69, 0.65 * d, 0.09, 0.09, 0.015, 0x8796a4);
  beam3([1.98, -0.36, 0.1 * d], [2.1, -0.7, 0.1 * d], 0.027, night);
}
ball(2.1, -0.708, 0, 0.125, 0.125, 0.067, night);
ball(2.48, 0.08, 0, 0.49, 0.411, 0.475, 0x263d51);
for (let a of [0, 0.72, -0.72, 1.37, -1.37]) {
  for (let i = 0; i < 4; i++) {
    let point = (h) => [2.48 + 0.51 * co(h) * co(a), 0.08 + 0.435 * si(h), 0.5 * si(a) * co(h)];
    beam3(point(i * 0.35), point((i + 1) * 0.35), 0.02, 0x8aaa9a);
  }
}
beam3([2.4, -0.051, -0.43], [2.4, -0.051, 0.43], 0.045, olive);
function glider() {
  let flight = p(0, 3.55, u),
    desc = ease(1.16, 3.7, u),
    touch = p(3.36, 4.61, u),
    theta = 1.006 - 0.93 * ease(0.05, 3.2, u);
  let sca = 0.43 + 0.48 * ramp(0, 1.95, u) - 0.2 * desc;
  let x = 290 + 78 * si(1.45 * u) + 181 * touch,
    y = 514 + 304 * desc - 10 * si(u * 3) + 8 * si(19 * u) * si(pi * touch);
  sky(0, 793 - 112 * desc, 515 - 31 * r, 288, -6);
  field(0, 696 - 42 * desc, u * 103);
  village(861 - u * 182, 743, 0.65, 0);
  for (let i = 0; i < 32; i++) tree(131 * i - 152 - u * 286, 804, 0.71 + rr[i][2] * 0.65, true);
  box(-60, 814, 870, 500, 0, grad(0, 814, 0, 1280, "#506553", "#334842", "#162733"));
  for (let i = 0; i < 113; i++) {
    let [a, b, e] = rr[i];
    oval(
      ((((a * 1200 - u * (213 + 422 * b)) % 1200) + 1200) % 1200) - 200,
      821 + b * 540,
      18 + 86 * e,
      2 + 2 * b,
      "#aec58450",
    );
  }
  oval(x, 870, 161 + 83 * desc, 18 + 21 * desc, "#0e172e88");
  cam.position.set(12.3 * si(theta), 3.9 - 3.51 * desc, 12.3 * co(theta));
  cam.lookAt(-0.61, 0, 0);
  craft3.rotation.x = 0.31 * si(1.36 * u) * (1 - touch);
  craft3.rotation.z = -0.122 + 0.164 * desc;
  renderer.render(scene, cam);
  group(x, y, 0, sca);
  c.drawImage(renderer.domElement, -550, -425, 1100, 850);
  end();
  if (touch > 0)
    for (let i = 0; i < 50; i++) {
      let [q, v, b, g] = rr[i],
        s = (u - 3.36) * 1.11 - b;
      if (s > 0 && s < 1) {
        c.save();
        c.globalAlpha = si(s * pi) * 0.55;
        oval(x - 377 * s - 40 + q * 58, 872 - 64 * v * s, 15 + g * s * 65, 22 + v * 18, "#c6ba90");
        c.restore();
      }
    }
  for (let i = 0; i < 6; i++) {
    tree(-455 + ((1578 * i - u * 737 + 6413) % 1946), 1473, 1.55 + rr[i][2] * 0.68, true);
  }
  label("英军  ·  霍萨滑翔机", 360, 156, 33, bone);
}

const land = "#d9c393",
  landD = "#aa966a",
  ocean = "#39798a",
  cold = "#14658c";
function paper() {
  box(-800, -920, 2700, 3200, 0, grad(0, -160, 380, 1480, "#164060", "#4d97a0", "#34677c"));
  for (let i = 0; i < 240; i++) {
    let [a, b, d] = rr[i];
    oval(a * 960 - 130, b * 1570 - 122, 8 + d * 41, 1.5, "#c3efdc39");
  }
}
function compass(x, y) {
  group(x, y, 0, 0.78);
  oval(0, 0, 46, 46, null, "#122d43cc", 3);
  oval(0, 0, 41, 41, null, "#f0ddae", 1);
  for (let a of [0, pi / 2, pi, -pi / 2]) {
    group(0, 0, a);
    path("M-11 0 L0 -64 L11 0Z", a === 0 ? red2 : bone, ink, 2);
    path("M0 0L0 -64L11 0Z", "#1e39498a");
    end();
  }
  oval(0, 0, 7, 7, gold, ink, 2);
  text("北", 0, -86, 28, bone, ink, 3.5);
  end();
}
function mapLines() {
  for (let i = -5; i < 23; i++) {
    lines(
      [
        [-220, i * 78],
        [1020, i * 78],
      ],
      "#183c5129",
      1,
    );
    lines(
      [
        [i * 78, -240],
        [i * 78, 1650],
      ],
      "#183c5129",
      1,
    );
  }
  for (let i = 0; i < 337; i++) {
    let [a, b, d, e] = rr[i];
    box(815 * a - 44, 1430 * b - 80, 1 + e, 2 + d, 0, i % 2 ? "#ffeec76b" : "#1a2e484d");
  }
}
function northCoast() {
  let q = ease(3.1, 5.5, u);
  group(360 - 18 * q, 645 - 22 * q, 0, 1 + 0.095 * q);
  c.translate(-360, -645);
  paper();
  let reg =
    "M-400 228L0 211L90 232L173 201L217 196L299 229L358 215L410 201L445 229L452 177L537 201L629 167L824 196L1040 153L1040 -386L-400 -386 Z";
  path(reg, land, ink, 5);
  path("M 300 267 L336 243 L399 256 L363 277Z", land, ink, 4);
  const coast =
    "M -488 1023 L-26 920 Q-6 846 -47 734 L-87 612 L-93 457 L-5 480 L27 477 L27 503 L61 544 L78 605 Q91 650 116 678 L155 715 L166 685 L207 679 L289 681 L348 705 L405 702 L443 720 L492 720 L552 742 L621 740 L627 727 L653 732 L692 718 L773 682 L952 548 L1164 552 L1133 1689 L-498 1689Z";
  path(coast, null, "#97c5bb63", 34);
  path(coast, null, "#8cdcd9b3", 18);
  path(coast, land, ink, 5);
  c.save();
  c.clip(new Path2D(coast));
  for (let i = 0; i < 93; i++) {
    let [a, b, d, v] = rr[i];
    group(a * 1150 - 210, 638 + b * 687, 0.6 * v - 0.4);
    box(0, 0, 12 + d * 93, 22 + a * 54, 0, i % 3 ? "#80834827" : "#fbdd9568", landD, 1);
    end();
  }
  for (let i = 0; i < 9; i++) {
    let [a, b, d, v] = rr[100 + i];
    lines(
      [
        [96 + i * 80, 653],
        [75 + i * 80, 855 + b * 61],
        [420, 1129],
      ],
      "#ad783958",
      2.5,
    );
  }
  c.restore();
  mapLines();
  title("英  国", 349, 143, 43, ink, 1, 1);
  compass(624, 318);
  title("法 国 · 诺 曼 底", 352, 925, 38, "#364235", 1, 2);
  const beach = [
    [80, 607, "犹他", 94, 541],
    [237, 680, "奥马哈", 222, 768],
    [386, 706, "黄金", 378, 631],
    [487, 721, "朱诺", 468, 801],
    [584, 742, "剑滩", 581, 650],
  ];
  for (let i = 0; i < 5; i++) {
    let [x, y, s, n, h] = beach[i],
      start = 0.76 + 0.38 * i,
      j = ramp(start, start + 0.59, u);
    if (j === 0) continue;
    let atX = 195 + 73 * i,
      atY = 272 + (i % 2) * 5;
    const X = mix(atX, x, j),
      Y = mix(atY, y - 36, j);
    group(0, 0);
    c.setLineDash([10, 10]);
    c.lineDashOffset = -t * 35;
    lines(
      [
        [atX, atY],
        [X, Y],
      ],
      bone,
      5,
    );
    end();
    group(X, Y, -Math.atan2(x - atX, y - atY - 36), 1);
    path("M-12 -16L0 16L12 -16Z", bone);
    end();
    if (j > 0.45) {
      group(x, y, 0, ramp(0.45, 1, j));
      oval(0, 0, 13, 13, gold, ink, 4);
      end();
      lines(
        [
          [x, y],
          [n, h],
        ],
        ink,
        2.4,
      );
      label(s, n, h, i === 1 ? 29 : 30, i === 4 && u > 3.46 ? gold : bone);
    }
    if (i === 4 && u > 3.36) {
      let h1 = ((u - 3.36) * 1.4) % 1;
      c.save();
      c.globalAlpha = 1 - h1;
      oval(x, y, 18 + 37 * h1, 18 + 37 * h1, null, "#ffdf5a", 7);
      c.restore();
      oval(x, y, 18, 18, gold, ink, 4);
    }
  }
  box(208, 346, 302, 47, 4, "#32768a");
  title("英 吉 利 海 峡", 359, 371, 30, "#d3efe1", 1, 3);
  end();
}
function route(pts, frac, col) {
  let i = 0,
    q = frac * (pts.length - 1);
  for (i = 0; i < q; i++) {
    let [x, y] = pts[i],
      [X, Y] = pts[i + 1];
    let tx = mix(x, X, min(1, q - i)),
      ty = mix(y, Y, min(1, q - i));
    lines(
      [
        [x, y],
        [tx, ty],
      ],
      ink,
      21,
    );
    lines(
      [
        [x, y],
        [tx, ty],
      ],
      col,
      14,
    );
    if (i + 1 >= q) {
      group(tx, ty, Math.atan2(Y - y, X - x));
      path("M-11 -25L22 0L-11 25 Z", col, ink, 4);
      end();
    }
  }
}
function detailMap() {
  let a = ease(0.05, 1.5, u);
  group(360, 628, 0, 1 + 0.074 * r);
  c.translate(-360, -628);
  paper();
  const coast =
    "M -364 253 Q-126 277 107 351 L351 381 L474 425 L520 436 Q564 365 781 397 L1044 372 L1021 1664 L-365 1664Z";
  path(coast, null, "#acd1b5", 21);
  path(coast, land, ink, 4);
  c.save();
  c.clip(new Path2D(coast));
  for (let i = 0; i < 126; i++) {
    let [x, y, z, d] = rr[i];
    group(x * 1220 - 226, 316 + y * 991, 0.84 * z - 0.38);
    box(0, 0, 23 + d * 71, 39 + z * 50, 0, i % 3 ? "#a9a86c69" : "#b2814971", "#90764477", 1.5);
    if (i % 7 === 0) for (let j = 0; j < 7; j++) oval(j * 9, 7, 6, 8, "#65753a");
    end();
  }
  c.restore();
  const canal = "M409 395 L170 1174",
    river = "M523 420Q461 517 529 605Q556 672 467 764Q425 817 515 923T504 1189";
  for (let [v, g] of [
    [canal, 34],
    [river, 56],
  ]) {
    path(v, null, "#5f725c", g + 9);
    path(v, null, "#eddcaa", g + 5);
    path(v, null, "#387993", g);
    c.save();
    c.setLineDash([29, 26]);
    c.lineDashOffset = t * 16;
    path(v, null, "#81bebf", 2.7);
    c.restore();
  }
  mapLines();
  lines(
    [
      [-40, 723],
      [147, 703],
      [315, 711],
      [542, 709],
      [840, 686],
    ],
    "#76533d",
    14,
  );
  lines(
    [
      [-40, 723],
      [147, 703],
      [315, 711],
      [542, 709],
      [840, 686],
    ],
    "#f6edc7",
    9,
  );
  for (let [x, y] of [
    [294, 711],
    [505, 710],
  ]) {
    group(x, y, -0.01);
    box(-60, -17, 120, 34, 2, "#7e8583", ink, 4);
    for (let i = 0; i < 10; i++)
      lines(
        [
          [-54 + i * 12, -16],
          [-54 + i * 12, 16],
        ],
        ink,
        1,
      );
    for (let d of [-1, 1])
      lines(
        [
          [-60, d * 17],
          [60, d * 17],
        ],
        ink,
        5,
      );
    if (a > 0) {
      group(0, 0, 0, a);
      oval(0, 0, 33, 33, "#d04d36", ink, 4);
      for (let d of [-1, 1])
        lines(
          [
            [-14, 14 * d],
            [14, -14 * d],
          ],
          bone,
          8,
        );
      end();
    }
    end();
  }
  label("卡昂运河", 267, 910, 28);
  label("奥恩河", 485, 910, 28);
  label("剑滩", 142, 277, 42, gold);
  path("M42 328 L235 364", null, ink, 21);
  path("M42 328 L235 364", null, gold, 13);
  compass(584, 232);
  if (u > 1.44) {
    route(
      [
        [789, 608],
        [660, 637],
        [621, 705],
        [565, 707],
      ],
      ramp(1.44, 2.71, u),
      red2,
    );
    label("德军", 599, 542, 33, "#ff9763");
  }
  if (u > 2.98) {
    route(
      [
        [145, 368],
        [124, 525],
        [166, 697],
        [226, 707],
      ],
      ramp(3, 4.45, u),
      "#59f7fa",
    );
    label("盟军援兵", 179, 513, 33, "#afffff");
  }
  end();
  group(360, 122);
  box(-150, -30, 300, 60, 2, "#192c3d");
  title("假如桥被炸断", 0, 0, 32, gold, 1, 3);
  end();
}

function hedgehog(x, y, z, a = 0) {
  group(x, y, a, z);
  oval(0, -1, 87, 8, "#322c3855");
  for (let angle of [-1.12, 0.91, -0.41]) {
    group(0, -64, angle);
    box(-11, -98, 22, 187, 0, "#5e5041", ink, 5);
    box(-8, -96, 8, 181, 0, "#9c7551");
    for (let i = -3; i <= 3; i++) oval(4, i * 25, 2, 3, ink);
    end();
  }
  path("M-31 -87L36 -68L24 -37L-15 -37Z", "#51413c", ink, 4);
  for (let i of [-1, 1]) oval(i * 15, -62, 4, 4, "#d3a679");
  end();
}
function plume(x, y, z, age) {
  if (age < 0 || age > 2.8) return;
  group(x, y, 0, z);
  let boom = ramp(0, 0.2, age),
    q = p(0, 1.9, age);
  c.globalAlpha = 1 - ease(0.24, 0.72, age);
  glow(0, 0, 417 * boom + 1, "#ff9328da");
  for (let i = 0; i < 15; i++) {
    let [a, b, d, g] = rr[122 + i];
    group(0, 0, (a - 0.5) * 2.7, boom);
    path("M-16 0 Q-24 -51 -3 -" + (95 + b * 174) + " L19 0Z", i % 2 ? "#ffb131" : "#ffe4a4");
    end();
  }
  for (let i = 0; i < 42; i++) {
    let [a, b, d, g] = rr[34 + i];
    c.globalAlpha = boom * (1 - ease(0.44, 2.8, age)) * (0.55 + 0.43 * d);
    let x = (a - 0.5) * 264 * min(age, 1.5) - 58 * age,
      y = -b * 191 * min(0.25 + age, 2.3) - 45 * age;
    oval(x, y, (23 + 19 * d + q * 51) * boom, (23 + 31 * g + q * 46) * boom, i % 3 ? "#484359" : "#7f6359");
  }
  for (let i = 0; i < 53; i++) {
    const [a, b, d, g] = rr[50 + i];
    let dx = (a - 0.5) * age * 551,
      dy = -b * age * 709 + age * age * 397;
    if (dy > 0) continue;
    c.globalAlpha = 1;
    lines(
      [
        [dx, dy],
        [dx * 1.05, dy + 5],
      ],
      i % 2 ? ink : "#ffc963",
      2 + 4 * d,
    );
  }
  end();
}
function assault(east = false) {
  let a = u;
  const horizon = 510 + 24 * si(a * 0.7),
    m = east ? 2 : 1;
  const x = c.save();
  if (!east && a > 2.86) c.translate(3.3 * si(t * 61), 4.5 * si(t * 57));
  sky(m, horizon, east ? 173 : 478, 367);
  sea(m, horizon, 478, 1.16);
  for (let i = 0; i < 12; i++) {
    let [w, b, d] = rr[14 + i];
    ship(w * 1318 - 306 - a * (18 + b * 10), horizon + 64 * b, 0.14 + 0.21 * b, m);
  }
  for (let i = 0; i < 5; i++)
    wings(834 - 229 * a + i * 154, 252 + i * 28 + si(a) * 11, 0.39 + i * 0.085, 3.2, "#363844");
  smoke(133 - 18 * a, horizon, 0.74, 1.21);
  smoke(668 - 24 * a, horizon + 0.12, 0.49);
  for (let i = 0; i < 3; i++)
    craft(-173 + 475 * i + 37 * a, 618 + (i % 2) * 38, 0.52 + i * 0.034, 1, false, true, i);
  if (!east && a < 1.32) {
    craft(-170 + 330 * a, 894, 1.01, 1, false, true, 2);
    breakers(890, -1, 1);
    group(360, 249, 0, 1 - 0.05 * co(4 * t));
    text("06 : 30", 0, 0, 112, bone, ink, 10);
    end();
    rule("6 月 6 日   /   清晨", 118);
    c.restore();
    return;
  }
  const travel = 224 * (east ? a : a - 1.32);
  box(-77, 773, 917, 670, 0, grad(0, 773, 107, 1297, "#9fa9a0", "#dbb581", "#a27755", "#674338"));
  for (let i = 0; i < 106; i++) {
    let [a, b, d, e] = rr[i],
      x = ((((a * 1260 - travel * (0.45 + b * 0.64)) % 1260) + 1260) % 1260) - 270,
      y = 779 + b * 576;
    oval(x, y, 1 + 49 * e, 1 + d * 3, i % 3 ? "#59474474" : "#ffda939b");
  }
  breakers(760, -1, 0.75, 0.97);
  if (!east) {
    for (let i = 0; i < 6; i++)
      hedgehog(23 + i * 281 - travel * 0.44, 781, 0.6 + (i % 2) * 0.12, -0.38 + 0.71 * rr[i][1]);
    plume(484 - (a - 2.83) * 38, 742, 1.06, a - 2.83);
    plume(123 - (a - 4.2) * 40, 708, 0.98, a - 4.2);
    for (let i = 0; i < 4; i++) spray(90 + 169 * i, 690, 0.72, time[k] + 1.05 + i * 0.77);
  }
  for (let i = 0; i < 8; i++) {
    let x = 93 + i * 182 + a * 42 - 333;
    soldier(x, 807 + 37 * (i % 2), 0.46 + 0.064 * (i % 3), "run", i, 1, 1, east ? 1 : 2);
    if (a < 3.46) spray(x, 811 + 37 * (i % 2), 0.191, time[k] + 0.47 * (i % 7));
  }
  for (let i = 0; i < 4; i++) {
    let x = 182 + i * 268 + a * 113 - 439;
    oval(x, 945 + 30 * (i % 2), 127, 16, "#26263978");
    soldier(x, 945 + 30 * (i % 2), 1.08 + 0.12 * (i % 2), "run", i + 1, 1, 1, east ? 1 : 2);
  }
  if (!east && a > 2.92)
    for (let i = 0; i < 8; i++) {
      let b = (a * 0.99 + i * 0.124) % 1,
        x = 1120 - b * 3560;
      if (x > -150 && x < 880)
        lines(
          [
            [x, 645 + 26 * i],
            [x + 97, 630 + 26 * i],
          ],
          "#ffeb90",
          5,
        );
    }
  let X = east ? 35 + a * 171 : -485 + a * 270;
  oval(X, 1237, 208, 24, "#39343977");
  if (east || a > 1.34) soldier(X, 1244, 2.12, "run", 0, 1, 1, east ? 1 : 2);
  if (!east) {
    for (let i = 0; i < 4; i++) hedgehog(-243 + i * 806 - travel * 1.73, 1209, 1.9, 0.205);
    label("美军   /   奥马哈海滩", 360, 147, 35);
  } else label("英军突击队   /   剑滩", 360, 147, 35);
  c.restore();
}
function relief() {
  if (u < 2.55) assault(true);
  else {
    let j = ramp(2.55, 4.47, u);
    banks(2, 0.88 + 0.25 * j, 142 - 36 * j, 2);
    path("M-100 1211Q76 851 849 971L898 1431L-92 1448 Z", "#576339");
    for (let i = 0; i < 70; i++) {
      let [x, y, d] = rr[94 + i];
      lines(
        [
          [x * 770, 1071 + y * 243],
          [x * 770 + d * 14, 1041 + y * 246],
        ],
        "#adad5b",
        4,
      );
    }
    if (u < 4.05) label("卡昂运河桥", 360, 155, 39);
    let xa = -222 + 431 * j,
      xb = 635 - 109 * j;
    for (let w of [xa, xb]) oval(w, 1169, 141, 24, "#21292d70");
    soldier(xb, 1169, 1.65, j < 0.91 ? "wave" : "rest", 0, -1, 1);
    soldier(xa, 1169, 1.72, j < 0.872 ? "run" : "rest", 4, 1, 1, 1);
    if (u > 4.14) {
      for (let i = -1; i <= 1; i++) {
        let d = pop(time[k] + 4.14);
        group(368, 689, -0.54 * i, d);
        lines(
          [
            [0, -53],
            [1, -99],
          ],
          ink,
          18,
        );
        lines(
          [
            [0, -53],
            [1, -99],
          ],
          gold,
          11,
        );
        end();
      }
    }
  }
}
function paratrooper(x, y, z, phase) {
  group(x, y, 0.09 * si(2 * t + phase), z);
  for (let i = -4; i <= 4; i++)
    lines(
      [
        [i * 24, 0],
        [i * 2, 109],
      ],
      "#27293c",
      2,
    );
  path(
    "M-96 1 Q-95 -94 0 -91 Q92 -94 96 1 Q69 -12 50 2 Q30 -12 0 2 Q-18 -12 -47 2 Q-73 -12 -96 1Z",
    "#f1d8a3",
    ink,
    4,
  );
  path("M-48 1Q-49 -78 0 -91Q-9 -71 -12 -5Z M51 0Q46 -66 0 -91Q76 -83 82 -5Z", "#c19768");
  for (let i = -3; i <= 3; i++) path("M" + i * 24 + " 0 Q" + i * 23 + " -74 0 -91", null, "#624c3d", 1.9);
  soldier(0, 163, 0.24, "stand", phase, 1, 1, 2);
  end();
}
function count() {
  sky(3, 691, 479, 434);
  sea(3, 664, 479, 0.75);
  for (let i = 0; i < 18; i++) {
    let [a, b, d] = rr[i];
    ship(a * 1214 - 270 + u * (9 + 15 * b), 669 + b * 199, 0.18 + 0.5 * b, 3);
  }
  if (u > 2.33)
    for (let i = 0; i < 4; i++)
      wings(1222 - (u - 2.36) * 476 - i * 170, 120 + 89 * i, 0.59 + 0.34 * i, 3.09, "#253044");
  for (let i = 0; i < 7; i++) {
    let [a, b] = rr[27 + i];
    let x = 1197 - i * 237 + u * 48,
      y = -314 + u * 133 + 231 * b;
    if (y < 674) paratrooper(x, y, 0.37 + a * 0.37, i);
  }
  for (let i = 0; i < 3; i++)
    craft(-326 + 447 * i + 51 * u, 885 + i * 122, 0.66 + 0.42 * i, 1, false, true, i);
  if (u > 0.82) {
    let d = ramp(0.82, 1.5, u);
    group(360, 464 + 51 * (1 - d), 0, 0.8 + 0.2 * d);
    c.globalAlpha = d;
    text("约 15.6 万人", 0, 0, 92, gold, ink, 11, -0.027);
    text("海上登陆 ＋ 空降", 0, 102, 40, bone, ink, 5);
    end();
  }
}
function finale() {
  let q = ease(0.08, 5.68, u);
  banks(3, 1.33 - 0.51 * q, 140 - 95 * q, 0);
  for (let i = 0; i < 5; i++) {
    let [a, b, v] = rr[i + 90];
    tree(-243 + 43 * i - 57 * q, 1150, 1.05 + b, false, true);
  }
  for (let i = 0; i < 65; i++) {
    let [a, b, d, v] = rr[i];
    let x = ((a * 1160 + 35 * u) % 1160) - 160,
      y = 714 + b * 610 + 9 * si(2 * t + i);
    oval(x, y, 2 + d * 4, 1.2 + d * 2, "#ffd076ad", null, 1, t * 2 + i);
  }
  if (u < 3.64) {
    rule("1944   /   06   /   26", 153, bone);
  } else {
    const d = ramp(3.64, 4.16, u);
    group(360, 264 + 34 * (1 - d));
    c.globalAlpha = d;
    title("P E G A S U S   B R I D G E", 0, -98, 22, "#ffe5ad", 1, 1);
    text("飞 马 桥", 0, 12, 112, bone, ink, 11);
    end();
    group(360, 1034 + 18 * (1 - d));
    c.globalAlpha = d;
    text("飞马是英军空降部队的徽记", 0, 8, 39, bone, ink, 4);
    lines(
      [
        [-81, 59],
        [81, 59],
      ],
      gold,
      3,
    );
    end();
  }
}

const edges = c.createRadialGradient(360, 565, 231, 360, 552, 833);
edges.addColorStop(0, "#14122500");
edges.addColorStop(0.57, "#18162906");
edges.addColorStop(1, "#10162c73");
function finishPass() {
  if (![7, 8].includes(k)) {
    box(0, 0, 720, 1280, 0, edges);
    for (let i = 0; i < 43; i++) {
      let [a, b, d, e, v] = rr[222 + i],
        x = ((((a * 960 - t * 18 * d - 4 * t) % 960) + 960) % 960) - 100,
        y = ((b * 1410 + v * t * 9) % 1410) - 80;
      oval(x, y, 1.8 * e, 0.87 + 1.61 * d, k > 8 ? "#ffdf8c6f" : "#e8fecf5c");
    }
  }
}
function dissolve() {
  const a =
    ([2, 4, 7, 9, 11, 12].includes(k) ? (1 - p(0, 0.135, u)) * 0.66 : 0) +
    ([1, 3, 6, 8, 10, 11].includes(k) ? p(time[k + 1] - 0.133, time[k + 1], t) * 0.68 : 0);
  if (a > 0) {
    c.save();
    c.globalAlpha = a;
    box(-5, -5, 730, 1290, 0, "#0f1929");
    c.restore();
  }
  if (t > 59.63) {
    c.save();
    c.globalAlpha = ease(59.63, 60);
    box(-5, -5, 730, 1290, 0, "#101828");
    c.restore();
  }
}
