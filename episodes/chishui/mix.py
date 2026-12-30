import numpy as np


def mix(episode, assets, read, voice, starts, N, R):
    score = read(episode / "score.wav")
    voice_track = np.zeros(N)
    for k, b in enumerate(starts):
        a = voice(k)[:, 0]
        offset = round(b * R)
        voice_track[offset : offset + len(a)] += (
            a
            * (10 ** (-20.2 / 20) / max(1e-6, np.sqrt(np.mean(a**2))))
            * (1.10 if k in [0, 3, 5, 8, 12, 13, 14, 15] else 1)
        )
    voice_track = np.tanh(voice_track * 1.66)
    env = np.mean(np.abs(voice_track.reshape(-1, 480)), axis=1)
    duck = np.convolve((env > 0.018) * 1.0, np.ones(24) / 24, "same")
    duck = np.interp(np.arange(N) / 480, np.arange(len(duck)) - 0.35, duck)
    music = score * (0.8 - 0.312 * duck[:, None])
    return 0.953 * np.tanh(voice_track[:, None] + music)
