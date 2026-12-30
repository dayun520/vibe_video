const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { pathToFileURL } = require("node:url");
const { pipeline } = require("node:stream/promises");
const puppeteer = require("puppeteer-core");
const esbuild = require("esbuild");

const [mode, episode, tmp, target, ffmpeg, value] = process.argv.slice(2);
const n = Number(value);
const config = JSON.parse(fs.readFileSync(path.join(episode, "episode.json"), "utf8"));
const interactive = mode === "preview";
const fps = 30;

function browserPath() {
  const env = process.env;
  const win = [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA]
    .filter(Boolean)
    .flatMap((base) => [
      path.join(base, "Google/Chrome/Application/chrome.exe"),
      path.join(base, "Microsoft/Edge/Application/msedge.exe"),
    ]);
  const paths = [
    env.CHROME_PATH,
    ...win,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const found = paths.find((p) => p && fs.existsSync(p));
  if (!found) throw new Error("找不到浏览器。请安装 Chrome 或 Edge，或用 CHROME_PATH 指定可执行文件。");
  return found;
}

async function buildPage() {
  const bundle = await esbuild.build({
    entryPoints: [path.join(episode, "art.js")],
    bundle: true,
    write: false,
    format: "iife",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const font =
    config.brush
      ? fs.readFileSync(path.resolve(__dirname, "../assets/font/MaShanZheng-Regular.ttf"), "base64")
      : "";
  const html = fs
    .readFileSync(path.join(__dirname, "player.html"), "utf8")
    .replace("/*CONFIG*/", () =>
      JSON.stringify({
        title: config.title,
        duration: config.duration,
        fps,
        interactive,
        font,
      }).replaceAll("<", "\\u003c"),
    )
    .replace("/*ART*/", () => bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"));
  const file = interactive ? target : path.join(tmp, "render.html");
  fs.writeFileSync(file, html);
  return pathToFileURL(file).href;
}

async function encode(page) {
  const enc = spawn(
    ffmpeg,
    [
      "-v",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      String(fps),
      "-vcodec",
      "mjpeg",
      "-i",
      "-",
      "-an",
      "-c:v",
      "libx264",
      "-threads",
      "8",
      "-crf",
      String(config.crf),
      "-preset",
      "veryfast",
      "-vf",
      "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      path.join(tmp, "visual.mp4"),
    ],
    { stdio: ["pipe", "inherit", "inherit"], windowsHide: true },
  );

  async function* frames() {
    for (let i = 0; i < n; i++) {
      if (i % 150 === 0) console.log(i + " / " + n);
      yield Buffer.from(await page.evaluate((index) => window.draw(index), i), "base64");
    }
  }
  try {
    const [[code]] = await Promise.all([once(enc, "close"), pipeline(frames(), enc.stdin)]);
    if (code !== 0) throw new Error("FFmpeg 导出失败，退出码 " + code);
  } finally {
    if (enc.exitCode === null) enc.kill();
  }
}

async function main() {
  const url = await buildPage();
  if (interactive) return;
  const browser = await puppeteer.launch({
    executablePath: browserPath(),
    headless: true,
    userDataDir: path.join(tmp, "browser-profile"),
    args: [
      "--no-first-run",
      "--disable-extensions",
      "--disable-background-networking",
      "--enable-webgl",
      "--mute-audio",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      ...(process.platform === "win32" ? ["--use-angle=d3d11"] : []),
    ],
  });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (err) => console.error(err.message));
    await page.goto(url);
    await page.evaluate(() => window.ready);
    if (mode === "frame") {
      const jpeg = await page.evaluate((index) => window.draw(index), n);
      fs.writeFileSync(target, Buffer.from(jpeg, "base64"));
    } else {
      await encode(page);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
