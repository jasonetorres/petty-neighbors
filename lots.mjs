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
await tap(dad, "Tasks");
await tap(dad, "work1");
for (let i = 0; i < 9; i++) await tap(dad, "gather");
await tap(dad, "landscape");
await tap(dad, "nextHouse");
await snap(dad, "cabin");
await tap(dad, "save");
await tap(dad, "Mail");
await dad.fill("textarea", "Mady! Check the doorstep <3");
await tap(dad, "send1");
await dad.waitForTimeout(300);
await tap(dad, "close");
const mady = await phone(
  375,
  667,
  "#" + (await dad.evaluate(() => localStorage.room)) + "-1",
);
await snap(mady, "empty");
await tap(mady, "Mail");
await mady.waitForTimeout(300);
await snap(mady, "inbox");
assert.match(await mady.locator(".note").innerText(), /Check the doorstep <3/);
await tap(mady, "scoop");
await mady.waitForTimeout(250);
await tap(mady, "close");
await tap(mady, "Pranks");
await tap(mady, "door");
await mady.waitForTimeout(500);
await dad.reload();
await dad.waitForTimeout(1400);
await snap(dad, "flaming");
for (let i = 0; i < 3; i++) {
  await dad.touchscreen.tap(195, 375);
  await dad.waitForTimeout(350);
}
assert.match(await dad.locator("output").innerText(), /Shoes/);
await tap(mady, "Yard");
await tap(mady, "camera");
await mady.waitForTimeout(250);
await tap(dad, "Rewards");
await tap(dad, "daily");
await dad.waitForTimeout(300);
await tap(dad, "close");
await tap(dad, "Pranks");
await tap(dad, "door");
await dad.waitForSelector(".duel");
await snap(dad, "paparazzi");
for (let j = 0; j < 3; j++) {
  const action = await dad.evaluate(
    () =>
      [...document.querySelectorAll(".duel button")].find(
        (b) =>
          b.querySelector("img").src ===
          document.querySelector(".duel>img").src,
      ).dataset.a,
  );
  await tap(dad, action);
}
await dad.waitForTimeout(450);
assert.match(await dad.locator("output").innerText(), /flaming/);
await browser.close();
