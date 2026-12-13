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
await tap(dad, "Profile");
await tap(dad, "style");
for (const [i, j] of [
  [1, 4],
  [2, 3],
  [3, 4],
  [4, 4],
  [7, 2],
  [9, 3],
  [14, 1],
]) {
  await tap(dad, "cat" + i);
  await tap(dad, "pick" + j);
}
await snap(dad, "stylist");
await tap(dad, "save");
for (let n = 0; n < 3; n++) {
  await tap(dad, "Tasks");
  await tap(dad, "work2");
  for (let j = 0; j < 12; j++) await tap(dad, "gather");
  await tap(dad, "close");
}
await tap(dad, "Yard");
await tap(dad, "landscape");
await tap(dad, "nextHouse");
for (const [i, x, y] of [
  [3, 92, 425],
  [1, 126, 496],
  [2, 295, 490],
  [0, 80, 546],
]) {
  await tap(dad, "tool" + i);
  await dad.touchscreen.tap(x, y);
}
await snap(dad, "design");
await tap(dad, "save");
await tap(dad, "Profile");
await dad.reload();
await dad.waitForTimeout(1400);
await snap(dad, "saved");
const room = await dad.evaluate(() => localStorage.room);
const mady = await phone(375, 667, "#" + room + "-1");
await snap(mady, "cherry");
await tap(mady, "visit");
await snap(mady, "visit");
const state = await (
  await mady.request.post(
    (process.env.BASE || "http://localhost:5173") + "/api/yard",
    {
      data: { room, p: 1 },
    },
  )
).json();
assert.equal(state.s.players[0].design.garden.length, 4);
assert.equal(state.s.players[0].design.look[7], 2);
await tap(mady, "Yard");
await tap(mady, "style");
await snap(mady, "small");
await tap(mady, "cancel");
await tap(mady, "Yard");
await tap(mady, "landscape");
await tap(mady, "nextHouse");
await tap(mady, "nextHouse");
await snap(mady, "moon");
await browser.close();
