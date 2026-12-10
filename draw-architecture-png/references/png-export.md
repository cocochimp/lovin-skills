# 本地 PNG 导出与检查

从已保存的 HTML 与内联 SVG 出图。让页面仅包含图形内容且无外边距，截图窗口按 SVG 的 `viewBox` 设置。独立 SVG 先临时包进 HTML，不要维护第二份内容。

## Chrome 无界面导出

以下为 macOS 示例。按当前图替换文件名、画布尺寸；其他平台把 `chrome` 改为现有的 Chrome 或 Chromium 可执行文件。

```bash
source_html="$PWD/architecture.html"
output_png="$PWD/architecture.png"
chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
width=1280
height=1146
scale=2

test -f "$source_html" && test ! -e "$output_png" &&
profile="$(mktemp -d "${TMPDIR:-/tmp}/architecture-chrome.XXXXXX")" &&
source_url="$(node -e 'process.stdout.write(require("node:url").pathToFileURL(process.argv[1]).href)' "$source_html")" &&
"$chrome" --headless --disable-gpu --disable-background-networking --no-first-run \
  --no-default-browser-check --user-data-dir="$profile" \
  --window-size="$width,$height" --force-device-scale-factor="$scale" \
  --screenshot="$output_png" "$source_url" &&
sips -g pixelWidth -g pixelHeight "$output_png"
```

- 使用隔离的临时浏览器配置，不复用用户浏览器。导出只访问本地源文件，不上传内容。
- 尺寸应为 `width × scale`、`height × scale`。例如 `1280 × 1146` 应得到 `2560 × 2292`；DSH 图使用 `1360 × 1220`，应得到 `2720 × 2440`。其他平台用本机的等效尺寸检查工具。
- 命令成功后打开实际 PNG，检查中文字体、画布边缘、节点连线、箭头方向和图内图例。需要重导时改源文件，先输出为新的文件名，避免覆盖既有成品。
