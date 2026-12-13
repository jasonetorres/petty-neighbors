import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const phone = async (width, height, hash = "") => {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  page.on("pageerror", (e) => console.log(e.message));
  page.setDefaultTimeout(3500);
  await page.goto((process.env.BASE || "http://localhost:5173") + "/" + hash);
  await page.waitForTimeout(1450);
  return page;
};
const dad = await phone(390, 844);
const snap = async (page, n) => page.screenshot({ path: "/tmp/" + n + ".png" });
await snap(dad, "home");
const tap = (page, a) =>
  page
    .locator('[data-a="' + a + '"]')
    .last()
    .tap();
import assert from "node:assert/strict";
await tap(dad, "landscape");
await tap(dad, "shelf9");
await dad.touchscreen.tap(105, 352);
await snap(dad, "pond");
await tap(dad, "tool14");
await dad.touchscreen.tap(173, 475);
await tap(dad, "save");
await dad.waitForTimeout(400);
const mady = await phone(
  375,
  667,
  "#" + (await dad.evaluate(() => localStorage.room)) + "-1",
);
await tap(mady, "visit");
await snap(mady, "pondvisit");
await dad.reload();
await dad.waitForTimeout(1200);
await tap(dad, "landscape");
await tap(dad, "clear");
await tap(dad, "shelf9");
await dad.touchscreen.tap(250, 398);
assert.equal(await dad.locator("[data-a=save]").innerText(), "Save");
await browser.close();
