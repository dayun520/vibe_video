import numpy as np


def mix(episode, assets, read, voice, starts, N, R):
    narr = np.zeros((N, 1))
    for k, start in enumerate(starts):
        a = voice(k)
        db = 20 * np.log10(np.sqrt(np.mean(a * a)))
        offset = int(start * R)

        narr[offset : offset + len(a)] += a * 10 ** ((-22.7 - db) / 20)

    # Carry over the original episode-transition sounds.
    fx = read(assets / "effects.wav")
    track = np.repeat(narr, 2, axis=1)

    def cut(at, s, e, db, speed):
        src = fx[int(s * R) : int(e * R)]
        w = np.arange(0, len(src) - 1, speed)
        q = w.astype(int)
        v = (w - q)[:, None]
        y = src[q] * (1 - v) + src[q + 1] * v
        n = int(R * 0.004)
        y[:n] *= np.linspace(0, 1, n)[:, None]
        y[-n:] *= np.linspace(1, 0, n)[:, None]
        ix = round(at * R)
        track[ix : ix + len(y)] += y * 10 ** (db / 20)

    for at in (3.44, 10.25, 18.30, 23.75, 26.27, 31.79, 37.36, 43.01, 48.69, 54.08):
        cut(at, 13.07, 13.63, -4, 0.85)
    for at in (6.87, 7.87, 8.87, 9.87):
        cut(at, 9.825, 10.16, -8, 1.11)
    cut(13.61, 0.018, 1.37, -4, 0.71)
    cut(21.81, 13.07, 13.68, -2, 1)
    cut(32.54, 9.79, 10.1, -6, 0.70)
    return np.tanh(track * 1.52) * 0.93
