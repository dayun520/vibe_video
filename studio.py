"""Build, preview and render the three short films. Run python studio.py -h."""

import argparse
import asyncio
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import wave

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
EPISODES = ROOT / "episodes"
VENV = ROOT / ".venv"
PYTHON = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
RATE = 48000
FPS = 30
sys.dont_write_bytecode = True


def run(*args):
    subprocess.run(list(map(str, args)), cwd=ROOT, check=True)


def setup():
    if sys.version_info < (3, 12):
        raise SystemExit("请使用 Python 3.12 或更新版本运行 setup。")
    npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
    if not npm or not shutil.which("node"):
        raise SystemExit("请先安装 Node.js 20+ 和 npm。")
    if not PYTHON.exists():
        run(sys.executable, "-m", "venv", VENV)
    run(PYTHON, "-m", "pip", "install", "-r", ROOT / "requirements.txt")
    run(npm, "ci", "--no-audit", "--no-fund")
    print("依赖安装完成。运行 python studio.py preview chishui")


def work_root():
    if os.name == "nt":
        base = Path(os.environ["LOCALAPPDATA"]) / "Codex" / "Temp"
    else:
        base = Path(tempfile.gettempdir())
    work = base / "vibe_video" / "render"
    work.mkdir(exist_ok=True, parents=True)
    return work


def module(file):
    spec = importlib.util.spec_from_file_location(file.stem, file)
    obj = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(obj)
    return obj


def read(path):
    import numpy as np

    with wave.open(str(path), "rb") as f:
        if f.getframerate() != RATE or f.getsampwidth() != 2:
            raise ValueError(f"{path} 应为 48 kHz 16-bit PCM WAV")
        data = np.frombuffer(f.readframes(f.getnframes()), "<i2")
        return data.reshape((-1, f.getnchannels())).astype(float) / 32768


def save(path, audio):
    import numpy as np

    if audio.ndim != 2 or audio.shape[1] != 2 or not np.isfinite(audio).all():
        raise ValueError("混音数据异常，请检查每句旁白和伴奏。")
    with wave.open(str(path), "wb") as f:
        f.setnchannels(2)
        f.setframerate(RATE)
        f.setsampwidth(2)
        f.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())


def mix(folder, config, output):
    starts = [line["start"] for line in config["lines"]]
    samples = round(config["duration"] * RATE)

    def voice(i):
        audio = read(folder / "voice" / f"line{i}.wav")
        end = starts[i] + len(audio) / RATE
        if audio.shape[1] != 1 or starts[i] < 0 or end > config["duration"] + 1e-6:
            raise ValueError(f"第 {i} 句需要单声道，且不能超出片长。")
        return audio

    audio = module(folder / "mix.py").mix(folder, ASSETS, read, voice, starts, samples, RATE)
    if len(audio) != samples:
        raise ValueError("混音长度与片长不符。")
    save(output, audio)


async def narrate(folder, config, indices, temp, ffmpeg):
    import edge_tts

    for i in indices:
        data = config["lines"][i]
        print(i, data["text"])
        stream = edge_tts.Communicate(
            data["text"],
            config["voice"],
            rate=data["rate"],
            pitch=data["pitch"],
            boundary="WordBoundary",
        )
        markers = []
        with (temp / "voice.mp3").open("wb") as mp3:
            async for part in stream.stream():
                if part["type"] == "audio":
                    mp3.write(part["data"])
                if part["type"] == "WordBoundary":
                    markers.append(
                        [
                            part["text"],
                            round(part["offset"] / 1e7, 3),
                            round(part["duration"] / 1e7, 3),
                        ]
                    )
        run(
            ffmpeg,
            "-v",
            "error",
            "-y",
            "-i",
            temp / "voice.mp3",
            "-ac",
            1,
            "-ar",
            RATE,
            temp / f"line{i}.wav",
        )
        end = data["start"] + len(read(temp / f"line{i}.wav")) / RATE
        if end > config["duration"] + 1e-6:
            raise SystemExit(f"第 {i} 句超出片长，请调高 rate 或缩短文案。未更新旁白。")
        if markers and i + 1 < len(config["lines"]):
            spoken_end = data["start"] + markers[-1][1] + markers[-1][2]
            if spoken_end > config["lines"][i + 1]["start"]:
                print(f"请试听第 {i} 句结尾，可能与下一句重叠。")
        (temp / f"line{i}.json").write_text(
            json.dumps(markers, ensure_ascii=False) + "\n", encoding="utf-8"
        )
    for i in indices:
        for ext in ("wav", "json"):
            shutil.copyfile(temp / f"line{i}.{ext}", folder / "voice" / f"line{i}.{ext}")


def main():
    parser = argparse.ArgumentParser(description="纸片动画制作工具")
    actions = parser.add_subparsers(dest="action", required=True)
    actions.add_parser("setup", help="安装 Python 和 Node.js 依赖")
    names = sorted(d.name for d in EPISODES.iterdir() if (d / "episode.json").is_file())
    for name, desc in [
        ("preview", "生成可拖动播放的本地 HTML"),
        ("render", "导出 1080×1920 MP4"),
        ("frame", "按秒导出单帧"),
        ("mix", "混合已有旁白和配乐"),
        ("voice", "联网重配旁白，覆盖指定音频和词级时间标记"),
        ("score", "在本机重新合成四渡赤水配乐，输出到 out"),
    ]:
        command = actions.add_parser(name, help=desc)
        command.add_argument("episode", choices=["chishui"] if name == "score" else names)
        if name == "frame":
            command.add_argument("--at", type=float, default=0, help="秒")
        if name == "render":
            command.add_argument("--seconds", type=float, help="只渲染开头若干秒，输出 clip.mp4")
        if name == "voice":
            group = command.add_mutually_exclusive_group(required=True)
            group.add_argument("--line", type=int, help="旁白索引，从 0 开始")
            group.add_argument("--all", action="store_true", help="重新生成全部旁白")

    args = parser.parse_args()
    if args.action == "setup":
        return setup()
    if not PYTHON.exists():
        parser.error("请先运行 python studio.py setup")
    if Path(sys.prefix).resolve() != VENV.resolve():
        return run(PYTHON, "-B", "-X", "utf8", ROOT / "studio.py", *sys.argv[1:])

    import imageio_ffmpeg

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    folder = EPISODES / args.episode
    config = json.loads((folder / "episode.json").read_text(encoding="utf-8"))
    out = ROOT / "out" / args.episode
    out.mkdir(parents=True, exist_ok=True)
    duration = config["duration"]
    with tempfile.TemporaryDirectory(dir=work_root(), ignore_cleanup_errors=True) as name:
        tmp = Path(name)
        if args.action == "voice":
            ids = range(len(config["lines"]))
            if args.line is not None:
                if args.line not in ids:
                    parser.error(f"句子索引范围 0–{len(ids)-1}")
                ids = [args.line]
            asyncio.run(narrate(folder, config, ids, tmp, ff))
            print(folder / "voice")
            return
        if args.action == "score":
            save(out / "score.wav", module(folder / "orchestra.py").orchestra())
            print(out / "score.wav")
            return
        if args.action != "frame":
            mix(folder, config, tmp / "mix.wav")
        if args.action == "mix":
            target = out / "mix.wav"
            shutil.copyfile(tmp / "mix.wav", target)
        else:
            param = 0
            if args.action == "frame":
                if not 0 <= args.at < duration:
                    parser.error("截图时间应在片长范围内。")
                param = int(args.at * FPS)
                target = out / f"frame-{param:04}.jpg"
            if args.action == "preview":
                target = out / "index.html"
                shutil.copyfile(tmp / "mix.wav", out / "mix.wav")
            if args.action == "render":
                if args.seconds is not None:
                    if not 1 / FPS <= args.seconds <= duration:
                        parser.error("试片时长应介于一帧和完整片长之间。")
                    duration = round(args.seconds * FPS) / FPS
                param = round(duration * FPS)
                target = out / ("clip.mp4" if args.seconds is not None else "video.mp4")
            run("node", ROOT / "tools" / "render.cjs", args.action, folder, tmp, target, ff, param)
            if args.action == "render":
                level = (
                    "I=-15.5:TP=-1.7:LRA=8" if args.episode == "window" else "I=-15:TP=-1.7:LRA=9"
                )
                run(
                    ff,
                    "-v",
                    "error",
                    "-y",
                    "-i",
                    tmp / "visual.mp4",
                    "-i",
                    tmp / "mix.wav",
                    "-map",
                    "0:v:0",
                    "-map",
                    "1:a:0",
                    "-c:v",
                    "copy",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "224k",
                    "-ar",
                    RATE,
                    "-af",
                    "loudnorm=" + level,
                    "-metadata",
                    "title=" + config["title"],
                    "-movflags",
                    "+faststart",
                    "-t",
                    duration,
                    tmp / "movie.mp4",
                )
                shutil.copyfile(tmp / "movie.mp4", target)
        print(target)


if __name__ == "__main__":
    main()
