# Welcome back, Mr Potter.

60 秒，1920 × 1080，24 fps。MP4 内嵌地图近景作为封面。独立播放器使用同目录的同名 JPG 和 MP4，播放第一帧是口令页。预览为 960 × 540，12 fps。

## 重建

在 paper-atlas 根目录执行。版本由 package-lock.json 锁定。本次制作使用 Node 22.17.1、Chrome 159.0.8154.113、FFmpeg 8.0.1 和 macOS 上的 Snell Roundhand 与 Baskerville 字体。换机器或字体时先复核封面和字幕。声音源文件清单见 audio/sources.json，保留 film/sound 内的原始配乐。

```sh
npm run build
node trailer/take.js
node trailer/mix.js
node trailer/take.js preview
node trailer/export.js preview
```

校样通过并确认正式渲染后，依次运行 `node trailer/take.js master` 和 `node trailer/export.js master`。开发期间使用 `npm run dev`，等待构建通过再取帧。各步骤串行执行。中断时重新运行原命令即可按帧号和摘要续算。同一构建只改声音或编码时无需重新取帧。导出核对封面字节、视频帧数、采样率、双声道、时长及完整解码。缓存目录记录在 .cache/trailer 下的同名文本文件中，每个目录内有 manifest.json，编码完成后另有 audit.json。

转场单独预览可运行 `node trailer/transition.js`。文件 Through the Doors.mp4 取自第 16 至 25 秒的高清画面和混音，单独预览的首尾音量有短暂淡入和淡出。

网页发布版与 GitHub README 附件版可运行 `node trailer/web.js`，直接复用同一批主片原始帧与混音进行 2-pass 编码：输出 1080p 24fps 网页成片（`media/welcome-back-mr-potter.mp4`、封面和独立播放器 `media/trailer.html`，用于仓库与 GitHub Pages）及 ≤ 10 MB 的 720p 24fps 附件版（`.cache/trailer/readme-inline.mp4`）。

## 分镜与来源

| 秒 | 画面 |
| --- | --- |
| 0–3 | 一秒显出口令，点击进入 |
| 3–11 | 展开纸件，推近城堡，停留五秒 |
| 11–19.25 | 找到脚印，跟随过桥、登阶 |
| 19.25–20.42 | 门廊四周渐暗，红毯上的脚印最后消失，门响余音接湖水声 |
| 20.42–20.58 | 黑场四帧，保留水声 |
| 20.58–35 | 船队从暗处浮现，依次切到礼堂、温室、球场、图书馆与炉火 |
| 35–46 | 万圣节、楼梯、魔药、圣诞礼物与镜中脚印 |
| 46–55 | 林间、塔桥、密道、飞钥匙、棋局、奔跑与宝石 |
| 55–60 | 欢迎语在黑底上停留，淡出 |

edit.js 定义机位、剪辑点与七句英文字幕。camera.ts 驱动项目的世界和镜头，沿用 film/stairs.ts 的阶梯取景调整。cards.ts 处理纸面与字卡，action.ts 控制钥匙。互动页与影片共用 src/trialProps.ts。网页在第七章第 08 幕播放棋局，第 11 幕展示宝石。移动棋子的七个实例绑定当前房间，在房间重建时解除绑定。

mix.js 只剪辑与混合现有录音。七句英文对白均用字幕呈现。混音只载入配乐、音效和圣诞器乐三份录音。保留原有 15 处音效，55 秒开始播放 Sound 制作的五秒原创圣诞短奏，通过滤波、回声与淡出表现距离。

片尾与开头共用 Italianno 字形、笔画比例和倾角。片尾缺少的七个字形取自原地图的 Pen.ttf，使用项目的 tools/brush.m 提取到 greeting.json。授权文件见 src/quill-license.txt。修改片尾文字时如需补充字符，可在项目根目录用以下命令重新提取。

```sh
clang -fobjc-arc -framework Foundation -framework CoreGraphics -framework CoreText tools/brush.m -o .cache/brush
.cache/brush '../活点地图·当前版存档/christmas/Pen.ttf' 'Wcbk,MP' > trailer/greeting.json
```

## 资源记录

单进程串行取帧。按 1,441 张 RGBA 画面估算约 11.13 GiB，启动前磁盘可用约 46 GiB。取帧预估 RAM 3 GiB，GPU 250 MiB。JPEG 帧和封面实占约 1,065 MiB，连续预览约 157 MiB。构建时缓存增长与两者相符。地图内存、模型统计与浏览器测试见 report.json，三轮交替复测的原始值和中位数见 comparison.json。

片尾重算 120 帧，进门到渡湖重算 102 帧，其余画面和封面复用原版。构建报告中的缓存增加来自留存上版的成片、音频及帧目录。未改变地图资产。
