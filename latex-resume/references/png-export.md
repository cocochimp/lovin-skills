# 本地 PNG 导出与检查

从已保存的单文件 HTML 出图，优先使用 Playwright 全页截图；当 npm 安装或 Chromium 下载受网络限制时，回退系统 Edge 无界面方案。两条路径都只访问本地文件，不上传内容，未获确认前不安装依赖。

## 方案一：Playwright 全页截图（默认）

首次使用在 skill 目录安装依赖：

```bash
cd .claude/skills/latex-resume
npm install
npx playwright install chromium
```

导出 2 倍分辨率 PNG，宽度默认按 A4 白纸 `794`，高度自动测量：

```bash
node assets/capture.js "$PWD/resume.html" "$PWD/resume.png" 794 2
```

- 脚本读取 `body.scrollHeight` 后设置视口，按 `deviceScaleFactor` 全页截图，不丢底部内容。
- 输出像素宽度应为 `width × scale`，例如 `794 × 2` 得到 `1588` 宽，高度按内容等比放大。

## 方案二：Edge 无界面回退

无法安装 Playwright 时，先生成一份纯白底的临时 HTML，注入覆盖样式把背景改白、去掉纸张外边距和阴影，再用系统 Edge 截图。

```bash
edge='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
width=794
height=1600
scale=2
profile="$(mktemp -d "${TMPDIR:-/tmp/resume-edge.XXXXXX}")"
source_url="$(node -e 'process.stdout.write(require("node:url").pathToFileURL(process.argv[1]).href)' "$PWD/resume-clean.html")"

"$edge" --headless=new --disable-gpu --no-first-run \
  --user-data-dir="$profile" --hide-scrollbars \
  --window-size="$width,$height" --force-device-scale-factor="$scale" \
  --screenshot="$PWD/resume.png" "$source_url"
```

- 使用隔离的临时浏览器配置，不复用用户正在运行的 Edge 窗口。
- 高度按简历内容预估，截完打开核对，底部留白过多或内容被裁时调整 `height` 重导，不直接修图。
- 无 node 环境时，`source_url` 可手写为 `file://` 加绝对路径，中文路径保持原样。

## 尺寸核对

```bash
sips -g pixelWidth -g pixelHeight "$PWD/resume.png"
```

- 像素宽度应等于 `width × scale`，与上面的预期值一致再进入验收。
- 同一份简历重复导出时使用新文件名，避免覆盖已确认成品。

## 交付前检查

打开实际导出的 PNG 逐项核对：

- 中文字体正常，无方框、乱码或回退字体导致的错位。
- 姓名、求职意向、联系方式、时间与 HTML 源文件一致。
- 指标数字完整且加粗，分节横线对齐，无文字被边缘裁切。
- 纯白底无灰边、无滚动条、无多余白屏，分页位置不截断条目。

发现问题时回到 HTML 源文件修改并重新导出，只报告实际生成的文件和完成的检查。
