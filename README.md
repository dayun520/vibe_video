# Vibe Video · 纸片动画工作室

三个竖屏动画工程，包含可编辑的镜头、角色动作、字幕、分句配音、音乐音效和成片。使用 Three.js、Canvas 2D、Remotion 动画函数、Python 和 FFmpeg。成片为 1080 × 1920、30 fps，含立体声。

| 工程名 | 成片 | 时长 | 预览 |
| --- | --- | --- | --- |
| [chishui](episodes/chishui) | [四渡赤水](四渡赤水.mp4) | 64.5 秒 | [GIF](四渡赤水-片段预览.gif) |
| [normandy](episodes/normandy) | [诺曼底登陆 · 不能炸的两座桥](诺曼底登陆-不能炸的两座桥.mp4) | 60 秒 | [GIF](诺曼底登陆-片段预览.gif) |
| [window](episodes/window) | [飞机舷窗为什么是圆角](飞机舷窗为什么是圆角.mp4) | 15 秒 | [GIF](飞机舷窗预览.gif) |

## 换台电脑继续开发

建议使用 **Python 3.12–3.14、Node.js 22 或 24（含 npm）、Chrome 或 Edge**。在 Windows 上安装时确保命令行能找到 `python`、`node` 和 `npm`。FFmpeg 由 Python 依赖提供。

```powershell
git clone https://github.com/dayun520/vibe_video.git
cd vibe_video
```

Windows 可以直接双击 **`preview.cmd`**，首次运行会安装依赖并打开《四渡赤水》的可拖动预览。修改代码后再次双击即可重新生成。也可以手动运行以下命令。

```powershell
python studio.py setup
python studio.py preview chishui
```

在浏览器打开本地文件 `out/chishui/index.html`。预览音频来自同目录的 `mix.wav`，两个文件要放在一起。预览由浏览器实时绘制，正式导出会逐帧渲染。修改代码后重新运行预览命令，再刷新页面。

首次安装需要联网。安装完成后，预览、混音和渲染已有内容都能离线运行。只有重新合成旁白会把对应文案发送给 Edge TTS。macOS 或 Linux 可用 `python3` 替代 `python`，并安装支持中文的字体。若找不到浏览器，可设置环境变量 `CHROME_PATH` 指向 Chrome 或 Edge 可执行文件。

## 从《四渡赤水》开始改

- **镜头与角色**在 [art.js](episodes/chishui/art.js)。搜索 `render()` 查看分镜顺序，`soldier()` 控制战士，`cross()` 控制过河，`mapScene()` 绘制路线。地图为路线示意。
- **旁白和时间轴**在 [episode.json](episodes/chishui/episode.json)。`lines` 从 0 编号，`start` 单位为秒。两部历史片共用各自的旁白起点和镜头切点。修改文案后，另行修改 `art.js` 中的 `captions` 字幕，再为改动的句子配音。舷窗篇的字幕及切点直接写在对应的 `art.js`。
- **声音**在 `voice/`，每句有 WAV 和词级时间 JSON。可替换为自己录制的 48 kHz、16 位 PCM 单声道 WAV。各期 `mix.py` 负责混音，`assets/effects.wav` 是舷窗篇和诺曼底篇共用的音效。
- **配乐**在 [orchestra.py](episodes/chishui/orchestra.py) 和 `score.wav`。第 10、20、30、46.67 秒分别对应四次渡河。改时间轴时检查重拍和字幕。

| 操作 | 命令 |
| --- | --- |
| 检查第四渡画面 | `python studio.py frame chishui --at 47.5` |
| 只渲染开头 3 秒 | `python studio.py render chishui --seconds 3` |
| 输出完整 MP4 | `python studio.py render chishui` |
| 只导出混音 | `python studio.py mix chishui` |
| 重新合成第 1 句并覆盖对应 WAV 和 JSON | `python studio.py voice chishui --line 0` |
| 重新合成全片旁白 | `python studio.py voice chishui --all` |
| 生成新配乐供试听 | `python studio.py score chishui` |

所有预览和导出都在 `out/<工程名>/`。完整成片为 `video.mp4`，试片为 `clip.mp4`。根目录保留首次发布的原片和 GIF。新配乐输出为 `out/chishui/score.wav`，试听满意后再手动替换工程中的 `episodes/chishui/score.wav`。

仅重新编写和合成《四渡赤水》配乐需要本机的 Windows 通用 MIDI 音色库 `gm.dls`。可以通过 `GM_DLS` 指定路径。仓库保留已合成的配乐，没有打包系统音色库。毛笔字使用 [Ma Shan Zheng](assets/font/OFL.txt)，字库随附 SIL OFL 许可。

## 开新一期

复制 `episodes/normandy` 到一个新目录，例如 `episodes/story`。命令行会自动识别包含 `episode.json` 的目录，用 `python studio.py preview story` 预览。先保持原有镜头数量，逐段换掉旁白、字幕、画面和音效。增减镜头时同步调整分镜函数、字幕数组、时间配置和混音逻辑。

本地生成的 `out/`、`.venv/`、`node_modules/` 都已忽略。浏览器配置和编码中间文件使用独立临时目录。换机器前提交并推送修改，回到另一台电脑后运行 `git pull --ff-only`，依赖文件有更新时再运行 `python studio.py setup`。
