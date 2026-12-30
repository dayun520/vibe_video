import numpy as np


def mix(episode, assets, read, voice, starts, N, R):
    bg = read(episode / "music.wav")
    fx = read(assets / "effects.wav")
    t = np.arange(N) / R

    def volume(keys):
        return 10 ** (np.interp(t, *zip(*keys))[:, None] / 20)

    v = np.zeros((N, 1))
    for i, start in enumerate(starts):
        g = [-0.5, 0.2, 0.95, 0.8][i]
        line = voice(i)
        idx = int(start * R)
        v[idx : idx + len(line)] += line * (10 ** (g / 20))
    mix = (
        bg
        * volume(
            [
                (0, -6),
                (0.37, -11.5),
                (2.35, -11.5),
                (2.62, -8),
                (3.1, -11.5),
                (6.24, -11.5),
                (6.52, -8.5),
                (6.94, -11.5),
                (9.3, -11),
                (9.76, -14),
                (10.15, -13),
                (10.65, -8),
                (11.03, -11.6),
                (13.83, -11.6),
                (14.05, -6),
                (14.94, -3),
                (14.999, -60),
            ]
        )
        + fx
        * volume(
            [
                (0, 1),
                (1.4, 1),
                (1.55, -2),
                (2.93, -2),
                (3.8, 9),
                (6.5, 9),
                (7.4, 0),
                (9.6, 6),
                (10.2, 6),
                (10.66, 1),
                (13.1, 3),
            ]
        )
        + v
    )
    mix = np.tanh(mix * 1.85) * 0.92
    return mix
