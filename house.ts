import { Plan } from "./rules";
export const parts = ["Roof", "Siding", "Door", "Windows", "Trim", "Chimney"];
export const options = [
  ["Clay", "Slate", "Pine", "Berry"],
  ["Honey", "Cream", "Mint", "Lilac"],
  ["Teal", "Oak", "Red", "Blue"],
  ["Square", "Shutters", "Flowers", "Round"],
  ["Walnut", "White", "Navy", "Cedar"],
  ["None", "Left", "Right", "Twin"],
];
export const interior = [
  "Oak",
  "Tile",
  "Rose rug",
  "Blue rug",
  "Wall",
  "Doorway",
  "Bed",
  "Sofa",
  "Table",
  "Stove",
  "Fridge",
  "Tub",
  "Books",
  "Plant",
  "Desk",
  "Teddy",
  "Gaming rig",
  "Poster",
  "Lights",
  "Erase",
];
export function facade(plan: Plan, tier: number) {
  const c = document.createElement("canvas");
  c.width = 120;
  c.height = 112;
  const g = c.getContext("2d")!;
  const [r, s, d, v, t, ch] = plan.front;
  const line = "#382031",
    shadow = "#754138",
    light = "#ffefb9";
  const roof = ["#c35335", "#495984", "#448059", "#ab466b"][r],
    wall = ["#e7a354", "#ffdda1", "#97ceac", "#c49acb"][s],
    door = ["#23877e", "#a55628", "#bc3943", "#416bb0"][d],
    trim = ["#713922", "#fff1ce", "#324266", "#ba603c"][t];
  function fill(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function frame(x: number, y: number, w: number, h: number, color: string) {
    fill(x - 1, y - 1, w + 2, h + 2, line);
    fill(x, y, w, h, color);
    fill(x, y, w, 1, "#fff6ac88");
    fill(x, y + h - 2, w, 2, "#3e183657");
  }
  const width = 68 + tier * 12,
    l = 60 - width / 2,
    top = tier > 1 ? 43 : 66;
  function windowAt(x: number, y: number) {
    if (v === 1) frame(x - 10, y, 20, 12, door);
    frame(x - 6, y, 12, 13, trim);
    fill(x - 5, y + 1, 10, 10, "#ffb047");
    fill(x - 4, y + 1, 8, 6, light);
    fill(x - 1, y, 2, 12, shadow);
    fill(x - 5, y + 5, 10, 1, shadow);
    if (v === 3)
      for (const u of [-6, 4])
        for (const z of [0, 10]) fill(x + u, y + z, 2, 2, wall);
    frame(x - 7, y + 13, 14, 2, trim);
    if (v === 2) {
      for (let i = 0; i < 6; i++) {
        fill(x - 6 + i * 2, y + 11 - (i % 2), 3, 4, "#426837");
        fill(x - 6 + i * 2, y + 10 - (i % 2), 2, 2, i % 2 ? "#ff6b86" : light);
      }
    }
  }
  frame(l - 1, 94, width + 2, 7, "#917567");
  for (let x = l; x < l + width - 6; x += 8) frame(x, 95, 7, 4, "#b1987d");
  frame(l, top, width, 95 - top, wall);
  for (let y = top + 2; y < 95; y += 4) {
    fill(l, y, width, 1, "#75344741");
    fill(l, y + 1, width, 1, "#fff3a64a");
  }
  for (const x of [l, l + width - 3]) frame(x, top, 3, 95 - top, trim);
  if (tier >= 2) {
    for (const x of [34, 60, 86]) windowAt(x, 47);
    frame(l, 65, width, 3, trim);
  }
  for (const x of [
    60 - Math.floor(width * 0.29),
    60 + Math.floor(width * 0.29),
  ])
    windowAt(x, 74);
  frame(51, 71, 18, 26, trim);
  frame(53, 73, 14, 24, door);
  for (let x = 55; x < 66; x += 3) fill(x, 74, 1, 22, "#35193644");
  frame(56, 75, 8, 8, "#ffdc7a");
  fill(59, 75, 1, 8, shadow);
  fill(56, 79, 8, 1, shadow);
  fill(64, 87, 2, 2, "#ffdf66");
  for (let j = 0; j < 3; j++)
    frame(50 - j * 2, 97 + j * 3, 20 + j * 4, 2, "#c19272");
  for (const x of [l + 12, 120 - l - 21])
    if (ch === 3 || ch === (x < 60 ? 1 : 2)) {
      frame(x, top - 39, 9, 23, "#ab573f");
      frame(x - 2, top - 41, 13, 4, "#ad7157");
    }
  for (let j = 0; j < 7; j++) {
    const x = l + 14 - j * 3,
      y = top - 28 + j * 4;
    frame(x, y, 120 - 2 * x, 5, roof);
    for (let z = x + 3 + (j % 2) * 4; z < 119 - x; z += 8)
      fill(z, y, 1, 5, "#39183188");
  }
  frame(l - 5, top + 1, width + 10, 3, trim);
  if (tier >= 1) {
    for (let j = 0; j < 20; j++) {
      fill(60 - j, top - 16 + j, 2 * j + 1, 1, wall);
      for (const x of [58 - j, 60 + j]) frame(x, top - 18 + j, 2, 3, roof);
    }
    frame(57, top - 8, 6, 6, "#ffd573");
  }
  if (tier === 3) {
    for (const x of [14, 40, 77, 103]) frame(x, 70, 3, 28, trim);
    for (const x of [13, 77]) {
      frame(x, 90, 30, 2, trim);
      frame(x, 96, 30, 2, trim);
      for (let j = 0; j < 6; j++) fill(x + j * 5, 92, 2, 4, trim);
    }
  }
  return c;
}
export function route(plan: Plan, start: number, end: number) {
  const queue = [[start]],
    seen = new Set([start]);
  for (const path of queue) {
    const here = path[path.length - 1];
    if (here === end) return path.slice(1);
    for (const i of [here - 8, here + 8, here - 1, here + 1]) {
      if (
        i < 0 ||
        i >= 72 ||
        Math.abs((i % 8) - (here % 8)) > 1 ||
        plan.tiles[i] === 4 ||
        plan.pieces[i] ||
        seen.has(i)
      )
        continue;
      queue.push([...path, i]);
      seen.add(i);
    }
  }
  return [];
}
