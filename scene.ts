import { facade } from "./house";
import { people } from "./tailor";
import Phaser from "phaser";
import { atlas, index, objects } from "./art";
import { names, Save, Design, defaults } from "./rules";
type Sprite = Phaser.GameObjects.Sprite;
export class Block extends Phaser.Scene {
  burning = false;
  hasHouse = false;
  ready = false;
  loaded = () => {};
  mode = -1;
  hero!: Sprite;
  rival!: Sprite;
  target = { x: 180, y: 421 };
  fx: Sprite[] = [];
  tiles: Sprite[] = [];
  shots: Sprite[] = [];
  score = 0;
  start = 0;
  next = 0;
  lane = 1;
  lives = 3;
  combo = 0;
  person = 0;
  spot = -1;
  onTap = (_i: number) => {};
  finish = (_v: number) => {};
  status = (_t: string) => {};
  placeMode = false;
  place = (_x: number, _y: number) => {};
  preload() {
    this.load.image("lot", "/lot.webp");
    this.load.spritesheet("homes", "/houses.png", {
      frameWidth: 384,
      frameHeight: 384,
    });

    this.load.spritesheet("nature", "/nature.png", {
      frameWidth: 192,
      frameHeight: 192,
    });
    this.load.spritesheet("garden", "/garden.png", {
      frameWidth: 192,
      frameHeight: 192,
    });
    this.load.image("field", "/field.png");
    this.load.image("road", "/road.png");
  }
  create() {
    this.textures.addSpriteSheet("sheet", atlas as any, {
      frameWidth: 24,
      frameHeight: 24,
    });
    this.textures.addSpriteSheet("people", people as any, {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.ready = true;
    this.loaded();
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) =>
      this.placeMode ? this.place(p.x, p.y) : this.touch(p.x, p.y),
    );
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (
        !this.placeMode &&
        p.isDown &&
        (this.mode === 0 || this.mode === 1 || (this.mode === -1 && p.y > 350))
      )
        this.touch(p.x, p.y);
    });
  }
  icon(key: string, x: number, y: number, size = 60) {
    if (names.includes(key))
      return this.add
        .sprite(x, y, "people", 4 * names.indexOf(key))
        .setDisplaySize(size, size);
    return this.add
      .sprite(x, y, "sheet", index[key])
      .setDisplaySize(size, size);
  }
  reset() {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.fx = [];
    this.tiles = [];
    this.shots = [];
  }
  yard(s: Save, p: number, lot: number, preview?: Design) {
    if (!this.ready || this.mode >= 0) return;
    this.reset();
    this.person = p;
    const d = preview ?? s.players[lot].design ?? defaults(lot);
    this.add.image(180, 360, "lot").setDisplaySize(360, 720);
    const house = preview ? d.house : s.players[lot].built ? d.house : 4;
    this.hasHouse = house !== 4;
    if (this.hasHouse) {
      const size = [148, 189, 216, 240][house];
      this.add.ellipse(180, 294, size * 0.82, 24, 0x402836, 0.24);
      if (d.plan) {
        if (this.textures.exists("custom")) this.textures.remove("custom");
        this.textures.addCanvas("custom", facade(d.plan, house));
        this.add
          .image(180, 306, "custom")
          .setOrigin(0.5, 0.95)
          .setDisplaySize(size, (size * 112) / 120);
      } else
        this.add
          .image(180, 306, "homes", house)
          .setOrigin(0.5, 0.91)
          .setDisplaySize(size, size);
    }
    for (const [id, x, y] of [...d.garden].sort((a, b) => a[2] - b[2])) {
      const size = [
        46, 70, 62, 86, 54, 64, 62, 55, 72, 132, 96, 74, 84, 60, 46, 60, 90, 66,
      ][id];
      if (id !== 9 && id !== 14)
        this.add.ellipse(x, y + size * 0.34, size * 0.7, 10, 0x391739, 0.28);
      this.add
        .image(x, y, id < 9 ? "garden" : "nature", id % 9)
        .setDisplaySize(size, size);
      if (id === 9)
        for (let j = 0; j < 3; j++) {
          const glint = this.add.ellipse(
            x - 24 + j * 21,
            y + 6 * Math.sin(j * 4),
            8,
            2,
            0xfffdd1,
            0.85,
          );
          this.tweens.add({
            targets: glint,
            x: "+=8",
            alpha: 0,
            delay: 300 * j,
            duration: 950,
            repeat: -1,
            yoyo: true,
          });
        }
    }
    if (preview) return;
    const owner = s.players[lot];
    this.burning = !!owner.fire;
    if (owner.camera) this.icon("camera", 255, 275, 65);
    if (owner.fire) {
      this.icon(owner.fire === 1 ? "poo" : "sack", 180, 323, 76);
      if (owner.fire > 1) {
        const flame = this.icon("blaze", 180, 298, 72);
        this.tweens.add({
          targets: flame,
          y: 291,
          angle: 9,
          scaleY: 3.7,
          duration: 155,
          yoyo: true,
          repeat: -1,
        });
      }
    }
    const slots = [
      [225, 295],
      [105, 465],
      [87, 428],
      [289, 410],
      [250, 448],
      [45, 395],
      [128, 332],
      [235, 388],
      [125, 454],
      [271, 113],
    ];
    for (const i of [...owner.placed, ...owner.mess]) {
      let [x, y] =
        i < 10
          ? slots[i]
          : [
              [107, 295],
              [251, 310],
              [78, 462],
              [289, 392],
              [120, 381],
              [273, 466],
              [155, 494],
              [223, 464],
            ][i - 10];
      for (let j = 0; j < (i < 10 ? 3 : 1); j++) {
        const obj = this.icon(
          objects[i],
          x + (j === 1 ? -23 : j === 2 ? 22 : 0),
          y + (j ? 13 : 0),
          j ? 41 : 66,
        ).setData("id", i);
        if (i < 10) this.fx.push(obj);
        this.tweens.add({
          targets: obj,
          y: obj.y - (i === 9 ? 14 : 4),
          angle: j ? 9 : -6,
          duration: 500 + 170 * j,
          yoyo: true,
          repeat: -1,
        });
      }
    }
    this.target = { x: 180, y: 420 };
    if (lot !== p) {
      const host = this.icon(names[lot], 180, 285, 56);
      this.tweens.add({
        targets: host,
        y: 287,
        duration: 800,
        yoyo: true,
        repeat: -1,
      });
    }
    const shadow = this.add.ellipse(180, 450, 34, 11, 0x382338, 0.36);
    this.hero = this.icon(names[p], 180, 420, 66);
    this.hero.setData("shadow", shadow);
    for (let i = 0; i < 9; i++) {
      const leaf = this.add.ellipse(
        Math.random() * 360,
        80 + Math.random() * 360,
        4,
        2,
        lot ? 0xffafd4 : 0xffef8d,
      );
      this.tweens.add({
        targets: leaf,
        x: "-=45",
        y: "+=100",
        angle: 250,
        alpha: 0,
        repeat: -1,
        duration: 3000 + i * 480,
      });
    }
  }
  touch(x: number, y: number) {
    const d = (obj: Sprite) => Math.hypot(obj.x - x, obj.y - y);
    switch (this.mode) {
      case -1: {
        if (this.burning && Math.abs(x - 180) < 29 && y > 270 && y < 349) {
          this.onTap(-3);
          return;
        }
        const hit = this.fx.find((o) => d(o) < 23);
        if (hit) {
          this.onTap(hit.getData("id"));
          return;
        }
        if (y > 488 && x > 208 && x < 258 && y < 565) {
          this.onTap(-2);
          return;
        }
        if (this.hasHouse && y > 130 && y < 315 && x > 75 && x < 285) {
          this.onTap(-1);
          return;
        }
        if (y > 145 && y < 530)
          this.target = {
            x: Phaser.Math.Clamp(x, 24, 336),
            y: Phaser.Math.Clamp(y, this.hasHouse ? 324 : 155, 497),
          };
        break;
      }
      case 0:
      case 1:
        this.target = {
          x: Phaser.Math.Clamp(x, 20, 340),
          y: Phaser.Math.Clamp(y, 110, 620),
        };
        break;
      case 2: {
        if (this.time.now < this.next) break;
        this.next = this.time.now + 340;
        if (y > 498) {
          this.hero.x = x;
          break;
        }
        this.fire(this.hero, x, y, 0);
        break;
      }
      case 3:
        this.lane = Math.floor(x / 120);
        break;
      case 4: {
        const obj = this.tiles.find((o) => o.visible && d(o) < 45);
        if (obj) {
          this.score = Math.max(0, this.score + (obj.getData("bad") ? -3 : 1));
          obj.visible = false;
          this.next = this.time.now + 140;
        }
        break;
      }
    }
  }
  fire(from: Sprite, x: number, y: number, bad: number) {
    const b = this.icon("ball", from.x, from.y, 48).setData({
      bad,
      x,
      y,
      t: this.time.now,
      ox: from.x,
      oy: from.y,
    });
    if (bad) b.setTint(0xff7766);
    this.shots.push(b);
  }
  launch(i: number) {
    this.reset();
    this.mode = i;
    this.start = this.time.now;
    this.next = 0;
    this.combo = 0;
    this.lane = 1;
    this.lives = 3;
    this.score = 0;
    const road = i === 3;
    this.cameras.main.setBackgroundColor(road ? 0x615875 : 0x99cf49);
    if (road)
      for (const y of [360, -360])
        this.fx.push(this.add.sprite(180, y, "road").setDisplaySize(360, 720));
    else this.add.image(180, 360, "field").setDisplaySize(360, 720);
    if (i === 0)
      for (let y = 155; y <= 555; y += 40)
        for (let x = 40; x < 340; x += 40)
          this.tiles.push(this.icon("grass", x, y, 92));
    if (i === 4)
      for (let y = 215; y < 540; y += 140)
        for (let x = 70; x < 360; x += 110) {
          this.add
            .ellipse(x, y + 20, 90, 36, 0x67392a)
            .setStrokeStyle(6, 0xc38440);
          this.tiles.push(this.icon("gnome", x, y, 124).setVisible(false));
        }
    this.target = { x: 180, y: 550 };
    this.hero = this.icon(
      i === 0 ? "mower" : road ? "cart" : names[this.person],
      180,
      550,
      95,
    ).setVisible(i !== 4);
    this.rival = this.icon(
      i === 1 ? "hen" : names[1 - this.person],
      100,
      190,
      88,
    ).setVisible(i === 1 || i === 2);
  }
  update(t: number, dt: number) {
    if (!this.hero?.active) return;
    const i = this.mode,
      h = this.hero,
      r = this.rival,
      sec = (t - this.start) / 1000,
      k = Math.min(dt, 50) / 1000;
    const dist = (a: Sprite, b: Sprite) => Math.hypot(a.x - b.x, a.y - b.y);
    if (i < 2) {
      const dx = this.target.x - h.x,
        dy = this.target.y - h.y,
        len = Math.hypot(dx, dy);
      const f = Math.min(1, ((i < 0 ? 125 : 310) * k) / (len || 1));
      h.x += dx * f;
      h.y += dy * f;
      if (i !== 0) {
        h.setFrame(
          4 * this.person +
            (len > 3
              ? [0, 1, 0, 2][Math.floor(t / 115) % 4]
              : t % 3800 < 125
                ? 3
                : 0),
        );
        h.flipX = dx < 0;
        h.scaleY = h.scaleX * (1 + 0.022 * Math.sin(t / 240));
        if (i < 0) {
          h.getData("shadow").setPosition(h.x, h.y + 30);
          return;
        }
      }
    }
    if (i === 0) {
      for (const o of this.tiles)
        if (o.visible && dist(o, h) < 30) {
          this.score++;
          o.visible = false;
        }
    } else if (i === 1) {
      if (t > this.next) {
        this.next = t + 780;
        this.spot = Math.random() * 6.28;
      }
      const a = dist(h, r) < 100 ? Math.atan2(r.y - h.y, r.x - h.x) : this.spot;
      r.x = Phaser.Math.Clamp(r.x + Math.cos(a) * k * 190, 32, 328);
      r.y = Phaser.Math.Clamp(r.y + Math.sin(a) * k * 190, 150, 530);
      r.flipX = Math.cos(a) > 0;
      r.angle = 10 * Math.sin(t / 60);
      if (dist(h, r) < 44) {
        this.score++;
        r.setPosition(h.x > 180 ? 50 : 310, h.y > 340 ? 160 : 520);
      }
    } else if (i === 2) {
      r.x = 180 + 135 * Math.sin(sec * 2.5);
      if (t > this.combo) {
        this.fire(r, h.x, h.y, 1);
        this.combo = t + 1650;
      }
      this.shots = this.shots.filter((b) => {
        const u = Math.min(
          1,
          (t - b.getData("t")) / (b.getData("bad") ? 980 : 390),
        );
        b.x = Phaser.Math.Linear(b.getData("ox"), b.getData("x"), u);
        b.y =
          Phaser.Math.Linear(b.getData("oy"), b.getData("y"), u) -
          50 * Math.sin(Math.PI * u);
        if (u < 1) return true;
        const bad = b.getData("bad"),
          obj = bad ? h : r;
        if (dist(b, obj) < 46) {
          if (bad) this.lives--;
          else this.score += 3;
          obj.setTint(0x55ddff);
          this.time.delayedCall(200, () => {
            if (obj.active) obj.clearTint();
          });
        }
        b.destroy();
        return false;
      });
    } else if (i === 3) {
      h.x += (60 + 120 * this.lane - h.x) * Math.min(1, k * 17);
      for (const l of this.fx) {
        l.y += k * 320;
        if (l.y >= 1080) l.y -= 1440;
      }
      if (t > this.next) {
        this.next = t + 700 - sec * 12;
        const lane = Math.floor(Math.random() * 3);
        this.tiles.push(
          this.icon("gnome", 60 + 120 * lane, 70, 92),
          this.icon("coin", 60 + 120 * ((lane + 1) % 3), 70, 70).setData(
            "coin",
            1,
          ),
        );
      }
      this.tiles = this.tiles.filter((o) => {
        o.y += k * (240 + sec * 12);
        if (dist(o, h) < 43) {
          if (o.getData("coin")) this.score += 4;
          else {
            this.lives--;
            this.cameras.main.shake(120, 0.02);
          }
        } else if (o.y < 700) return true;
        else if (!o.getData("coin")) this.score++;
        o.destroy();
        return false;
      });
    } else if (i === 4 && t > this.next) {
      this.next = t + 900 - sec * 21;
      this.tiles.forEach((o) => (o.visible = false));
      const o = Phaser.Utils.Array.GetRandom(this.tiles),
        bad = Math.random() < 0.2;
      o.setVisible(true)
        .setData("bad", bad)
        .setFrame(index[bad ? "hen" : "gnome"]);
      this.tweens.add({ targets: o, scale: { from: 2, to: 5 }, duration: 110 });
    }
    const left = Math.max(0, Math.ceil(20 - sec));
    this.status(
      left +
        "s   •   " +
        this.score +
        " pts" +
        ([2, 3].includes(i) ? "   •   " + this.lives + " lives" : ""),
    );
    if (!left || !this.lives || (i === 0 && this.score === 88)) {
      if (i === 0 && left) this.score += left * 5;
      this.mode = -1;
      this.finish(this.score);
    }
  }
}
