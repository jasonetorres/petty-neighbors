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
await tap(dad, "Rewards");
await tap(dad, "daily");
await dad.waitForTimeout(300);
await tap(dad, "close");
await tap(dad, "architect");
await tap(dad, "finish2");
await tap(dad, "part3");
await tap(dad, "finish2");
await snap(dad, "outside");
await tap(dad, "rooms");
for (const [brush, tiles] of [
  [4, [3, 11, 19, 35, 43]],
  [5, [27]],
  [1, [0, 1, 2, 8, 9, 10]],
  [6, [5]],
  [7, [22]],
  [9, [0]],
  [10, [1]],
  [8, [17]],
  [13, [15]],
  [3, [45, 46, 53, 54]],
]) {
  await tap(dad, "brush" + brush);
  for (const t of tiles) await tap(dad, "cell" + t);
}
await snap(dad, "inside");
await dad.route("**/api/yard", async (route) => {
  if (route.request().postDataJSON().a === "design") {
    await route.abort();
    await dad.unroute("**/api/yard");
  } else await route.continue();
});
await tap(dad, "save");
await dad.waitForTimeout(1250);
await snap(dad, "built");
const mady = await phone(
  375,
  667,
  "#" + (await dad.evaluate(() => localStorage.room)) + "-1",
);
await tap(mady, "visit");
await mady.touchscreen.tap(187, 238);
await tap(mady, "cell21");
await mady.waitForTimeout(1800);
await snap(mady, "tour");
assert.equal(
  await mady.locator(".walker").evaluate((e) => e.style.left),
  "62.5%",
);
await browser.close();
