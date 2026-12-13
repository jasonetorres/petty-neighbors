import { icons } from "./art";
import { names } from "./rules";
const dyes = [
  "358cf0",
  "f54370",
  "44b967",
  "a267ed",
  "ffb12c",
  "444363",
  "fff4ce",
  "ff7047",
];
const hair = [
  "8a4935",
  "362939",
  "ffc555",
  "e0642f",
  "c7bfd3",
  "ec679c",
  "5259b5",
  "45251c",
];
const skin = ["ffdbb4", "ffbf80", "e49d69", "bb724c", "925038", "683934"];
export function tailor(p: number, look: number[], preview = false) {
  const [
    tone,
    cut,
    dye,
    hat,
    hue,
    eye,
    face,
    spec,
    top,
    shirt,
    leg,
    pants,
    shoe,
    feet,
    extra,
  ] = look;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!,
    k = "352236",
    w = "fff6dc",
    h = hair[dye],
    s = skin[tone],
    a = dyes[hue],
    t = dyes[shirt],
    b = dyes[pants],
    f = dyes[feet];
  const shade = (color: string, amt = -38) =>
    color
      .match(/../g)!
      .map((hex, i) =>
        Math.min(255, Math.max(0, parseInt(hex, 16) + amt + (i === 2 ? 12 : 0)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  const ell = (x: number, y: number, rx: number, ry: number, color: string) => {
    for (let j = -ry; j <= ry; j++) {
      const span = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
      g.fillStyle = "#" + color;
      g.fillRect(x - span, y + j, span * 2 + 1, 1);
    }
  };
  const rect = (x: number, y: number, l: number, r: number, color: string) => {
    g.fillStyle = "#" + color;
    g.fillRect(x, y, l, r);
  };
  function round(x: number, y: number, l: number, r: number, color: string) {
    ell(x, y, l + 1, r + 1, k);
    ell(x, y, l, r, shade(color));
    ell(x - 1, y - 1, l - 1, r - 1, color);
  }
  for (let pose = 0; pose < 4; pose++) {
    g.clearRect(0, 0, 64, 64);
    const step = [0, 1, -1, 0][pose];
    g.save();
    g.translate(0, step ? -1 : 0);
    if ([2, 3].includes(cut))
      round(32, cut === 3 ? 28 : 23, 16, cut === 3 ? 16 : 12, h);
    if (cut === 7 || cut === 8)
      for (const x of [16, 48]) {
        round(x, cut === 7 ? 22 : 9, 6, cut === 7 ? 13 : 6, h);
        ell(x, cut === 7 ? 13 : 10, 4, 2, a);
      }
    if (cut === 4) for (const x of [17, 47]) round(x, 12, 7, 7, h);
    for (const dir of [-1, 1]) {
      const x = 32 + dir * 5,
        y = step * dir * 2;
      round(x, 51 + y, 4, 6, leg === 0 ? b : s);
      if (leg === 1) round(x, 49 + y, 4, 3, b);
      round(x + dir, 57 + y, 5, 3, f);
      rect(x - 4 + dir, 58 + y, 9, 1, shoe === 1 ? shade(f) : w);
      rect(
        x - 2 + dir,
        55 + y,
        4,
        2,
        shoe === 2 ? s : shoe === 1 ? shade(f, 30) : w,
      );
      if (shoe === 1) rect(x - 3, 53 + y, 7, 3, f);
      const hand = 32 + dir * 11 - step * 2;
      round(hand, 44 - dir * step * 2, 3, 4, s);
      round(hand, 40 - dir * step * 2, 3, top ? 5 : 3, t);
    }
    round(32, 43, 9, 7, b);
    if (leg === 2) {
      round(32, 48, 11, 4, b);
      rect(23, 49, 19, 1, shade(b, 60));
    }
    round(32, 39, 9, 7, t);
    rect(25, 39, 14, 6, t);
    rect(25, 44, 15, 2, shade(t));
    if (top === 7) {
      rect(27, 36, 10, 10, "50308c");
      rect(29, 39, 6, 2, "ffdc39");
      rect(31, 37, 2, 6, "ffdc39");
      rect(25, 44, 14, 1, "ffc85b");
    }
    if (top === 5) {
      rect(29, 36, 6, 10, w);
      rect(37, 38, 3, 4, w);
      rect(22, 39, 3, 2, w);
      rect(39, 39, 3, 2, w);
    }
    if (top === 6) {
      for (const x of [30, 34]) ell(x, 39, 2, 2, "fc466d");
      ell(32, 41, 2, 2, "fc466d");
    }
    if (top === 1) {
      rect(30, 35, 5, 10, w);
      rect(29, 36, 1, 9, k);
      rect(35, 36, 1, 9, k);
      rect(37, 40, 3, 2, shade(t));
    }
    if (top === 2) {
      round(32, 36, 9, 2, t);
      rect(30, 37, 1, 5, w);
      rect(34, 37, 1, 4, w);
    }
    if (top === 3) for (const y of [39, 43]) rect(24, y, 16, 2, w);
    if (top === 4) {
      rect(26, 40, 13, 6, b);
      for (const x of [26, 36]) {
        rect(x, 35, 3, 6, b);
        rect(x + 1, 40, 1, 1, w);
      }
    }
    if (extra === 1) {
      round(32, 36, 10, 2, a);
      rect(25, 37, 4, 7, a);
    }
    if (extra === 2) round(32, 38, 2, 2, "ffbb23");
    if (extra === 3) {
      for (let i = 0; i < 10; i++) rect(38 - i, 36 + i, 3, 2, "803932");
      round(26, 45, 5, 4, "c36d32");
      rect(25, 45, 2, 2, w);
    }
    for (const x of [18, 46]) round(x, 25, 3, 4, s);
    round(32, 22, 13, 13, s);
    ell(32, 27, 12, 7, s);
    if (face === 1) {
      ell(32, 30, 11, 6, shade(h));
      ell(32, 27, 10, 5, s);
      ell(32, 31, 6, 3, h);
    }
    for (const x of [26, 38]) {
      rect(x - 2, 19, 5, 1, shade(h));
      rect(x - 1, 18, 4, 1, h);
      if (pose === 3) {
        rect(x - 2, 25, 5, 1, k);
      } else {
        ell(x, 24, 3, 3, w);
        ell(x, 24, 2, 3, k);
        rect(x - 1, 25, 3, 2, ["854331", "36a8de", "36a972", "8c4eba"][eye]);
        rect(x - 1, 22, 2, 2, "ffffff");
        rect(x - 2, 21, 5, 1, k);
      }
      const cheek = x === 26 ? 21 : 39;
      rect(cheek, 28, 4, 2, face === 4 ? "f47779" : shade(s, -24));
      if (face === 3)
        for (let j = 0; j < 3; j++)
          rect(cheek + j * 2, 28 + (j % 2), 1, 1, shade(s, -78));
    }
    if (spec) {
      rect(18, 22, 28, 1, k);
      for (const x of [26, 38]) {
        ell(x, 24, 5, 4, k);
        ell(x, 24, 4, 3, spec === 2 ? "383453" : "a2c9cd");
        ell(x, 24, 2, 2, k);
        rect(x - 2, 22, 2, 1, w);
      }
    }
    rect(31, 27, 2, 1, shade(s, -45));
    rect(30, 31, 5, 2, k);
    rect(29, 30, 1, 1, k);
    rect(35, 30, 1, 1, k);
    rect(31, 31, 3, 1, w);
    if (face === 5)
      for (const x of [26, 38]) {
        rect(x - 3, 21, 7, 2, k);
        rect(x + (x < 32 ? -4 : 3), 20, 2, 2, k);
      }
    if (face === 6) {
      ell(32, 32, 3, 1, "db4360");
      rect(30, 31, 3, 1, "ffadc7");
    }
    if (face === 2) {
      for (const side of [-1, 1]) {
        ell(32 + side * 4, 30, 4, 2, shade(h, -14));
        ell(32 + side * 3, 29, 3, 1, h);
        rect(31 + side * 8, 30, 2, 3, h);
        rect(31 + side * 4, 29, 2, 1, shade(h, 22));
      }
    }
    if (cut !== 6) {
      for (const x of [19, 45]) {
        round(x, 17, 2, cut === 3 ? 8 : 5, h);
      }
      ell(32, 13, 14, 7, k);
      ell(32, 13, 13, 6, h);
      ell(32, 17, 10, 4, s);
      for (const [x, y, r] of [
        [22, 14, 5],
        [28, 13, 5],
        [38, 12, 6],
        [43, 15, 3],
      ]) {
        ell(x, y, r, cut === 1 ? 5 : 3, shade(h));
        ell(x, y - 1, r, cut === 1 ? 5 : 3, h);
        rect(x - 2, y - 2, 3, 1, shade(h, 45));
      }
      if (cut === 2) {
        rect(20, 14, 24, 4, h);
        rect(28, 17, 1, 1, s);
      }
      if (cut === 5) round(32, 9, 5, 8, h);
      if (cut === 3)
        for (const x of [18, 46]) {
          ell(x, 28, 2, 8, h);
          rect(x, 22, 1, 6, shade(h, 48));
        }
    }
    if ([1, 3, 5].includes(hat)) {
      round(32, 11, 14, 8, a);
      ell(29, 9, 8, 5, shade(a, 25));
      if (hat === 3) {
        round(32, 3, 3, 2, w);
        round(32, 14, 15, 3, a);
      } else {
        round(hat === 5 ? 32 : 35, 15, hat === 5 ? 19 : 14, 2, shade(a));
        ell(32, 9, 3, 3, w);
        rect(31, 8, 2, 3, a);
      }
    }
    if (hat === 2) {
      for (const x of [16, 26]) {
        round(x, 10, 5, 5, a);
        rect(x - 2, 7, 3, 1, shade(a, 60));
      }
      round(21, 11, 3, 3, shade(a));
    }
    if (hat === 4) {
      for (const x of [23, 32, 41]) {
        round(x, 8, 2, 5, a);
        ell(x, 3, 1, 1, w);
      }
      round(32, 12, 10, 3, a);
      ell(32, 12, 2, 2, "fa3863");
    }
    g.restore();
    if (preview) return c.toDataURL();
    const ctx = people.getContext("2d")!,
      offset = (p * 4 + pose) * 64;
    ctx.clearRect(offset, 0, 64, 64);
    ctx.drawImage(c, offset, 0);
    if (!pose) icons[names[p]] = c.toDataURL();
  }
  return icons[names[p]];
}
export const people = document.createElement("canvas");
people.width = 512;
people.height = 64;
