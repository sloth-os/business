import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const svg = await readFile(
  new URL("../public/icons/icon.svg", import.meta.url),
  "utf8",
);
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ||
  (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [size, filename] of [
    [192, "icon-192"],
    [512, "icon-512"],
    [512, "maskable-512"],
    [180, "apple-touch-icon"],
  ]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<style>html,body{margin:0;width:100%;height:100%}svg{display:block;width:100%;height:100%}</style>${svg}`,
    );
    await page.screenshot({
      path: new URL(`../public/icons/${filename}.png`, import.meta.url)
        .pathname,
    });
  }
} finally {
  await browser.close();
}
