# 活点地图 · 夜游

30 秒，九镜，16∶9。打开项目根目录的《活点地图·夜游·分镜台.html》，点击播放。暂停时选择镜头会看到该镜头的代表帧，播放时选择镜头从切点开始。页面内嵌纸模、羊皮纸、缩略图和原创配乐，可离线运行。另有一份 768 × 432 的 MP4 分镜预览，以 32 张关键画面剪辑。

## 重建

在 paper-atlas 目录运行。基于 Git cfbb7c0 和通过检查的地图 21556ac416b44482，沿用 package-lock.json、Chrome 159.0.8154.113、Node 22.17.1 和 FFmpeg 8.0.1。

1. 用 npm run build 检查地图。npm run dev 也会执行相同构建并监听地图工程。
2. 用 node film/test.js 测试分镜和落点，用 node film/take.js 生成小样。film/shots.js 管理镜头切点和路线，film/camera.ts 调用 src/world.ts、src/render.ts、src/motion.ts 以及纸面图案。film/stairs.ts 只调整短片中的台阶旁岩片，检查九级踏面的遮挡。
3. 用 node film/finish.js 输出定格分镜 MP4，node film/board.js 输出可实时播放的分镜台，node film/verify-board.js 验证浏览器播放和选镜。film/sound 中的原始 WAV 来自 Sound，混音提高 12.6 dB。音轨没有剪切或变速。
4. 用户确认正式全片渲染后，node film/take.js --all 按清单补拍 1080p 帧，node film/finish.js --full 合成并校验成片。拍摄和编码分离，改动编码设置无需重拍。浏览器串行，帧号、散列和尺寸写入 .cache/frames-构建标识/manifest.json。

## 本次验证

地图 35 项测试与浏览器检查通过，模型和上一版相同，报告无错误或警告。原报告保存在 .cache/film-before/report.json。1280 × 800 地图实测首帧 1010 ms，全景 9.3 ms，展开 10.1 ms，跟随 5.9 ms，Chrome 进程驻留 754.88 MiB。含室内图形资源估算 157.54 MiB。短片的 1080p 单浏览器预算为 3 GiB 内存、约 250 MiB 图形资源和 5.7 GiB 磁盘，后者含 720 帧未压缩 RGBA 和编码余量。现场磁盘余量约 47 GiB。

小样共 32 张，约 6 MiB。分镜预览经完整解码，视频和立体声音轨均为 30 秒，24 fps 容器，含重复持帧。音频实测约 −18.3 LUFS，真峰值 −2.2 dBTP。分镜台已测 1320 × 840 和 390 × 844 布局、九镜跳转及播放暂停。
