#!/usr/bin/env node

const path = require('path');

async function main() {
  const args = process.argv.slice(2);
  const htmlPath = args[0];
  const outputPath = args[1];
  const width = parseInt(args[2]) || 794;
  const scale = parseInt(args[3]) || 2;

  if (!htmlPath || !outputPath) {
    console.error('Usage: node capture.js <html> <png> [width=794] [scale=2]');
    process.exit(1);
  }

  let chromium;
  try {
    chromium = require('playwright').chromium;
  } catch {
    console.error('Playwright not found. Run: npm install && npx playwright install chromium');
    process.exit(1);
  }

  const resolvedHtml = path.resolve(htmlPath);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: scale });

  await page.goto('file://' + resolvedHtml, { waitUntil: 'networkidle' });

  const bodyHeight = await page.evaluate(() =>
    Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)
  );
  await page.setViewportSize({ width, height: bodyHeight });

  await page.screenshot({
    path: path.resolve(outputPath),
    type: 'png',
    clip: { x: 0, y: 0, width, height: bodyHeight }
  });

  await browser.close();
  console.log('OK: ' + path.resolve(outputPath) + ' ' + (width * scale) + 'x' + (bodyHeight * scale));
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
