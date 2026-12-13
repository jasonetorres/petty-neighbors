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
const room = await dad.evaluate(() => localStorage.room);
const mady = await phone(375, 667, "#" + room + "-1");
const delay = (ms) => dad.waitForTimeout(ms);
await tap(mady, "Pets");
mady.once("dialog", (d) => d.accept("Pickle"));
await tap(mady, "adopt3");
await delay(300);
await tap(mady, "feed");
await delay(300);
await tap(mady, "dress3");
await delay(300);
await snap(mady, "pets");
await tap(mady, "close");
await mady.reload();
await delay(1400);
await snap(mady, "petlawn");
for (const page of [dad, mady]) {
  await tap(page, "Social");
  await tap(page, "connect");
}
await dad.waitForSelector('[data-a="invite0"]', { timeout: 20000 });
await snap(dad, "social");
await tap(dad, "react2");
await delay(1800);
assert.match(await mady.locator("output").innerText(), /Truce/);
for (const page of [dad, mady]) await tap(page, "close");
await tap(dad, "visit");
await mady.touchscreen.tap(90, 370);
await delay(2400);
await snap(dad, "live");
await tap(dad, "Pranks");
await tap(dad, "raid0");
await delay(2400);
await snap(mady, "birds");
await tap(mady, "Yard");
await tap(mady, "sweep0");
for (let i = 0; i < 8; i++) await tap(mady, "tidy");
await delay(500);
await tap(dad, "Social");
await tap(dad, "invite0");
await tap(mady, "accept");
await delay(2400);
await dad.touchscreen.tap(70, 200);
await delay(2000);
await snap(mady, "race");
assert.match(await mady.locator(".score").innerText(), /Dad [1-9]/);
await delay(20100);
console.log(await mady.locator("output").innerText());
await browser.close();
