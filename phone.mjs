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
  await page.goto("http://localhost:5173/" + hash);
  await page.waitForTimeout(1450);
  return page;
};
const dad = await phone(390, 844);
const snap = async (page, n) => page.screenshot({ path: "/tmp/" + n + ".png" });
await snap(dad, "home");
const tap = (page, a) => page.locator('[data-a="' + a + '"]').tap();
await tap(dad, "Pranks");
await tap(dad, "buy0");
await dad.waitForTimeout(300);
await tap(dad, "prank0");
await dad.waitForTimeout(400);
const mady = await phone(
  375,
  667,
  "#" + (await dad.evaluate(() => localStorage.room)) + "-1",
);
await snap(mady, "mady");
await tap(mady, "Yard");
await tap(mady, "clean0");
for (let j = 0; j < 2; j++) await mady.touchscreen.tap(234, 273);
await mady.waitForTimeout(300);
console.log(await mady.locator("output").textContent());
await tap(dad, "Games");
for (let i = 0; i < 5; i++) {
  await tap(dad, "game" + i);
  await tap(dad, "start");
  await dad.waitForTimeout(450);
  await dad.touchscreen.tap(70, 190);
  await dad.waitForTimeout(500);
  await snap(dad, "game" + i);
  await tap(dad, "quit");
}
await tap(dad, "game0");
await tap(dad, "start");
await dad.touchscreen.tap(50, 165);
await dad.waitForTimeout(21100);
console.log(await dad.locator("output").innerText());
await snap(dad, "results");
await browser.close();
