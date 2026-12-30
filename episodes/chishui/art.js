import episode from "./episode.json";
import * as T from "three";
import { spring, interpolate } from "remotion";
const W = 720,
  H = 1280,
  S = window.S,
  out = document.querySelector("#film");
out.width = W * S;
out.height = H * S;
let c = out.getContext("2d", { alpha: false });
const pi = Math.PI,
  tau = pi * 2,
  si = Math.sin,
  co = Math.cos,
  pow = Math.pow,
  abs = Math.abs,
  min = Math.min,
  max = Math.max,
  ink = "#1c1721",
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
  B = 60 / 144,
  gold = "#ffd477",
  bone = "#fff4dc",
  ver = "#e92919",
  wine = "#70201d",
  teal = "#254258";
let k, u, r, beat;
const captions = [
  [
    [0, "四十万大军", "四十万"],
    [1.51, "围追堵截！", "围追堵截"],
  ],
  [
    [0, "三万多中央红军", "三万多"],
    [1.57, "往哪儿走？", "走"],
  ],
  [
    [0, "1935 年 1 月"],
    [1.47, "土城激战", "土城"],
    [2.38, "川军增援不断", "增援不断"],
  ],
  [
    [0, ""],
    [1.38, "撤出土城", "土城"],
    [2.56, "向西！", "向西"],
    [3.44, "转入川南", "川南"],
  ],
  [
    [0, "追兵一路压向川滇边界", "川滇边界"],
    [2.46, "红军突然掉头", "掉头"],
    [3.9, "杀了个回马枪！", "回马枪"],
  ],
  [
    [0, ""],
    [1.36, "重返黔北！", "黔北"],
  ],
  [
    [0, "短短五天", "五天"],
    [1.06, "取桐梓", "桐梓"],
    [1.99, "夺娄山关", "娄山关"],
    [2.98, "再占遵义！", "遵义"],
  ],
  [
    [0, "三月"],
    [0.87, "包围圈再次收紧", "收紧"],
  ],
  [
    [0, ""],
    [1.46, "这一次"],
    [2.5, "偏要让对手看见！", "看见"],
  ],
  [
    [0, "红军从茅台西渡", "茅台"],
    [1.71, "摆出北渡长江的架势", "北渡长江"],
  ],
  [
    [0, "国民党军重兵扑向川南", "川南"],
    [2.42, "可就在这时……"],
  ],
  [
    [0, "一支部队继续向西", "向西"],
    [2.04, "主力却趁着夜色", "主力"],
    [3.57, "悄悄折返", "折返"],
  ],
  [
    [0, ""],
    [1.45, "连夜东渡", "东渡"],
    [2.48, "直插敌军空隙！", "空隙"],
  ],
  [
    [0, "南渡乌江", "乌江"],
    [1.1, "逼近贵阳", "贵阳"],
    [2.1, "挥师云南", "云南"],
    [3.19, "巧渡金沙江！", "金沙江"],
  ],
  [
    [0, "三万多人", "三万多"],
    [1.14, "硬是从四十万大军的", "四十万"],
    [2.43, "围堵中"],
    [3.1, "闯出了一条生路！", "生路"],
  ],
  [
    [0, "这"],
    [0.87, "就是"],
    [1.19, ""],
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
  group(360, 1067 + 16 * (1 - j), 0, 0.965 + 0.035 * j);
  let z = min(71, 606 / line.length),
    arr = key ? line.split(key) : [line];
  c.font = "1000 " + z + 'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const seg = key ? [arr[0], key, arr[1]] : [line],
    wid = seg.map((s) => c.measureText(s).width);
  let pos = -wid.reduce((a, b) => a + b) / 2;
  for (let i = 0; i < seg.length; i++) {
    if (seg[i]) text(seg[i], pos + wid[i] / 2, 0, z, i === 1 ? gold : "#fffcee", "#1c1620", 7.3);
    pos += wid[i];
  }
  end();
}
function randoms(n, s) {
  let a = seed(s);
  return Array.from({ length: n }, () => Array.from({ length: 7 }, a));
}
const rr = randoms(350, 77);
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

const mod = (x, v = 1) => ((x % v) + v) % v,
  pulse = (b = 1) => Math.exp(-mod(t / B, b) * 6);
function five(x, y, sz, col, line, rot = 0) {
  let pts = [];
  for (let i = 0; i < 10; i++) {
    let r = sz * (i % 2 ? 0.445 : 1),
      ang = (pi * i) / 5 + rot;
    pts.push([x + r * si(ang), y - r * co(ang)]);
  }
  lines(pts, line, sz * 0.092, true, col);
}
function inkmark(x, y, w, h, color, slant = -0.09) {
  group(x, y, slant, w / 600, h / 128);
  path(
    "M-299 -30 L-188 -56 L-239 -61 L146 -57 L304 -51 L258 -32 L317 -29 L291 -8 L283 15 L239 18 L284 28 L211 41 L266 44 L161 55 L-99 49 L-315 59 L-264 32 L-300 38 L-262 8 L-315 8 L-283 -12 Z",
    color,
  );
  for (let i = 0; i < 45; i++) {
    let [a, b, h, l] = rr[i + 118],
      d = i % 2 ? 1 : -1;
    oval(d * (206 + a * 117), 60 - 122 * b, 3 + 36 * h, 1.2 + l * 1.45, color, null, 1, -0.072);
    if (i % 3 === 0) oval(d * (275 + a * 84), 65 - 163 * b, 1.7 + 3 * l, 1.2 + 4 * l, color);
  }
  end();
}
function brush(s, x, y, z, col = bone, a = 0, maxw = 685, shadow = true) {
  group(x, y, a);
  c.font = z + "px MSBrush, KaiTi";
  c.textAlign = "center";
  c.textBaseline = "middle";
  let width = c.measureText(s).width;
  c.scale(min(1, maxw / width), 1.05);
  if (shadow) {
    c.fillStyle = "#201622";
    c.fillText(s, 2, z * 0.09);
    c.lineWidth = z * 0.052;
    c.strokeStyle = "#281821";
    c.strokeText(s, 0, z * 0.066);
  }
  c.fillStyle = col;
  c.fillText(s, 0, z * 0.04);
  c.lineWidth = z * 0.012;
  c.strokeStyle = col;
  c.strokeText(s, 0, z * 0.04);
  end();
}
function tag(s, x = 360, y = 131, z = 31, bg = "#1d1a21", col = bone) {
  let w = Array.from(s).reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? z : z * 0.63), 0) + z * 1.57;
  inkmark(x, y, w, z * 1.97, bg, -0.015);
  title(s, x, y, z, col, 1, 1);
}
function stamp(s, x, y, d = 1) {
  group(x, y, -0.075, d);
  box(-27, -54, 54, 108, 5, "#b51f14", "#f5dfab", 2.8);
  for (let i = 0; i < 2; i++) brush(s[i], 0, -24 + 48 * i, 44, bone, 0, 48, false);
  end();
}
function glows(x, y, w, color, n = 25) {
  group(x, y);
  for (let i = 0; i < n; i++) {
    let [a, b, q, d] = rr[i],
      x = w * a * 0.9,
      y = 1.1 + 2 * b;
    group(0, 0, q * tau);
    lines(
      [
        [x * 0.8, 0],
        [x, 0],
      ],
      color,
      y,
    );
    end();
  }
  end();
}
function sparks(v = 1, cold = false) {
  for (let i = 0; i < 93; i++) {
    let [a, b, d, e, g, w] = rr[i + 50],
      x = mod(a * 1892 - (40 + e * 187) * t * v, 1490) - 333,
      y = mod(b * 1690 - t * (64 + 117 * d), 1580) - 140;
    c.save();
    c.globalAlpha = 0.35 + 0.6 * si(t * 3 + w * 23) ** 2;
    oval(x, y, 1 + 10 * d * g, 1 + 1.9 * g, cold ? "#c1e9ff" : "#ffb64c", null, 0, 0.25 + si(i + t) * 0.5);
    if (i % 7 === 0) glow(x, y, 10, cold ? "#91dcff5e" : "#ff771c66");
    c.restore();
  }
}
function streaks(strength, ang = 0) {
  if (strength < 0.002) return;
  group(360, 617, ang);
  c.globalAlpha = min(0.72, strength);
  for (let i = 0; i < 56; i++) {
    let [a, b, d, w, g] = rr[i];
    let an = a * tau,
      dx = si(an),
      dy = co(an),
      v = 425 + mod(b * 880 + t * 2244, 490);
    group(0, 0, an, 1, 1.4);
    lines(
      [
        [v, 0],
        [v - 53 - 132 * d, 0],
      ],
      i % 3 ? "#fff5cf8a" : "#23142a57",
      0.7 + 3 * w,
    );
    end();
  }
  end();
}
function groundPine(x, y, z, col) {
  group(x, y, 0, z);
  path(
    "M-3 0L-1 -87 L-28 -74 L-6 -104 L-23 -99 L0 -145 L19 -104 L8 -107 L24 -83 L5 -89 L19 -73 L3 -81 L3 -4Z",
    col,
  );
  path("M-31 -31L-15 -51L-24 -51L-1 -88L25 -57L15 -60L35 -36L6 -41L16 -30Z", col);
  end();
}
const skyColors = [
  [
    "#0a1024",
    "#19365b",
    "#617792",
    "#c8bdac",
    "#7496ac",
    "#45617a",
    "#294260",
    "#162944",
    "#121b32",
    "#071328",
  ],
  [
    "#481d28",
    "#b93525",
    "#ff8538",
    "#ffdb8a",
    "#cd704b",
    "#96412e",
    "#662a28",
    "#3e2026",
    "#2c1b21",
    "#151320",
  ],
  [
    "#265673",
    "#68a1b0",
    "#f4bf88",
    "#ffe4ae",
    "#9fa7a0",
    "#687f80",
    "#39566a",
    "#193c4c",
    "#162634",
    "#091426",
  ],
  [
    "#382432",
    "#b44a37",
    "#f68f58",
    "#ffde94",
    "#e48555",
    "#b7563d",
    "#79362f",
    "#492732",
    "#2e1c26",
    "#171221",
  ],
];
function sky(m = 1, y = 735, sx = 532, sy = 313, r = 100) {
  let A = skyColors[m];
  box(-1390, -1720, 3420, 3800, 0, grad(0, -20, 0, y, A[0], A[1], A[2], A[3]));
  if (!m)
    for (let j = 0; j < 101; j++) {
      let [a, b, g] = rr[j];
      oval(814 * a, 741 * b, 1.3 * g, 1.8 * g, "#e6eeffc4");
    }
  glow(sx, sy, r * 3, m ? "#ffcc7283" : "#b4dfff69");
  glow(sx, sy, r * 1.5, m ? "#fff178aa" : "#ebfaff66");
  oval(sx, sy, r, r, m ? "#fff6c6" : "#d5e7f3");
  for (let j = 0; j < 36; j++) {
    let [a, b, g, d, l] = rr[j + 13],
      x = mod(2168 * a - t * (8 + d * 22), 1874) - 537,
      yc = 26 + (y - 71) * b;
    const col = m ? "#fff0c335" : "#95b6d733";
    group(x, yc, -0.04, 1);
    oval(0, 0, 23 + 189 * g, 1 + 4 * d, col);
    if (j % 2 === 0) {
      path(
        "M-230 0 Q-159 -7 -124 -17 Q-106 -44 -43 -24 Q-3 -50 48 -33 Q84 -9 119 -13 Q163 -11 209 0Z",
        m ? "#ffddaa31" : "#adc8ec20",
      );
    }
    end();
  }
  group(sx, sy);
  for (let i = 0; i < 9; i++) {
    group(0, 0, i * 0.32 + 0.075 * si(t * 0.32));
    path("M0 0L1184 24L1184 -46Z", "#fff3cf0d");
    end();
  }
  end();
}
function mountains(m = 1, h = 530, shift = 0, scale = 1, layerCount = 5) {
  const A = skyColors[m];
  for (let j = 0; j < layerCount; j++) {
    const z = j + 1,
      dx = shift * (0.13 + 0.082 * z * z);
    let y = h + j * 92 * scale;
    const hg = (X) => {
      let a = X + dx + 237 * j + 77;
      return (
        y +
        scale *
          (80 * si(0.008 * a) +
            35 * si(0.0137 * a + 3.4) +
            17 * si(0.037 * a) +
            7 * si(0.066 * a) +
            20 * (1.7 - abs(1.7 - 3.4 * mod(a / 319))))
      );
    };
    const pts = [];
    for (let x = -564; x <= 1512; x += 12) pts.push([x, hg(x)]);
    lines([...pts, [1512, 1710], [-564, 1710]], null, 0, true, A[4 + j]);
    for (let n = 0; n < pts.length - 1; n++) {
      let [x, ht] = pts[n],
        [xx, hh] = pts[n + 1];
      if (ht < hh)
        lines(
          [
            [x, ht],
            [xx, hh],
            [xx - 54, hh + 98],
          ],
          null,
          0,
          true,
          j > 2 ? "#f5b78714" : "#ffffcc1a",
        );
    }
    if (j === 2 || j === 4)
      for (let n = 0; n < 96; n++) {
        let [a, b, q] = rr[117 + n],
          xx = mod(20 * n - dx + 9 * q, 1860) - 544;
        groundPine(xx, hg(xx) + 8, 0.074 + 0.049 * j * q, A[j + 4]);
      }
    if (j < layerCount - 1) {
      for (let n = 0; n < 11; n++) {
        let [a, b] = rr[122 + n + j];
        oval(
          mod(a * 1710 - (15 * t * n) / 11, 1650) - 448,
          y + 22 + 142 * b,
          89 + b * 213,
          1.1 + 5 * b,
          "#fff2d624",
        );
      }
    }
  }
}
function river(m, y, z = 1, flow = 1) {
  const cols = [
    ["#40668a", "#203858", "#0b182e"],
    ["#d47349", "#963b2b", "#461c23"],
    ["#649590", "#226178", "#20334a"],
    ["#f7ab54", "#cb5932", "#5b2430"],
  ][m];
  box(-1160, y, 3200, 1730, 0, grad(0, y, 0, y + 590, ...cols));
  for (let j = 0; j < 225; j++) {
    let [a, b, d, e, g] = rr[j],
      u = b * b,
      w = 4 + d * (23 + 37 * u),
      x = mod(a * 2031 - (45 + u * 370) * flow * t, 2031) - 657;
    let h = y + 3 + u * 896 + si(t * (2 + 2 * d) + j) * 7;
    let col = j % 3 ? "#130e2855" : m === 0 ? "#bbe9fd80" : "#fff2bbab";
    if (j % 7 === 0)
      lines(
        [
          [x - w, h],
          [x + w * 0.34, h - 7 * z],
          [x + w * 0.02, h - 1],
          [x + w * 1.7, h - 3],
        ],
        col,
        1.4 + 2.3 * z,
      );
    else oval(x, h, w, 1.2 + z * 2.3 * b, col);
  }
  for (let j = 0; j < 57; j++) {
    let [a, b, d] = rr[j + 40];
    oval(
      489 + (a - 0.5) * (172 + 257 * b) + 22 * si(t * 4 + j),
      y + 675 * b * b,
      44 * d,
      1 + 3 * a,
      m === 0 ? "#c3e8ff7c" : "#ffed9c91",
    );
  }
}
function smokeTown(x, y, z, night = false) {
  group(x, y, 0, z);
  for (let i = 0; i < 16; i++) {
    const [a, b, d] = rr[i + 132];
    group(114 * i - 899, 0, 0, 0.54 + b * 0.56);
    box(-68, -168, 136, 176, 0, night ? "#324153" : "#c39872", ink, 4);
    for (let j = 0; j < 5; j++) {
      box(-60 + 26 * j, -127, 16, 53, 1, night ? "#a36436" : "#48292a", ink, 2);
    }
    path(
      "M-93 -149 Q-33 -160 -16 -195 L41 -195 Q58 -166 101 -158 L93 -144 L-87 -139 Z",
      night ? "#11192c" : "#392c2c",
      ink,
      3,
    );
    path("M-86 -151 Q-13 -150 -6 -194 M63 -184 L35 -188", null, night ? "#6f8496" : "#ffce89", 3);
    for (let yy of [-138, -67]) box(-68, yy, 136, 9, 0, "#5f2c24", ink, 2);
    box(-32, -47, 64, 49, 0, "#472929", ink, 2);
    end();
  }
  end();
}
function flag(x, y, z, side = 1, tilt = 0, emblem = false) {
  group(x, y, tilt, z * side, z);
  lines(
    [
      [0, -9],
      [0, 493],
    ],
    ink,
    13,
  );
  lines(
    [
      [-1, -10],
      [-1, 493],
    ],
    "#ba7137",
    7,
  );
  path("M-8 0L0 -32L8 0Z", gold, ink, 3);
  const sample = (a, b) => {
    let bend = si(t * 7.4 - a * 7.4 + b * 0.43);
    return [
      -a * 329 + 14 * b * a + 6 * a * si(a * 8 - t * 6),
      3 + b * 191 + (23 * b + 24) * a * bend - 21 * a + 18 * a * si(a * 14 + 2 * b - 9 * t),
    ];
  };
  const count = 62;
  for (let i = 0; i < count; i++) {
    const a = i / count,
      b = (i + 1) / count,
      light = 0.55 + 0.41 * co(a * 7.4 - t * 7.4),
      color =
        "rgb(" +
        Math.round(154 + 101 * light) +
        "," +
        Math.round(14 + 35 * light) +
        "," +
        Math.round(18 + 13 * light) +
        ")";
    lines([sample(a, 0), sample(b, 0), sample(b, 1), sample(a, 1)], color, 1.65, true, color);
  }
  for (let v of [0, 1])
    lines(
      Array.from({ length: count + 1 }, (_, i) => sample(i / count, v)),
      v ? "#8a1420" : "#ff9050",
      3,
    );
  for (let j = 0; j < 7; j++) {
    let [a, b, w] = rr[j];
    let pts = Array.from({ length: 16 }, (_, i) => sample(a * 0.6 + 0.012 * i, b));
    lines(pts, j % 2 ? "#ffb64b48" : "#9115235e", 2 + 4 * w);
  }
  if (emblem) {
    let pos = sample(0.28, 0.46);
    five(...pos, 46, gold, "#d97527", -0.05 * si(6 * t));
  }
  end();
}

function soldier(x, y, z, mode = "stand", id = 0, dir = 1, light = 1, typ = 0, phase = 0) {
  const run = mode === "run" || mode === "waveRun",
    salute = mode === "wave" || mode === "waveRun",
    look = mode === "look",
    relax = mode === "rest";
  const a = 2 * pi * (t * (run ? 2.4 : 0.83) + id * 0.16) + phase,
    bob = run ? -abs(si(a)) * 11 : si(a) * 2,
    tilt = run ? 0.185 : look ? -0.04 : 0;
  const coat = ["#627e8c", "#73899b", "#4d7082", "#567889"][id % 4],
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
    lines(q1, d === -1 ? "#364652" : "#6e8392", 15);
    lines(
      [
        [X, Y - 28],
        [X, Y - 6],
      ],
      "#a49472",
      13,
    );
    group(X, Y - 7, run ? -0.26 * co(q) : 0);
    box(-11, -22, 22, 20, 3, "#b2a887", ink, 3);
    lines(
      [
        [-9, -19],
        [9, -14],
      ],
      shade,
      3,
    );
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
  box(-74, -22, 58, 25, 11, "#caa97c", ink, 4);
  box(-63, -23, 11, 22, 2, "#474639", ink, 2);
  path("M-27 -23 Q-49 -2 -41 66 Q-22 79 34 70 Q44 1 21 -22Z", coat, ink, 6);
  path("M-29 -22 L20 47 L30 47 L-18 -22Z", "#aa8250", ink, 3);
  path("M-30 -19L-15 6L-6 -1L0 -11L9 4L28 -19Z", "#db2821", ink, 2);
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
  if (!salute && !relax && typ !== 7) {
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
    if (typ === 7) {
      fx = d === 1 ? 91 : -50 - 23 * si(a);
      fy = d === 1 ? -16 : 36 + 19 * si(a);
      ex = d === 1 ? 76 : -64;
      ey = 24;
    }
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
  path("M-59 -7 Q-61 20 -45 24 L-38 -14 L-20 -17 L9 -32L48 -17L67 -4L57 -25Z", "#39272b");
  lines(
    [
      [-40, 22],
      [-31, 18],
    ],
    "#b67452",
    3,
  );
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
  else if (mode === "run" && typ === 3) {
    path("M-13 36Q-9 18 5 18Q14 20 14 37Z", "#6d2921", ink, 4);
    lines(
      [
        [-6, 24],
        [8, 23],
      ],
      bone,
      3,
    );
  } else if (relax || salute) path("M-10 26 Q0 36 10 26", null, ink, 4);
  else path("M-10 30 Q1 24 11 30", null, ink, 4);
  end();

  const capColor = light === 0 ? "#47647a" : coat;
  path("M-69 -24 L-77 -66 L-39 -82 L-4 -91 L55 -76 L74 -54 L67 -17Z", capColor, ink, 6);
  path("M-76 -65Q-47 -51 -24 -57L-10 -88 L-43 -79Z", "#a2b7ba");
  path("M-71 -61 L-65 -24 L-27 -26 L-49 -54Z", "#455972");
  lines(
    [
      [2, -88],
      [5, -48],
    ],
    ink,
    3,
  );
  lines(
    [
      [54, -75],
      [47, -48],
    ],
    ink,
    3,
  );
  path("M-69 -41Q17 -55 70 -44L72 -21L-66 -13Z", light === 0 ? "#698392" : "#8b9fa6", ink, 4);
  path("M-46 -21 Q0 -30 73 -25 L83 -17 Q71 -5 10 -14 L-44 -11Z", "#253649", ink, 4);
  path("M-57 -18 Q18 -34 73 -22", null, light === 0 ? "#9bb5b7" : "#cbd5c2", 4);
  five(12, -47, 24, "#f13221", "#721819");
  lines(
    [
      [5, -54],
      [11, -66],
      [13, -58],
    ],
    "#ffab4b",
    1.8,
  );
  end();
  end();
  end();
}
function floorRock(y, ang, shift = 0, night = 0) {
  group(360, y, ang);
  const pts = [];
  for (let i = -36; i <= 36; i++) {
    let x = i * 27;
    pts.push([x, 5 * si((x + shift) / 44) + 4 * si(x / 18)]);
  }
  lines(
    [...pts, [1134, 990], [-1004, 990]],
    ink,
    4,
    true,
    night ? "#1e2837" : grad(0, 0, 0, 367, "#a25a3e", "#5c3532", "#271b25"),
  );
  lines(pts, night ? "#4d7281" : "#e49b5e", 5);
  for (let i = 0; i < 143; i++) {
    let [a, b, d, w, e] = rr[i];
    let x = mod(1870 * a - shift * (1 + 0.6 * b), 1870) - 916,
      yy = b ** 1.4 * 500 + 12;
    if (i % 3 === 0)
      lines(
        [
          [x - 8, yy],
          [x, yy - 10 * d],
          [x + 21 * d, yy],
          [x - 15, yy],
        ],
        null,
        2,
        true,
        night ? "#405166" : "#563333",
      );
    else oval(x, yy, 34 * d, 1 + 2 * w, i % 2 ? "#130f245e" : "#feeaa52f");
  }
  end();
}
function dust(x, y, z, phase = 0) {
  group(x, y, 0, z);
  for (let i = 0; i < 16; i++) {
    let [a, b, d, g] = rr[i + 10],
      q = mod(1.9 * t + a + phase);
    c.globalAlpha = 0.45 * (1 - q);
    oval(-q * 208 + 10 * b, -q * d * 52 + 6, 4 + 36 * q, 4 + 23 * q, "#e6b078");
  }
  end();
}
function mass(y, side = 1, mode = 1, scroll = 0, z = 0.52, count = 14, color = "#262235") {
  group(360, y, 0, z * side, z);
  for (let i = 0; i < count; i++) {
    let x = mod(i * 118 + scroll, count * 118) - count * 59,
      zz = 1 - 0.17 * rr[i + 30][1];
    group(x, 8 * si(i + t * 6), 0, zz);
    let stride = mode === 0 ? 0 : 29 * co(14 * t + i * 0.7);
    lines(
      [
        [-26 - stride, 0],
        [-16, -117],
        [21, -117],
        [26 + stride, 0],
      ],
      color,
      20,
    );
    box(-47, -166, 94, 108, 26, color);
    oval(0, -196, 53, 48, color);
    path("M-72 -198Q-48 -211 -48 -226Q-49 -249 -14 -258L22 -258 Q51 -250 52 -220L70 -200Z", color);
    lines(
      [
        [-44, -239],
        [-23, -243],
      ],
      "#e0e4eb7a",
      4,
    );
    lines(
      [
        [-21, -65],
        [93, -229],
      ],
      color,
      14,
    );
    lines(
      [
        [91, -212],
        [112, -269],
      ],
      color,
      7,
    );
    if (mode !== 2)
      lines(
        [
          [-19, -191],
          [-1, -185],
          [17, -190],
        ],
        "#edb680",
        3,
      );
    end();
  }
  end();
}
function passage() {
  let close = k === 1;
  sky(1, 773, 540, 354, 141);
  mountains(1, 484, 53 * t);
  if (!close) {
    for (let i = 0; i < 5; i++) smoke(60 + 209 * i, 699, 0.97, Math.sin(i) + 1.6, true);
    for (let i = 0; i < 4; i++) {
      const z = 0.45 + i * 0.253;
      mass(
        648 + i * 123,
        i % 2 === 0 ? 1 : -1,
        1,
        82 * t * z,
        z,
        24,
        ["#65343a", "#4b2a33", "#32222a", "#1c1923"][i],
      );
    }
    group(360, 360, 0, 0.91 + 0.072 * u + 0.17 * (1 - ramp(0, 0.22, u)));
    inkmark(0, 8, 685, 223, "#271923", -0.095);
    brush("40万", -72, -18, 201, gold, -0.08, 413);
    brush("大军", 198, 13, 89, bone, -0.07, 164);
    end();
    if (u > 1.55) {
      let d = ramp(1.55, 1.82, u);
      group(360, 592, 0, 2.15 - 1.15 * d);
      c.globalAlpha = d;
      inkmark(0, 0, 510, 113, "#b31f18", -0.05);
      brush("围追堵截", 0, 0, 101, bone, -0.06);
      end();
    }
    tag("长 征     1 9 3 5", 360, 125, 26);
    streaks(0.54 * pulse(2));
    sparks(1.15);
  } else {
    let q = ease(0.06, 1.33, u),
      z = 5.57 - 2.5 * q + 0.21 * r;
    flag(476 + 130 * q, 374, 1.84, 1, 0.06);
    floorRock(1076, -0.08);
    soldier(49, 1108, 1.79, "stand", 2, 1);
    soldier(679, 1108, 1.81, "stand", 3, 1);
    soldier(314, 620 + z * 219 + 13 * si(7 * t), z, "stand", 0, 1);
    if (u > 0.52) {
      group(360, 211, 0, ramp(0.51, 0.91, u));
      inkmark(0, 8, 563, 134, "#bf2019", -0.05);
      brush("3万多人", 0, 0, 117, bone, -0.06);
      end();
    }
    sparks(1.54);
  }
}
function peaks(m, y, travel, detail = true) {
  mountains(m, y, travel);
  if (detail)
    for (let side of [-1, 1]) {
      group(360, 0, 0, side, 1);
      for (let j = 0; j < 3; j++) {
        group(34 + 84 * j + si((travel + 40 * j) / 182) * 35, y - 223 + j * 129, 0, 0.97 + j * 0.16);
        const color = skyColors[m][6 + j];
        path(
          "M130 903 L172 612 L191 569 L180 399 L219 374 L227 222 L259 176 L267 49 L300 73 L322 0 L377 75 L492 3 L1000 803Z",
          color,
        );
        path(
          "M180 399L218 376L227 222L259 176L266 49L286 93L269 207L244 243L225 434L211 467L190 611Z",
          m ? "#ffa76530" : "#7cb3ce33",
        );
        for (let i = 0; i < 7; i++) {
          let [a, b, w] = rr[j * 7 + i];
          groundPine(275 + i * 18, 91 + 11 * b, 0.2 + 0.52 * a, color);
          lines(
            [
              [254 + 140 * a, 219 + 151 * b],
              [221 + 133 * a, 422 + 179 * b],
            ],
            "#080e262f",
            5 + w * 28,
          );
        }
        end();
      }
      end();
    }
}
function fort(x, y, z, m = 1, name = "遵义") {
  group(x, y, 0, z);
  const roof = (x, y, w) => {
    group(x, y, 0, w, 1);
    path(
      "M-260 -43 Q-219 -4 -135 -32 L-112 -60 Q0 -51 115 -60 L134 -33 Q221 -8 260 -43 L212 6 L-201 6Z",
      "#352533",
      ink,
      5,
    );
    path("M-258 -44Q-216 -6 -135 -34 L-112 -60Q0 -51 115 -60L134 -33Q221 -8 260 -44", null, "#ffb557", 5);
    for (let i = -8; i <= 8; i++) {
      let xx = i * 23;
      lines(
        [
          [xx * 0.63, -49 + 0.22 * abs(xx)],
          [xx, -1],
        ],
        "#705852",
        4,
      );
    }
    for (let side of [-1, 1]) {
      lines(
        [
          [side * 97, -59],
          [side * 124, -66],
          [side * 132, -79],
        ],
        ink,
        4,
      );
      oval(184 * side, 19, 12, 18, "#cf321e", ink, 3);
      lines(
        [
          [184 * side, 29],
          [184 * side, 49],
        ],
        gold,
        3,
      );
    }
    end();
  };
  box(-195, -182, 391, 171, 4, "#a75432", ink, 5);
  for (let i = -4; i <= 4; i++) {
    box(-16 + 40 * i, -157, 32, 73, 0, "#42232a", ink, 3);
    box(40 * i, -144, 10, 38, 0, "#d27342");
  }
  roof(0, -167, 1.02);
  box(-137, -295, 274, 84, 1, "#853f2c", ink, 5);
  for (let i = -3; i <= 3; i++) box(-16 + i * 36, -293, 28, 55, 0, "#291e24");
  roof(0, -288, 0.79);
  box(-950, -42, 1900, 354, 0, grad(0, -33, 0, 296, "#9a6751", "#503438"), ink, 4);
  for (let i = -14; i <= 14; i++) {
    box(-22 + i * 62, -73, 44, 43, 0, "#ab7552", ink, 3);
  }
  for (let i = 0; i < 13; i++)
    for (let j = -12; j <= 11; j++)
      box(j * 57 + (i % 2) * 28, -34 + i * 25, 56, 24, 0, "#af63551a", "#45273477", 1.8);
  path("M-101 323 V107 C-101 -50 101 -50 101 107V323Z", "#211925", ink, 6);
  box(-102, -115, 204, 67, 4, "#433034", gold, 4);
  brush(name, 0, -82, 51, gold, 0, 186, false);
  end();
}
function initialFight() {
  const q = p(0, 1.55, u);
  sky(1, 720, 527, 304);
  mountains(1, 384, t * 20);
  smokeTown(478 + 99 * r, 702, 1.16);
  for (let i = 0; i < 4; i++) smoke(118 + 224 * i, 662, 1.23, i * 0.21);
  floorRock(787, -0.11, u * 313);
  mass(754, -1, 1, u * 164, 0.57);
  plume(563 - 87 * r, 720, 0.94, u - 1.63);
  plume(101, 800, 0.73, u - 2.69);
  for (let i = 0; i < 6; i++) {
    let x = mod(i * 304 - u * 227, 1700) - 450;
    soldier(x, 985 + 0.15 * x, 1.03 + (i % 2) * 0.37, "run", i, -1, 1);
  }
  if (u > 1.43) {
    let x = 1240 - 332 * u;
    dust(x, 1200, 1.75);
    soldier(x, 1260, 2.46, "run", 1, -1, 1, 3);
  }
  tag("黔 北   ·   土 城", 360, 169, 36);
  if (u > 1.55) {
    for (let i = 0; i < 4; i++) {
      let x = mod(i * 352 + u * 1580, 1800) - 430;
      lines(
        [
          [x, 618 - i * 46],
          [x - 91, 652 - i * 46],
        ],
        "#ffea89",
        4,
      );
    }
  }
  sparks(1.74);
}

const shadows = c.createRadialGradient(360, 555, 225, 360, 557, 785);
shadows.addColorStop(0, "#200c2200");
shadows.addColorStop(0.58, "#190c190e");
shadows.addColorStop(1, "#140f23aa");

function render() {
  [
    passage,
    passage,
    initialFight,
    () => cross(1),
    () => mapScene(1),
    () => cross(2),
    passCharge,
    () => mapScene(2),
    () => cross(3),
    () => mapScene(3),
    decoy,
    decoy,
    () => cross(4),
    trek,
    reunion,
    closing,
  ][k]();
}
window.draw = (ii) => {
  f = ii;
  t = ii / 30;
  k = time.findLastIndex((q) => q <= t);
  u = t - time[k];
  r = u / (time[k + 1] - time[k]);
  beat = t / B;
  c.setTransform(S, 0, 0, S, 0, 0);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.save();
  render();
  c.restore();
  box(0, 0, 720, 1280, 0, shadows);
  box(0, 870, 720, 410, 0, grad(0, 870, 0, 1280, "#140f2300", "#100d1832", "#10091898"));
  sub();
  transient();
  if (window.interactive) return;
  return out.toDataURL("image/jpeg", 0.973).split(",")[1];
};

function bearer(x, y, z, d, id = 0, light = 1, run = true) {
  let b = run ? -abs(si(t * tau * 2.4 + id * 0.16)) * 11 : si(t * 5) * 2;
  group(x, y, 0, z * d, z);
  let a = run ? -0.107 + 0.067 * co(t * 10) : 0.043 * si(t * 4);
  flag(94 + 416 * si(a), -164 + b - 416 * co(a), 1, 1, a);
  soldier(0, 0, 1, run ? "run" : "stand", id, 1, light, 7);
  end();
}
const bridgeScene = new T.Scene(),
  camera = new T.PerspectiveCamera(47, 720 / 1280, 0.1, 85),
  wrap = new T.Group();
const render3 = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
render3.setSize(720 * S, 1280 * S, false);
render3.setClearColor(0, 0);
const dome = new T.HemisphereLight(0xfff3cd, 0xe09a7f, 1.56),
  sun3 = new T.DirectionalLight(0xffe3bb, 2.04);
sun3.position.set(-5, 9, -6);
bridgeScene.add(dome, sun3, wrap);
function buildBox(o, x, y, z, w, h, d, color, ang = 0) {
  let geo = new T.BoxGeometry(w, h, d),
    obj = new T.Mesh(geo, new T.MeshLambertMaterial({ color }));
  obj.position.set(x, y, z);
  obj.rotation.z = ang;
  const ed = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: 0x291c24 }));
  obj.add(ed);
  o.add(obj);
  return obj;
}
const modules = [];
for (let j = -7; j <= 7; j++) {
  let o = new T.Group();
  o.position.x = 3.6 * j;
  wrap.add(o);
  modules.push(o);
  const shp = new T.Shape([
    new T.Vector2(-0.72, -1.94),
    new T.Vector2(-0.43, -2.91),
    new T.Vector2(0, -3.43),
    new T.Vector2(0.43, -2.91),
    new T.Vector2(0.72, -1.94),
    new T.Vector2(0.72, 1.94),
    new T.Vector2(0.44, 2.94),
    new T.Vector2(0, 3.44),
    new T.Vector2(-0.44, 2.94),
    new T.Vector2(-0.72, 1.94),
  ]);
  const geo = new T.ExtrudeGeometry(shp, { depth: 0.56, bevelEnabled: false });
  geo.rotateX(-pi / 2);
  let hull = new T.Mesh(geo, new T.MeshLambertMaterial({ color: 0x533327 }));
  hull.position.y = -0.99;
  o.add(hull);
  let edge = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: 0x241825 }));
  hull.add(edge);
  for (let d of [-1, 1]) {
    buildBox(o, 0, -0.32, d * 1.06, 3.55, 0.26, 0.21, 0x6c4028);
    buildBox(o, 0, -0.41, d * 2.17, 1.29, 0.08, 0.27, 0x92552a);
    buildBox(o, 0, -0.19, d * 1.22, 0.116, 1.09, 0.125, 0x86522e);
    buildBox(o, 0, -0.12, d * 1.22, 0.17, 0.11, 0.17, 0xcb9d51);
  }
  for (let n = 0; n < 12; n++)
    buildBox(
      o,
      n * 0.3 - 1.65,
      -0.085 + rr[n + 20][2] * 0.021,
      0,
      0.287,
      0.14,
      2.48 + rr[n][0] * 0.14,
      [0xbb7439, 0xad713c, 0xb27c49, 0x985b33][n % 4],
    );
}
const textureCache = {};
function billboard(id, step, d, m) {
  let tag = [id, step, m === 0].join("_");
  if (textureCache[tag]) return textureCache[tag];
  const canvas = document.createElement("canvas");
  canvas.width = 456;
  canvas.height = 832;
  let cc = c,
    tm = t;
  c = canvas.getContext("2d");
  c.scale(2.6, 2.6);
  c.lineCap = "round";
  c.lineJoin = "round";
  t = step / (16 * 2.4);
  soldier(82, 305, 0.886, "run", id, 1, m === 0 ? 0 : 1, id === 2 ? 3 : 0);
  t = tm;
  c = cc;
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  textureCache[tag] = tex;
  return tex;
}
const troops = [];
for (let j = 0; j < 38; j++) {
  const mapMat = new T.MeshBasicMaterial({
    transparent: true,
    side: T.DoubleSide,
    alphaTest: 0.07,
    depthWrite: false,
  });
  let obj = new T.Mesh(new T.PlaneGeometry(1.275, 2.33), mapMat);
  wrap.add(obj);
  troops.push(obj);
}
const standards = [];
for (let i = 0; i < 5; i++) {
  let pole = buildBox(wrap, 0, 0, 0, 0.044, 3.5, 0.043, 0x754324);
  let g = new T.PlaneGeometry(2.21, 1.25, 29, 5);
  let source = g.attributes.position.array.slice();
  let fl = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ side: T.DoubleSide, color: 0xff241b, emissive: 0x8c0d04 }),
  );
  wrap.add(fl);
  standards.push({ pole, g, source, fl });
}
function march3(m, d, stage) {
  let J = p(0.07, stage === 1 ? 3.88 : 2.5, u),
    sx = 2.78 * u * d;
  dome.color.set(m === 0 ? 0xb5d7ff : 0xfff6eb);
  dome.groundColor.set(m === 0 ? 0x858fbc : 0xe49874);
  sun3.color.set(m === 0 ? 0xaed4ff : 0xffdda1);
  sun3.intensity = m === 0 ? 1.01 : 2.22;
  const A = [0.02, 1.07, 0.86, 0.54, 0.97][stage] - J * (stage === 4 ? 0.92 : 0.55);
  const range = [8, 11, 8, 12.7, 9.4][stage] - J * [0, 4.81, 3, 5, 4.42][stage],
    cx = sx - 4.17 * d;
  camera.position.set(
    cx + d * range * si(A),
    [4, 5.4, 2.86, 5.4, 3.73][stage] - J * [0, 3.31, 1.93, 2.4, 2.02][stage],
    range * co(A),
  );
  camera.lookAt(cx, 0.85 + 0.28 * J, 0);
  camera.rotateZ(0.045 * si(t * 2) + 0.035 * J * d);
  for (let j = 0; j < modules.length; j++) modules[j].position.y = 0.024 * si(t * 6 + j);
  for (let j = 0; j < troops.length; j++) {
    let b = troops[j],
      x = -22 + Math.floor(j / 2) * 2.34 + (j % 2) * 0.83;
    x = mod(x + sx + 22.23, 44.46) - 22.23;
    b.position.set(x, 1.043 + 0.028 * si(t * 6 + x / 3.6), j % 2 ? 0.548 : -0.51);
    b.scale.x = d;
    b.quaternion.copy(camera.quaternion);
    const tex = billboard(j % 3, Math.floor(mod(t * 2.4 + 0.184 * j) * 16), d, m);
    if (!b.material.map) b.material.needsUpdate = true;
    b.material.map = tex;
  }
  for (let i = 0; i < standards.length; i++) {
    const { pole, g, source, fl } = standards[i],
      b = troops[i * 8 + 2];
    pole.position.copy(b.position);
    pole.position.x += 0.4 * d;
    pole.position.z -= 0.07;
    pole.position.y = 1.94;
    fl.position.copy(pole.position);
    fl.position.y = 3.01;
    let va = g.attributes.position;
    for (let j = 0; j < va.count; j++) {
      let a = source[3 * j] + 1.11,
        h = source[3 * j + 1];
      va.setXYZ(
        j,
        -a * d,
        h + 0.095 * a * si(a * 4 - t * 7 + i),
        a * 0.19 * si(4 * a - 7 * t + 2 * i + 0.4 * h),
      );
    }
    va.needsUpdate = true;
    g.computeVertexNormals();
  }
  render3.render(bridgeScene, camera);
  c.drawImage(render3.domElement, 0, 0, 720, 1280);
  if (m === 0) box(0, 0, 720, 1280, 0, "#09294a24");
}
function rafting(x, y, z, d, m, who = 1) {
  group(x, y + 7 * si(t * 7 + x * 0.003), 0.041 * si(t * 5), z * d, z);
  oval(0, 5, 349, 27, "#1021358a");
  path("M-329 -106 L-295 -70 L284 -77 L349 -113 L253 -12 L-276 -12Z", "#68332a", ink, 6);
  for (let n = 0; n < 5; n++) {
    if (n === 2 && who) bearer(-29, -53, 0.824, 1, 0, m, false);
    else soldier(-229 + n * 105, -50, 0.81 + (n % 2) * 0.07, "stand", n + 1, 1, m);
  }
  path(
    "M-348 -112 Q-158 -63 194 -81Q288 -82 348 -115 L284 -20 L236 4 L-228 4 L-305 -23 Z",
    grad(0, -100, 9, 0, "#bc7740", "#704531", "#3f2930"),
    ink,
    7,
  );
  for (let j = 0; j < 3; j++)
    path(
      "M-313 " + (-85 + j * 26) + " Q-92 " + (-39 + j * 22) + " 309 " + (-81 + j * 26),
      null,
      "#3a2222",
      3,
    );
  for (let n = 0; n < 4; n++) {
    group(-215 + n * 147, -62, 0.72 + 0.41 * si(5 * t + n * 0.08));
    box(-6, -50, 12, 249, 4, "#da9760", ink, 4);
    box(-17, 110, 35, 85, 4, "#ac612b", ink, 4);
    end();
  }
  for (let j = 0; j < 80; j++) {
    let [a, b, d, e] = rr[j],
      q = mod(1.5 * t + j * 0.184),
      xx = 344 - a * 647 - 43 * q,
      yy = -6 - 119 * q * (1 - q) * b - 39 * (1 - a) * d;
    oval(xx, yy, 4 + e * 24, 1 + 11 * d, m ? "#fff3c6a4" : "#bdeafa8f");
  }
  end();
}
function chapter(n) {
  if (u > 1.68) return;
  let j = ramp(-0.023, 0.172, u),
    d = ease(1.17, 1.68, u);
  const st = "一二三四"[n - 1] + "渡赤水";
  const dates = ["1月29日", "2月18日至21日", "3月16日至17日", "3月21日至22日"];
  const direction = ["西渡", "东渡", "西渡", "东渡"][n - 1];
  group(360 + 570 * (1 - j) - 820 * d, 275 - 41 * d, -0.067, 1.03 - 0.04 * j);
  inkmark(0, 0, 672, 184, "#ab191a", -0.02);
  brush(st, -19, -2, 132, bone, -0.026, 528);
  stamp(direction, 274, -8, 0.87);
  tag(dates[n - 1], 0, 124, 29);
  end();
  streaks(0.83 * (1 - ramp(0.04, 0.49, u)));
}
function cross(n) {
  const m = [1, 0, 2, 3, 0][n],
    d = n % 2 ? -1 : 1;
  sky(m, 665, 489 - 23 * u * d, 300, 110);
  peaks(m, 422, -17 * u * d);
  smokeTown(40 + 111 * d - u * 21, 724, 0.68, m === 0);
  river(m, 728, 1.5, d);
  if (n === 1 || n === 4 || (n === 2 && u < 1.51)) {
    march3(m, d, n);
    for (let j = 0; j < 2; j++) spray(d < 0 ? 135 : 563, 994 + j * 103, 0.55, time[k] + 0.81 + j * 1.46);
  } else {
    for (let i = 0; i < 3; i++) rafting(129 + i * 294 + d * u * 60 - 164, 781 + (i % 2) * 62, 0.45, d, m);
    rafting(355 + d * 93 * (u - 1.99), 977, 0.93 + 0.24 * si(u * 1.14), d, m);
  }
  if (n === 3 && u > 2.37) {
    group(431, 1402 + si(t * 7) * 13, 0.07, 1.87);
    bearer(9, 0, 1, -1, 1, 1, true);
    end();
  }
  if (n === 4 && u > 2.26) {
    mapScene(5);
    return;
  }

  chapter(n);
  if (u > 1.76 && n === 1) tag("土 城  →  川 南", 360, 164, 32);
  if (u > 1.71 && n === 4) tag("太平渡  ·  二郎滩", 360, 164, 32);
  sparks(d * 0.73, m === 0);
}

function carto(phase) {
  const night = phase === 4;
  box(-990, -990, 2500, 3100, 0, grad(0, 0, 650, 1490, "#c18653", "#f7dfaa", "#e3c18b", "#b87451"));
  for (let i = -2; i < 19; i++) {
    lines(
      [
        [-180, i * 85],
        [960, i * 85],
      ],
      "#50291529",
      1,
    );
    lines(
      [
        [i * 85, -340],
        [i * 85, 1830],
      ],
      "#50291529",
      1,
    );
  }
  for (let i = 0; i < 122; i++) {
    let [x, y, z, a, v] = rr[i + 71];
    group(1020 * x - 160, 1580 * y - 120, 0.24 * v, 0.42 + 1.12 * z);
    path(
      "M-41 39 L-15 -19 L-11 -13 L-6 -42 L4 -55 L27 2 L50 34 L19 23L15 28L-30 24Z",
      "#84634336",
      "#75401f63",
      1.4,
    );
    path("M-42 39L-15 -19 L-12 -13L-1 -39 L-12 8L-21 9L-25 22Z", "#623a2b48");
    for (let j = 1; j < 7; j++)
      lines(
        [
          [j * 4, -32 + j * 10],
          [j * 5 + 6, -9 + j * 7],
        ],
        "#62412643",
        2,
      );
    end();
  }
  for (let i = 0; i < 337; i++) {
    let [a, b, d, e] = rr[i];
    oval(a * 805 - 35, 1470 * b, 1 + d * 2, e + 1, "#7b462b50");
  }
  const R =
    "M-241 1204 Q82 1141 95 1031 C134 918 437 985 367 807 C337 714 413 701 334 619 C289 576 320 497 294 416 C276 352 216 342 233 270 Q238 257 246 205";
  const Y = "M-197 458 C-4 453 -8 249 154 268 Q282 267 283 144 T903 27";
  for (let [pathS, z] of [
    [R, 20],
    [Y, 36],
  ]) {
    path(pathS, null, "#375058", z + 5);
    path(pathS, null, "#fbe5b6", z + 2);
    path(pathS, null, "#307287", z);
    c.save();
    c.setLineDash([26, 20]);
    c.lineDashOffset = t * 29;
    path(pathS, null, "#a1dfda", 3.3);
    c.restore();
  }
  brush("长江", 111, 230, 39, "#183d49", -0.16, 100, false);
  brush("赤水河", 250, 927, 42, "#184763", -0.14, 178, false);
  for (let [x, y, s, sz] of [
    [128, 445, "川南", 51],
    [592, 609, "黔北", 52],
    [100, 900, "云南", 51],
  ]) {
    brush(s, x, y, sz, "#795236", 0, 130, false);
  }
  group(628, 210, 0, 0.71);
  oval(0, 0, 43, 43, null, ink, 2);
  for (let n = 0; n < 4; n++) {
    group(0, 0, (n * pi) / 2);
    path("M-11 0L0 -66L11 0Z", n === 0 ? ver : bone, ink, 2);
    end();
  }
  title("北", 0, -90, 28, ink);
  end();
  if (night) box(-200, -200, 1170, 1830, 0, "#2337553b");
}
function pt(x, y, s, dx, dy, col = "#50241c") {
  oval(x, y, 9, 9, bone, col, 4);
  if (s) {
    c.save();
    c.font = '900 30px "Microsoft YaHei"';
    let w = c.measureText(s).width + 21;
    box(x + dx - w / 2, y + dy - 20, w, 41, 6, "#fae2afd9");
    title(s, x + dx, y + dy, 30, col, 1, 1);
    c.restore();
  }
}
function arr(points, fraction = 1, color = ver, w = 18, dashed = false) {
  if (fraction <= 0) return;
  let distances = [],
    length = 0;
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1],
      [X, Y] = points[i];
    length += Math.hypot(X - x, Y - y);
    distances.push(length);
  }
  let len = min(length, fraction * length),
    seg = [points[0]],
    ang = 0;
  for (let i = 0; i < distances.length; i++) {
    let [x, y] = points[i],
      [X, Y] = points[i + 1],
      start = distances[i - 1] || 0,
      part = p(start, distances[i], len);
    seg.push([mix(x, X, part), mix(y, Y, part)]);
    ang = Math.atan2(Y - y, X - x);
    if (part < 1) break;
  }
  c.save();
  if (dashed) {
    c.setLineDash([14, 14]);
    c.lineDashOffset = -41 * t;
  }
  lines(seg, "#fff3c9", w + 6);
  lines(seg, color === ver ? "#7c1717" : "#112d49", w + 2);
  lines(seg, color, w - 3);
  c.restore();
  let [x, y] = seg.at(-1);
  group(x, y, ang, w / 18);
  path("M-8 -24 L29 0 L-8 24 L-2 0Z", color, ink, 3);
  end();
}
function markFive(x, y, z = 1) {
  group(x, y, 0, z);
  oval(0, 0, 28, 28, "#ffedb9", "#76241a", 4);
  five(0, 0, 22, ver, wine);
  let a = mod(t * 1.1);
  c.globalAlpha = 1 - a;
  oval(0, 0, 32 + 29 * a, 32 + 29 * a, null, ver, 6);
  end();
}
function mapScene(phase) {
  const blue = "#35618a";
  group(360, 624, 0, 0.985 + r * 0.09);
  c.translate(-360, -624);
  carto(phase);
  if (phase === 1) {
    arr(
      [
        [546, 410],
        [294, 411],
        [217, 524],
        [169, 518],
        [127, 674],
      ],
      ramp(-0.15, 0.96, u),
      ver,
      15,
    );
    for (let pts of [
      [
        [578, 269],
        [379, 304],
        [231, 535],
      ],
      [
        [32, 292],
        [66, 462],
        [95, 563],
      ],
      [
        [-203, 811],
        [78, 761],
      ],
      [
        [566, 802],
        [383, 742],
        [223, 702],
      ],
    ])
      arr(pts, ease(0.17, 2.23, u), blue, 18);
    if (u > 2.46) {
      arr(
        [
          [127, 674],
          [241, 638],
          [311, 588],
          [447, 621],
          [526, 722],
        ],
        ease(2.49, 4.08, u),
        ver,
        23,
      );
    }
    pt(294, 411, "土城", 55, 42);
    pt(305, 578, "太平渡", 79, -33);
    pt(127, 674, "扎西", -37, -58);
    if (u < 3.04) markFive(127, 674);
    else if (u > 3.98) markFive(529, 728);
  } else if (phase === 2) {
    for (let [x, y] of [
      [288, 415],
      [759, 427],
      [40, 882],
      [639, 1108],
      [894, 810],
    ]) {
      let q = ease(0.11, 2.69, u);
      arr(
        [
          [x, y],
          [mix(x, 482, 0.64), mix(y, 725, 0.64)],
        ],
        q,
        blue,
        26,
      );
    }
    markFive(482, 725);
    pt(566, 735, "遵义", 0, 0);
    oval(482, 725, 191 - 102 * r, 191 - 102 * r, null, "#a3282688", 6);
  } else {
    arr(
      [
        [598, 802],
        [466, 846],
        [369, 802],
        [254, 700],
        [222, 562],
      ],
      phase === 3 ? ease(-0.34, 1.91, u) : 1,
      ver,
      19,
    );
    if (phase === 3)
      arr(
        [
          [222, 562],
          [133, 492],
          [152, 298],
        ],
        ease(1.65, 3.05, u),
        ver,
        16,
        true,
      );
    if (phase === 4) {
      for (let pts of [
        [
          [486, 238],
          [406, 348],
          [306, 425],
        ],
        [
          [55, 83],
          [114, 176],
          [102, 348],
        ],
        [
          [700, 456],
          [525, 474],
          [362, 517],
        ],
        [
          [650, 942],
          [517, 834],
          [295, 598],
        ],
      ])
        arr(pts, ease(0.04, 2.25, u), blue, 23);
      arr(
        [
          [222, 562],
          [98, 537],
          [44, 506],
        ],
        ease(0.35, 2.01, u),
        ver,
        14,
        true,
      );
      markFive(218, 561);
    }
    if (phase === 5) {
      arr(
        [
          [222, 562],
          [118, 535],
          [38, 491],
        ],
        1,
        ver,
        14,
        true,
      );
      arr(
        [
          [414, 879],
          [408, 717],
        ],
        ease(2.27, 3.35, u),
        blue,
        19,
      );
      arr(
        [
          [714, 820],
          [605, 693],
        ],
        ease(2.25, 3.17, u),
        blue,
        19,
      );
      arr(
        [
          [222, 562],
          [274, 601],
          [349, 622],
          [514, 670],
          [495, 842],
          [473, 942],
        ],
        ease(2.26, 3.79, u),
        ver,
        23,
      );
      pt(308, 584, "太平渡", 86, -40);
    }
    pt(367, 796, "茅台", 44, -51);
    pt(588, 796, "遵义", 0, 53);
  }
  end();
  if (phase === 1) tag(u < 2.47 ? "追兵西压" : "突然折返", 360, 125, 40, u < 2.47 ? "#24364a" : wine);
  if (phase === 2) tag("再陷重围", 360, 125, 40);
  if (phase === 3) tag(u < 1.72 ? "三渡   ·   西进" : "佯装北渡长江", 360, 125, 36, wine);
  if (phase === 4) tag("重兵西调", 360, 125, 38);
  if (phase === 5) tag("主力东渡", 360, 125, 37, wine);
  tag("路线示意", 360, 1179, 22, "#4a3026");
}
function passCharge() {
  let a = u;
  const stage = a < 1.04 ? 0 : a < 2.01 ? 1 : a < 3.01 ? 2 : 3;
  const offset = a - [0, 1.04, 2.01, 3.01][stage];
  sky(stage === 2 ? 2 : 3, 712, 523, 350);
  peaks(stage === 2 ? 2 : 1, 466, 70 * t);
  if (stage === 0) smokeTown(181 + 199 * r, 755, 0.97);
  else if (stage !== 2) {
    fort(390 + 70 * si(3 * t), 587, 0.77 + 0.12 * offset, 1, stage === 3 ? "遵义" : "桐梓");
    flag(395 + 70 * si(3 * t), 135, 0.411, 1, -0.15);
  } else {
    mountains(1, 471, t * 94, 0.81, 4);
    for (let i = 0; i < 51; i++)
      groundPine(1091 - i * 34, 825 + 74 * si(i * 0.7), 0.7 * (1 + rr[i][0]), "#262127");
  }
  floorRock(876, stage === 2 ? -0.32 : -0.091, u * 545);
  if (stage === 1 || stage === 2) {
    plume(465 - 240 * offset, 780, 0.77, offset - 0.15);
  }
  for (let j = 0; j < 7; j++) {
    let x = mod(j * 196 + t * 195, 1336) - 221;
    soldier(x, 955 - 0.22 * x, 0.97, "run", j, 1, 1);
  }
  let X = mod(offset * 419, 721) + 116;
  if (stage === 3) bearer(X, 1255, 1.91, 1, 1, 1, true);
  else {
    soldier(X, 1220 - 0.12 * X, 1.92, "run", 0, 1, 1, 3);
    dust(X, 1220 - 0.12 * X, 1.4);
  }
  sparks(1.5);
  let str = ["五天", "取桐梓", "夺娄山关", "再占遵义"][stage];
  group(360, 284, -0.077, 1 + 0.61 * (1 - ramp(0, 0.2, offset)));
  inkmark(0, 0, 179 + 91 * str.length, 140, "#361724");
  brush(str, 0, 0, 115, gold, -0.04);
  end();
  streaks(0.73 * (1 - ramp(0, 0.31, offset)));
}
function decoy() {
  let z = u;
  if (k === 10 && u < 2.32) {
    mapScene(4);
    return;
  }
  if (k === 10) z = u - 2.32;
  let silent = k === 11 && u > 1.97;
  sky(0, 709, 546, 267, 100);
  peaks(0, 416, 24 * t);
  let slope = (xx) => 700 + 0.17 * xx + 49 * si(xx / 111);
  let pts = [];
  for (let x = -280; x < 1120; x += 18) pts.push([x, slope(x)]);
  lines([...pts, [1267, 1425], [-337, 1425]], null, 1, true, "#141e2e");
  for (let i = 0; i < 17; i++) {
    let xx = mod(i * 128 - t * 79, 1900) - 474,
      yy = slope(xx);
    soldier(xx, yy, 0.37, "run", i, -1, 0);
    if (i % 2 === 0) {
      lines(
        [
          [xx - 24, yy - 43],
          [xx - 42, yy - 147],
        ],
        ink,
        4,
      );
      let h = yy - 138;
      glow(xx - 42, h, 63 + 7 * si(t * 14 + i), "#ff8730b8");
      oval(xx - 42, h - 4, 6, 20 + 5 * si(t * 19 + i), "#ff9d36", null, 0, 0.2);
      oval(xx - 43, h - 1, 4, 13, "#fff595");
    }
  }
  if (silent) {
    floorRock(956, -0.069, 281 * t, 1);
    for (let i = 0; i < 8; i++) {
      let x = mod(125 * t + i * 192, 1500) - 472;
      soldier(x, 1003, 0.95, "run", i, 1, 0);
    }
    let q = ease(2, 4.88, u);
    soldier(53 + 603 * q, 1235, 2.24, "run", 0, 1, 0);
    box(0, 0, 720, 1280, 0, "#0317383b");
    tag("主力   ·   向东", 360, 161, 38);
  } else {
    if (k === 11) {
      tag("佯动部队   ·   向西", 360, 153, 33);
      soldier(745 - 370 * z, 1170, 1.34, "run", 2, -1, 0);
      soldier(964 - 370 * z, 1235, 1.57, "run", 1, -1, 0);
    } else {
      box(0, 0, 720, 1280, 0, "#08142d59");
      group(360, 615, -0.04, ramp(0, 0.23, z));
      brush("入夜", 0, 0, 151, bone);
      end();
    }
  }
  sparks(-0.37, true);
}

function trek() {
  let i = u < 1.065 ? 0 : u < 2.07 ? 1 : u < 3.17 ? 2 : 3,
    v = u - [0, 1.065, 2.07, 3.17][i];
  sky(i % 2 ? 3 : 2, 694, 535, 312, 118);
  peaks(i === 0 ? 0 : i === 1 ? 1 : 2, 418, -v * 56);
  if (i === 0 || i === 3) {
    river(i === 0 ? 0 : 3, 669, 1.8, i ? -1 : 1);
    for (let j = 0; j < 3; j++)
      rafting(-224 + 466 * j + 52 * v, 725 + 43 * j, 0.42 + 0.05 * j, 1, i ? 3 : 0, 0);
    rafting(96 + v * 213, 956, 1.04, 1, 3);
    for (let j = 0; j < 4; j++) spray(180 * j, 991, 0.52, t - v + 0.21 * j);
  } else if (i === 1) {
    fort(418 + 70 * v, 597, 0.84 + v * 0.11, 1, "贵阳");
    smoke(-47, 611, 0.8, 1.5);
    floorRock(946, 0.08, v * 243);
    mass(910, 1, 1, v * 238, 0.66, 19, "#3f2627");
    for (let j = 0; j < 4; j++) soldier(803 - 280 * j - 407 * v, 1253, 1.94, "run", j, -1);
  } else {
    floorRock(773, -0.22, 254 * v);
    for (let j = 0; j < 13; j++) {
      let x = 106 * j - v * 134 - 34;
      soldier(x, 810 - 0.22 * x, 0.59, "run", j, -1);
    }
    floorRock(990, 0.045, 553 * v);
    bearer(616 - v * 363, 1215, 1.68, -1, 0, 1, true);
  }
  const place = ["乌江", "贵阳", "云南", "金沙江"][i];
  group(360, 283, -0.09, 1 + 0.56 * (1 - ramp(0, 0.19, v)));
  inkmark(0, 0, place.length === 2 ? 400 : 485, 169, "#8d1a1a");
  brush(place, 0, -3, 143);
  end();
  streaks(0.61 * (1 - ramp(0, 0.35, v)));
  sparks(0.68);
}
function echoMount(mode, sh) {
  sky(3, 856, 418 - 79 * sh, 536 - 191 * sh, 163);
  mountains(3, 524 + 64 * sh, sh * 37, 1.05);
  for (let i = 0; i < 28; i++) {
    const [x, y, s, q] = rr[i + 197];
    let xx = mod(1305 * x - t * 15, 1305) - 278;
    let yy = 413 + 611 * y - 11 * si(t + i);
    oval(xx, yy, 77 + 193 * q, 9 * s, "#ffd6984a");
  }
  path(
    "M-35 1123Q113 1036 205 982 Q295 926 357 888 Q426 858 514 829 L370 876 Q307 920 314 936 Q293 975 241 1003 L85 1102Z",
    "#ffd08c9a",
  );
  for (let i = 0; i < 5; i++) {
    group(82 + 88 * i + ((t * 7) % 125), 370 - 30 * i + 21 * si(i + t), 0.14, 0.7 + i * 0.06);
    const a = 12 * si(t * 5 + i);
    lines(
      [
        [-20, a],
        [-8, a * 0.84],
        [0, 6],
        [8, a * 0.84],
        [21, a],
      ],
      "#652c28",
      3,
    );
    end();
  }
  for (let j of [-1, 1]) {
    group(360, 0, 0, j, 1);
    path("M1111 481L353 679 L323 744 L251 766 L244 808 L167 848 L71 1000 L-33 1300 L815 1656Z", "#4b2227");
    for (let i = 0; i < 14; i++) groundPine(165 + i * 27, 912 - i * 34, 0.23 + rr[i][2] * 0.53, "#472027");
    end();
  }
}
function reunion() {
  if (u < 1.115) {
    sky(1, 940, 482, 372);
    mountains(1, 719, u * 121);
    flag(748, 226, 2.36, 1, 0.19);
    soldier(330, 1569 - 100 * u, 4.47 - 0.86 * u, "run", 0, 1, 1, 3);
    sparks(1.4);
  } else if (u < 3.03) {
    let q = p(1.115, 3.03, u);
    sky(1, 776, 427, 321);
    mountains(1, 520, q * 49);
    for (let i = 0; i < 3; i++) {
      smoke(i * 299 + 167, 611, 1.13, i * 0.6);
      mass(669 + i * 109, -1, 1, t * 80, 0.71 + i * 0.207, 26, ["#723934", "#422530", "#251c26"][i]);
    }
    floorRock(985, -0.14, u * 178);
    for (let i = 0; i < 7; i++)
      soldier(
        i * 264 - 677 + 398 * q,
        1221 - i * 18,
        1.41 + (i % 2) * 0.17,
        "run",
        i,
        1,
        1,
        i % 2 === 0 ? 3 : 0,
      );
    sparks(1.62);
    group(360, 266, 0, 0.84 + 0.22 * q);
    inkmark(0, 0, 632, 178, "#271b27", -0.08);
    brush("40万大军", 0, 1, 114, gold, -0.1);
    end();
  } else {
    let q = ease(3.03, 4.87, u);
    echoMount(0, q);
    floorRock(889, -0.22, 192 * u);
    for (let i = 0; i < 13; i++) {
      let x = 120 * i - 471 + 193 * q;
      if (i % 4 === 0) bearer(x, 925 - 0.22 * (x - 360), 0.69, 1, i, 1, true);
      else soldier(x, 925 - 0.22 * (x - 360), 0.69, "run", i, 1, 1);
    }
    floorRock(1106, -0.11, u * 417);
    let x = 58 + q * 472;
    dust(x, 1090, 2.42);
    soldier(x - 268, 1205, 1.67, "run", 1, 1, 1, 3);
    soldier(x + 242, 1067, 1.49, "run", 2, 1, 1);
    bearer(x, 1163 - 0.115 * (x - 360), 1.85, 1, 0, 1, true);
    glows(381, 476, 553, "#fff1b866", 23);
    sparks(1.4);
    streaks(0.67 * (1 - q));
  }
}
function closing() {
  let q = ease(0, 1.59, u);
  echoMount(0, 1);
  group(360, 965, 0, 1.55 - 0.58 * q);
  path(
    "M-1025 169L-350 129L-282 57L-172 52L-112 14L27 -7L63 1L151 11L211 26L273 63L498 187L927 487L-893 448Z",
    grad(0, 0, 0, 324, "#432028", "#201c25", "#171321"),
    ink,
    5,
  );
  path("M-350 129L-282 57L-172 52L-112 14L27 -7L63 1L151 11L211 26L273 63", null, "#e78746", 9);
  for (let i = 0; i < 43; i++) {
    let [a, b, z] = rr[166 + i];
    let x = 612 * (a - 0.5),
      yy = 39 + 0.18 * abs(x) + 41 * b;
    lines(
      [
        [x, yy],
        [x - 74 * z, yy + 141 * b],
      ],
      "#180f1e68",
      6 + 11 * z,
    );
  }
  for (let i of [-3, 3, -2, 2, -1, 1]) {
    let scale = 1.18 - 0.155 * abs(i);
    soldier(i * 115, abs(i) * 26, scale, "stand", abs(i), i < 0 ? 1 : -1, 1);
  }
  bearer(7, 0, 1.17, 1, 0, 1, false);
  end();
  sparks(0.71);
  if (u >= 1.17) {
    let j = ramp(1.17, 1.48, u);
    group(360, 244, -0.05, 1 + 0.65 * (1 - j));
    c.globalAlpha = j;
    inkmark(0, -12, 793, 226, "#891818", -0.01);
    brush("四渡赤水", -1, -6, 162, "#fff0bb", -0.05, 644);
    end();
    group(360, 1027 + 20 * (1 - j));
    c.globalAlpha = j;
    title("一 九 三 五   ·   长 征", 0, 87, 34, "#fad693", 1, 2);
    for (let d of [-1, 1])
      lines(
        [
          [201 * d, 85],
          [258 * d, 85],
        ],
        gold,
        2,
      );
    end();
    streaks(0.47 * (1 - ramp(1.17, 1.62, u)));
  }
}
function transient() {
  const accents = [
    0, 2.917, 7.3, 10, 20, 24, 24.96, 25.98, 30, 46.67, 50.84, 51.97, 52.98, 54.06, 58.9, 62.1,
  ];
  let power = 0;
  for (let a of accents) if (t >= a && t < a + 0.25) power = max(power, (1 - p(a, a + 0.21)) ** 2);
  if (power > 0) {
    c.save();
    c.globalAlpha = (t < 1 ? 0.055 : 0.27) * power;
    box(-1, -1, 724, 1285, 0, "#ffebb3");
    c.restore();
  }
  if (k === 10 && u > 2.09 && u < 2.56) {
    c.save();
    c.globalAlpha = 1 - abs(u - 2.325) / 0.237;
    box(-2, -3, 731, 1290, 0, "#0e1425");
    c.restore();
  }
  if (t > 46.36 && t < 46.66) {
    c.save();
    c.globalAlpha = ease(46.36, 46.665);
    box(-1, -1, 724, 1285, 0, "#0e1425");
    c.restore();
  }
  for (let s of [5.63, 14.58, 34.16, 55.84, 60.84]) {
    let q = p(s - 0.132, s + 0.15);
    if (q > 0 && q < 1) {
      group(-801 + 2331 * q, 608, -1.14);
      inkmark(0, 0, 1996, 532, "#381820", 0);
      inkmark(0, 13, 1820, 384, "#b82118", 0);
      end();
    }
  }
  if (t > 64.08) {
    c.save();
    c.globalAlpha = ease(64.08, 64.48);
    box(-1, -1, 724, 1285, 0, ink);
    c.restore();
  }
}
