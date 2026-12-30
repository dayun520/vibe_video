import os
import random
import struct as st
from pathlib import Path

import numpy as np

path = Path(
    os.environ.get(
        "GM_DLS", Path(os.environ.get("WINDIR", "C:/Windows")) / "System32/drivers/gm.dls"
    )
)
if not path.is_file():
    raise SystemExit("未发现 gm.dls。请设置 GM_DLS，或直接使用仓库中的 score.wav 预览及渲染。")
bank = path.read_bytes()


def chunks(bin):
    offset = 0
    while offset + 8 <= len(bin):
        tag, length = st.unpack_from("<4sI", bin, offset)
        offset += 8
        content = bin[offset : offset + length]
        if tag in [b"LIST", b"RIFF"]:
            yield (content[:4].decode(), content[4:])
        else:
            yield (tag.decode(), content)
        offset += length + length % 2


top = dict(chunks(bank[12:]))

random.seed(1935)
rng = np.random.default_rng(1935)
R = 48000
D = 64.5
N = int(R * D)
B = 60 / 144
W = []
for name, raw in chunks(top["wvpl"]):
    obj = dict(chunks(raw))
    rate = st.unpack_from("<I", obj["fmt "], 4)[0]
    data = np.frombuffer(obj["data"], "<i2").astype(float) / 32768.0
    W.append((rate, data))
inst = {}
for name, entry in chunks(top["lins"]):
    d = dict(chunks(entry))
    _, bk, i = st.unpack("<III", d["insh"])
    if bk != 0:
        continue
    inst[i] = []
    for _, entry in chunks(d["lrgn"]):
        reg = dict(chunks(entry))
        lo, hi = st.unpack_from("<HH", reg["rgnh"])
        rate, data = W[st.unpack_from("<I", reg["wlnk"], 8)[0]]
        sp = reg["wsmp"]
        root, tune = st.unpack_from("<Hh", sp, 4)
        beg, ln = st.unpack_from("<II", sp, 28) if len(sp) >= 36 else (0, 0)
        inst[i].append((lo, hi, root, tune, beg, ln, rate, data))


def norm(x, db):
    return x * (10 ** (db / 20) / max(0.000001, np.sqrt(np.mean(x**2))))


def add(dst, at, a, pan=0):
    idx = max(0, int(at * R))
    n = min(len(a), len(dst) - idx)
    if n > 0:
        dst[idx : idx + n, 0] += a[:n] * np.sqrt(1 - pan)
        dst[idx : idx + n, 1] += a[:n] * np.sqrt(1 + pan)


def noise(length, hz, low=20):
    n = int(R * length)
    s = rng.normal(size=n)
    v = np.fft.rfftfreq(n, 1 / R)
    return norm(np.fft.irfft(np.fft.rfft(s) * (v > low) * np.exp(-0.5 * (v / hz) ** 2), n=n), 0)


def orchestra():
    stg = np.zeros((N, 2))
    dr = np.zeros_like(stg)
    fx = np.zeros_like(stg)

    def tone(ins, b, n, l, vol, pan=0, det=0, sharp=False):
        _, _, root, tune, beg, ln, rate, data = next(
            row for row in inst[ins] if row[0] <= n <= row[1]
        )
        duration = l * B
        release = 0.12 if sharp else 0.17 if ins in [46, 47, 107, 105] else 0.32
        t = np.arange(int((duration + release) * R)) / R
        x = t * rate * 2 ** ((n - root + (det + tune) / 100) / 12)
        if ln > 0:
            x = np.where(x >= beg + ln, beg + (x - beg) % ln, x)
        y = np.interp(x, np.arange(len(data)), data, right=0)
        y = norm(y, -9)
        if ins in [105, 107, 46, 47, 45]:
            env = np.exp(-3.35 * t / max(0.25, duration))
        else:
            env = np.clip(t / (0.012 if sharp else 0.038), 0, 1) * (
                0.74 + 0.26 * np.cos(1.4 * t + 1.4 * pan) ** 2
            )
        env *= np.clip((duration + release - t) / release, 0, 1) ** 1.6
        if sharp:
            env *= np.exp(-t * 3.25)
        add(stg, b * B + random.uniform(-0.009, 0.014), y * env * vol, pan)

    def drum(b, vol=1, hi=0, pan=0):
        dur = 1.2 if hi == 0 else 0.69
        t = np.arange(int(R * dur)) / R
        hz = (56, 87, 132, 169)[hi] * random.uniform(0.957, 1.044)
        y = 0
        for j, (mult, wgt) in enumerate(
            [
                (1, 1),
                (1.54, 0.59),
                (1.99, 0.27),
                (2.43, 0.31),
                (3.15, 0.18),
                (3.86, 0.12),
                (5.3, 0.13),
            ]
        ):
            y += (
                wgt
                * np.sin(2 * np.pi * mult * hz * (t + 0.014 * (1 - np.exp(-t * 39))) + j * 0.5)
                * np.exp(-(5 + j * 1.89 + hi * 2.7) * t)
            )
        y += 0.39 * noise(dur, 5900, 950) * np.exp(-t * 76) + 0.43 * noise(dur, 365, 70) * np.exp(
            -t * 10
        )
        if hi == 3:
            y += noise(dur, 8100, 1800) * 0.48 * np.exp(-t * 15)
        y *= np.minimum(1, 550 * t)
        add(dr, b * B, 0.81 * np.tanh(y * 1.27) * vol, pan)

    def crash(b, v):
        t = np.arange(2 * R) / R
        a = noise(2, 10900, 4522) * np.exp(-2.6 * t) + 0.47 * noise(2, 3300, 900) * np.exp(-3.8 * t)
        add(dr, b * B, a * v * 0.41, random.uniform(-0.34, 0.34))

    def boom(s, vol):
        t = np.arange(R * 2) / R
        a = (
            np.sin(2 * np.pi * (36 * t + 2.27 * (1 - np.exp(-22 * t)))) * np.exp(-3.72 * t)
            + noise(2, 120) * np.exp(-2.4 * t) * 0.61
            + noise(2, 3150) * np.exp(-21 * t) * 0.55
        )
        add(fx, s, vol * np.tanh(a), 0)

    def rush(s, vol, d=0.62):
        t = np.arange(int(R * d)) / R / d
        y = (noise(d, 2080, 160) * 0.63 + noise(d, 352) * 0.84) * np.sin(t * np.pi) ** 3
        add(fx, s - d * 0.62, vol * y, 0.62 - t * 1.24)

    # Original 38-bar orchestral cue. Pitch numbers are MIDI note numbers.
    chords = [
        (38, 45, 50, 53, 57),
        (34, 41, 46, 50, 53),
        (36, 43, 48, 52, 55),
        (31, 38, 43, 46, 50),
        (33, 40, 45, 49, 52),
        (41, 48, 53, 57, 60),
    ]
    score = [
        0,
        0,
        1,
        2,
        3,
        4,
        0,
        0,
        1,
        2,
        3,
        4,
        0,
        5,
        2,
        1,
        3,
        4,
        0,
        1,
        0,
        2,
        3,
        4,
        0,
        0,
        3,
        4,
        0,
        1,
        5,
        2,
        0,
        1,
        3,
        4,
        0,
        0,
        0,
    ]
    for i, ci in enumerate(score):
        bar = i * 4
        ch = chords[ci]
        x, y, z, q, h = ch
        if 24 <= i < 28:
            if i <= 26:
                tone(48, bar, 50, 3.8, 0.16, -0.3)
                tone(48, bar, 57, 3.65, 0.095, 0.4)
                tone(43, bar, 38, 3.64, 0.32, -0.2)
                for b in [0, 0.55, 2, 2.55] if i < 26 else [0, 0.55]:
                    drum(bar + b, 0.48 if b == 0 else 0.29, 0)
            if i == 27:
                drum(108, 0.39)
                drum(108.48, 0.3)
            continue
        if i == 38:
            break
        quiet = i in [2, 3, 4, 9, 10, 16, 17, 22, 23]
        force = 1.28 if i >= 28 else (0.68 if quiet else 1.0)
        for n, v, pan in [
            (x, 0.56, -0.2),
            (y, 0.21, 0.39),
            (z, 0.31, -0.54),
            (q, 0.23, 0.44),
            (h, 0.19, -0.25),
        ]:
            tone(48, bar, n, 3.9, v * force, pan, det=2.5)
        tone(43, bar, x, 3.72, 0.69 * force, 0.23)
        if i == 37:
            continue
        if i not in (0, 1, 36):
            series = [z, h, q, h, z, q, y, h] if i % 2 == 0 else [z, h, z, q, h, y, q, h]
            for j, n in enumerate(series):
                v = [0.67, 0.28, 0.39, 0.46, 0.56, 0.29, 0.52, 0.26][j] * force
                tone(42, bar + 0.5 * j, n, 0.34, v, -0.32, -3, True)
                tone(48, bar + 0.5 * j, n + 12, 0.25, v * 0.53, 0.25, 0, True)
                if i in [6, 7, 12, 13, 14, 18, 19, 28, 29, 30, 31, 32, 33, 34, 35]:
                    tone(107, bar + 0.5 * j, n + 12, 0.76, v * 0.51, 0.47)
        for off in [0, 1.5, 2.5] if i % 2 == 0 else [0, 2, 3.25]:
            drum(bar + off, (1.0 if off == 0 else 0.64) * force, 0)
            tone(47, bar + off, x + 12, 1.9, 0.78 * force, -0.17)
        if i not in [0, 1, 36]:
            for j in [0.5, 1, 1.75, 2, 3, 3.5] if i % 2 == 0 else [0.5, 1, 1.5, 2.5, 3, 3.5]:
                drum(
                    bar + j,
                    0.43 * force if j % 1 else 0.59 * force,
                    1 if j % 1 else 2,
                    (0.27 if j % 1 else -0.28),
                )
            if not quiet:
                for j in [1, 3]:
                    drum(bar + j, 0.42 * force, 3, -0.17)
        if i in (5, 11, 15, 17, 23, 31, 35):
            for j in range(8):
                drum(bar + 2 + 0.25 * j, 0.24 + 0.059 * j, [2, 3, 1, 3][j % 4], 0.4 * (-1) ** j)
        if i in (0, 6, 12, 18, 28, 31, 34, 36):
            crash(bar, 0.67)
        if i in (0, 1, 6, 7, 12, 13, 15, 18, 19, 20, 28, 29, 30, 31, 32, 33, 34, 35, 36):
            tone(60, bar, z, 2.29, 0.5 * force, 0.18)
            tone(57, bar, x, 1.52, 0.54 * force, -0.19)
    # Rising horn call, answered by upper strings at the break-out
    calls = [
        (0, 50, 1.38),
        (1.5, 57, 0.83),
        (2.5, 62, 2.8),
        (6, 57, 1.44),
        (24, 62, 1.34),
        (25.5, 65, 0.75),
        (26.5, 64, 0.52),
        (27, 62, 2.45),
        (30, 57, 1.5),
        (48, 57, 1.2),
        (49.5, 62, 0.88),
        (50.5, 65, 2.55),
        (53.5, 69, 1.85),
        (56, 67, 2.61),
        (59, 64, 0.8),
        (60, 65, 2.75),
        (72, 62, 1.36),
        (73.5, 69, 1.24),
        (75, 69, 0.85),
        (76, 70, 2.4),
        (78.75, 67, 0.94),
        (80, 65, 2.5),
        (83, 62, 1.9),
        (112, 62, 1.38),
        (113.5, 65, 0.85),
        (114.5, 69, 2.62),
        (117.25, 70, 1.2),
        (119, 69, 1.83),
        (121, 72, 1.7),
        (123, 69, 1.12),
        (124.5, 67, 1.75),
        (126.5, 64, 0.97),
        (128, 65, 2.65),
        (131, 69, 0.83),
        (132, 70, 1.4),
        (133.5, 74, 2.36),
        (136, 70, 2.8),
        (139, 67, 0.83),
        (140, 69, 3.22),
        (144, 62, 4.9),
    ]
    for b, n, l in calls:
        v = 1.31 if b >= 112 else 1.0
        tone(60, b, n, l, 0.58 * v, -0.28, -2)
        tone(48, b + 0.05, n + 12, l, 0.17 * v, 0.34, 4)
        if b >= 112:
            tone(56, b, n, l, 0.25, -0.1, 1)
    for b in [
        0,
        7,
        24,
        48,
        55,
        57.5,
        60,
        62.5,
        72,
        112,
        116,
        122,
        124.5,
        127,
        129.5,
        134,
        141.5,
        149,
    ]:
        drum(b, 1.38)
        boom(b * B, 0.88)
        if b not in [7, 116]:
            rush(b * B, 0.17, 0.7)
    for b in [0, 24, 48, 72, 112, 149]:
        if b > 0:
            L = 1.71
            t = np.arange(int(L * R)) / R / L
            add(dr, b * B - L, noise(L, 6500, 1900) * 0.13 * t**4, 0.23)
            for j in range(5):
                drum(b - 1.25 + j * 0.25, 0.28 + 0.086 * j, 2 + j % 2, (-1) ** j * 0.33)
        crash(b, 0.96)
    for s in [
        3.08,
        6.97,
        8.52,
        15.06,
        17.61,
        23.96,
        25.11,
        28.17,
        32.54,
        35.74,
        38.03,
        41.63,
        43.69,
        47.99,
        52.81,
        56.14,
        58.79,
        61.57,
    ]:
        rush(s, 0.14, 0.46)
    for s in [7.35, 8.35, 24.95, 26.11, 47.18, 52.99]:
        boom(s, 0.66)
    for s in [11.2, 21.3, 34.4, 44, 48.1, 51.1]:
        a = np.arange(int(R * 2)) / R / 2
        add(fx, s, noise(2, 4400, 720) * np.sin(np.pi * a) ** 2 * 0.021, 0.24)
    for i in range(10):
        drum(146 + i * 0.25, 0.28 + 0.071 * i, 2 + i % 2, 0.33 * (-1) ** i)
    tone(60, 149, 50, 3, 0.67)
    tone(57, 149, 38, 3, 0.68)
    tone(48, 149, 62, 3.6, 0.66, 0.31)
    tone(48, 149, 69, 3.47, 0.51, -0.3)
    stem = norm(stg, -18) + norm(dr, -18.4) + norm(fx, -22)
    # stereo tail using a diffuse impulse response
    for i in range(2):
        length = 1.9
        a = np.arange(int(R * length)) / R
        ir = noise(length, 5100, 118) * np.exp(-a * 4.25)
        ir[:1400] = 0
        ir *= 0.39 / np.linalg.norm(ir)
        out = np.zeros(N + len(ir))
        bs = R * 4
        n = bs + len(ir)
        spec = np.fft.rfft(ir, n=n)
        for j in range(0, N, bs):
            seg = np.fft.irfft(np.fft.rfft(stem[j : j + bs, i], n=n) * spec, n=n)
            out[j : j + n] += seg[: len(out[j : j + n])]
        stem[:, i] += out[:N]
    t = np.arange(N) / R
    stem *= np.interp(t, [0, 42.35, 45.6, 46.45, 46.68, 63.23, 64.48], [1, 1, 0.44, 0.17, 1, 1, 0])[
        :, None
    ]
    return np.tanh(norm(stem, -13) * 0.97) * 0.91
