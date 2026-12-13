import Phaser from "phaser";
import "@fontsource/pixelify-sans/700.css";
import "@fontsource/vt323";
import "./style.css";
import { icons, objects } from "./art";
import { Block } from "./scene";
import { names, tricks, items, games, cost, fresh, Save } from "./rules";
import { type Design, defaults, homes, features, furniture } from "./rules";
import { tailor } from "./tailor";
const scene = new Block();
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 360,
  height: 720,
  parent: "yard",
  scene,
  pixelArt: true,
  backgroundColor: "#91d7ef",
  audio: { noAudio: true },
});
const hud = document.querySelector("section")!,
  modal = document.querySelector("aside")!,
  toast = document.querySelector("output")!;
const cookie = document.cookie.match(
  /(?:^|; )petty=([a-f0-9]{32})-([01])(?:;|$)/,
);
const invite = location.hash.slice(1).split("-");
const joined = /^[a-f0-9]{32}$/.test(invite[0]);
const room = joined
  ? invite[0]
  : localStorage.room || cookie?.[1] || crypto.randomUUID().replaceAll("-", "");
localStorage.room = room;
let p = joined
    ? Number(invite[1] === "1")
    : Number((localStorage.person ?? cookie?.[2]) === "1"),
  lot = p;
remember();
if (joined) history.replaceState(null, "", "/");
let s: Save = fresh(),
  busy = false,
  online = false,
  menu = "",
  tab = 0,
  clean = -1,
  count = 0,
  game = 0,
  timer = 0;
const icon = (k: string) => '<img alt="" src="' + icons[k] + '">';
const btn = (a: string, t: string, c = "") =>
  '<button class="' + c + '" data-a="' + a + '">' + t + "</button>";
const row = (k: string, title: string, action: string, desc = "") =>
  "<article>" +
  icon(k) +
  "<div>" +
  title +
  "<small>" +
  desc +
  "</small></div>" +
  action +
  "</article>";
let draft: Design | undefined,
  tool = 0,
  category = 0,
  editing = "",
  undo: number[][][] = [];
const saved = (id: number) => {
  const d = s.players[id].design ?? defaults(id);
  if (id || d.styled) return d;
  const look = [...d.look];
  look[2] = 7;
  look[6] = 2;
  if (look[1] === 6) look[1] = 1;
  return { ...d, look };
};
function remember() {
  localStorage.person = p;
  document.cookie =
    "petty=" +
    room +
    "-" +
    p +
    "; Max-Age=31536000; SameSite=Strict; Path=/; Secure";
}
function renderEditor() {
  if (!draft) return;
  const d = draft;
  if (editing === "style") {
    const labels = Object.keys(features);
    const label = labels[category],
      values = features[label];
    hud.innerHTML =
      '<div class="studio"><h2>' +
      names[p] +
      " • Stylist" +
      btn("cancel", "×") +
      '</h2><div class="model"><img src="' +
      tailor(p, d.look, true) +
      '"></div><div class="chooser">' +
      btn("back", "&lt;") +
      label +
      btn("next", "&gt;") +
      '</div><div class="choices">' +
      values
        .map((name, i) =>
          btn("pick" + i, name, d.look[category] === i ? "red" : ""),
        )
        .join("") +
      '</div><div class="cats">' +
      labels
        .map((name, i) => btn("cat" + i, name, i === category ? "red" : ""))
        .join("") +
      '</div><div class="tabs">' +
      btn("resetLook", "Reset") +
      btn("save", "Save look", "red") +
      "</div></div>";
    return;
  }
  scene.yard(s, p, p, d);
  hud.innerHTML =
    '<div class="designBar">' +
    btn("cancel", "×") +
    btn("prevHouse", "&lt;") +
    "<span>" +
    homes[d.house] +
    "</span>" +
    btn("nextHouse", "&gt;") +
    btn("save", "Save", "red") +
    '</div><div class="tray"><div class="tools">' +
    (tool === 9
      ? "Tap a piece to remove"
      : furniture[tool] + " • Tap lawn to place") +
    btn("undo", "Undo") +
    '</div><div class="pieces">' +
    [...furniture, "Erase"]
      .map((name, i) =>
        btn(
          "tool" + i,
          i === 9
            ? "×"
            : '<i style="background-position:' +
                (i % 3) * 50 +
                "% " +
                Math.floor(i / 3) * 50 +
                '%"></i>',
          i === tool ? "red" : "",
        ),
      )
      .join("") +
    "</div></div>";
}
scene.place = (x, y) => {
  if (!draft || editing !== "landscape") return;
  const list = draft.garden;
  const old = structuredClone(list);
  if (tool === 9) {
    let best = 42,
      hit = -1;
    list.forEach(([, a, b], i) => {
      const dist = Math.hypot(x - a, y - b);
      if (dist < best) {
        hit = i;
        best = dist;
      }
    });
    if (hit === -1) return;
    list.splice(hit, 1);
  } else {
    if (y < 320 || y > 510) {
      say("Tap the lawn above the fence");
      return;
    }
    if (list.length >= 16) {
      say("Full yard • erase a piece first");
      return;
    }
    list.push([
      tool,
      Math.round(Math.max(21, Math.min(338, x))),
      Math.round(Math.max(337, Math.min(485, y))),
    ]);
  }
  undo.push(old);
  renderEditor();
};
function endEdit() {
  editing = "";
  draft = undefined;
  scene.placeMode = false;
  draw();
}

function say(t: string) {
  toast.innerText = t;
  clearTimeout(timer);
  timer = window.setTimeout(() => (toast.innerText = ""), 3100);
}
async function sync(a = "", i = 0, v = 0) {
  if (busy) {
    if (a) say("Saving • try again");
    return;
  }
  busy = !!a;
  try {
    const res = await fetch("/api/yard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room,
        p,
        a,
        i,
        v,
        design: a === "design" ? draft : undefined,
      }),
    });
    const data = await res.json();
    if (!data.s) throw Error();
    if (!a && data.s.rev < s.rev) return;
    const changed = data.s.rev > s.rev;
    if (changed || !online || a) {
      s = data.s;
      online = true;
      draw();
      if (menu) panel(menu);
    }
    if (data.msg) say(data.msg);
    return res.ok;
  } catch {
    online = false;
    say("Disconnected • changes not saved");
    draw();
  } finally {
    if (a) busy = false;
  }
}
setInterval(() => {
  if (!document.hidden && scene.mode < 0 && !busy) sync();
}, 10000);
function draw() {
  if (scene.mode >= 0 || editing) return;
  names.forEach((_, i) => tailor(i, saved(i).look));
  const m = s.players[p],
    home = p === lot;
  scene.yard(s, p, lot);
  const tabs = ["Yard", "Bag", "Pranks", "Games", "Shop"];
  hud.innerHTML =
    "<header>" +
    btn(
      "Profile",
      icon(names[p]) +
        "<div>" +
        names[p] +
        "<small>LV " +
        (1 + Math.floor(m.xp / 100)) +
        '<meter value="' +
        (m.xp % 100) +
        '" max="100"></meter></small></div>',
      "profile",
    ) +
    btn("Shop", icon("coin") + m.coins, "coins") +
    btn("Gazette", icon("news"), "square") +
    "</header>" +
    '<div class="sign">' +
    names[lot] +
    "&rsquo;s Yard</div>" +
    '<div class="actions">' +
    btn(
      "Rewards",
      icon("gift"),
      "square " +
        (m.daily !== new Date().toISOString().slice(0, 10) ? "dot" : ""),
    ) +
    btn(
      "visit",
      (home ? "Visit " + names[1 - p] : "Go Home") + "  &nbsp; &gt;",
      "visit",
    ) +
    btn("Rankings", icon("trophy"), "square") +
    "</div>" +
    "<nav>" +
    tabs.map((t) => btn(t, icon(t) + t, t === "Pranks" ? "red" : "")).join("") +
    "</nav>";
  if (!online)
    hud.insertAdjacentHTML(
      "beforeend",
      '<small class="offline">Connecting...</small>',
    );
}
function close() {
  modal.hidden = true;
  menu = "";
}
function panel(key: string) {
  menu = key;
  modal.hidden = false;
  const m = s.players[p],
    n = s.players[1 - p],
    all = [...tricks, ...items];
  let body = "",
    title = key;
  switch (key) {
    case "Profile":
      body =
        btn("style", "Style character", "red") +
        row(
          names[p],
          names[p],
          btn("swap", "Switch"),
          "Play as " + names[1 - p],
        ) +
        "<p>Pair your phones. Send this private link to " +
        names[1 - p] +
        ". Anyone with it can play either side.</p>" +
        btn("share", "Invite " + names[1 - p]) +
        "<p>Tap the lawn to walk, the house to manage your yard, or the mailbox for news.</p>" +
        btn("Rewards", "Achievements") +
        "<p>On iPhone, open in Safari and choose Share → Add to Home Screen. Keep your private link to restore this yard.</p>" +
        btn("backup", "My link") +
        btn("restore", "Restore");
      break;
    case "Rewards":
      body =
        row(
          "gift",
          "Daily coins",
          m.daily === new Date().toISOString().slice(0, 10)
            ? "Claimed"
            : btn("daily", "Get 75"),
        ) +
        [
          ["First strike", m.hits, 1],
          ["Clean sweep", m.clean, 3],
          ["Champion", m.wins, 5],
          ["Landscaper", m.placed.length, 4],
          ["Arcade ace", m.best.filter(Boolean).length, 5],
        ]
          .map(([label, value, goal]) =>
            row(
              "trophy",
              String(label),
              Number(value) >= Number(goal) ? "Earned" : value + " / " + goal,
            ),
          )
          .join("");
      break;
    case "Yard":
      title = names[p] + "'s Yard";
      body =
        '<div class="tabs">' +
        btn("landscape", "Design yard", "red") +
        btn("style", "Stylist") +
        "</div><p>Tap a mess to scrub it clean. Security triggers once per purchase.</p>" +
        m.mess
          .map((i) => row(objects[i], all[i], btn("clean" + i, "Clean")))
          .join("") +
        items
          .map((label, j) =>
            row(
              objects[j + 10],
              label,
              m.placed.includes(j + 10)
                ? btn("toggle" + (j + 10), "Store")
                : m.bag[j + 10]
                  ? btn("toggle" + (j + 10), "Place")
                  : btn("decor", "Buy"),
              ["Stops a prank", "Returns a prank"][j] || "Garden decor",
            ),
          )
          .join("");
      break;
    case "Shop":
      body =
        '<div class="tabs">' +
        btn("stock", "Pranks", !tab ? "red" : "") +
        btn("decor", "Upgrades", tab ? "red" : "") +
        "</div><p>" +
        m.coins +
        " coins • Purchases go to Bag</p>" +
        all
          .map((label, i) =>
            Number(i >= 10) !== tab
              ? ""
              : row(
                  objects[i],
                  label,
                  i >= 12 && (m.bag[i] || m.placed.includes(i))
                    ? "Owned"
                    : btn("buy" + i, icon("coin") + cost(i)),
                  i < 10
                    ? "+" + (10 + 2 * i) + " XP"
                    : i === 10
                      ? "Blocks one prank"
                      : i === 11
                        ? "Reflects one prank"
                        : "Garden decor",
                ),
          )
          .join("");
      break;
    case "Bag":
    case "Pranks":
      body =
        all
          .map((label, i) => {
            if ((key === "Bag" && !m.bag[i]) || (key === "Pranks" && i >= 10))
              return "";
            return row(
              objects[i],
              label,
              !m.bag[i]
                ? btn("buy" + i, icon("coin") + cost(i))
                : i >= 10
                  ? btn("toggle" + i, "Place")
                  : n.mess.includes(i)
                    ? "Active"
                    : btn("prank" + i, "Use"),
              "In bag × " + m.bag[i],
            );
          })
          .join("") || "<p>Your bag is empty.</p>" + btn("Shop", "Browse shop");
      if (key === "Pranks")
        body =
          "<p>Buy supplies, then use them at " +
          names[1 - p] +
          "&rsquo;s yard.</p>" +
          body;
      break;
    case "Gazette":
      title = "The Petty Post";
      body =
        "<p>Maple Lane • Neighborhood edition</p>" +
        [...s.news, "All quiet on Maple Lane. Suspiciously quiet."]
          .map((t) => "<blockquote>" + t + "</blockquote>")
          .join("");
      break;
    case "Games":
    case "Rankings":
      body =
        "<p>Set a score to challenge your neighbor. Winner takes 50 coins.</p>" +
        games
          .map((label, i) => {
            const d = s.duels[i];
            return row(
              ["mower", "hen", "ball", "cart", "gnome"][i],
              label,
              btn("game" + i, d && d.by !== p ? "Beat" : "Play"),
              key === "Games"
                ? d
                  ? names[d.by] + " scored " + d.score
                  : "Open challenge"
                : "Dad " +
                    s.players[0].best[i] +
                    " • Mady " +
                    s.players[1].best[i],
            );
          })
          .join("") +
        btn(
          key === "Games" ? "Rankings" : "Games",
          key === "Games" ? "Leaderboard" : "Challenges",
        );
      break;
    case "How":
      title = games[game];
      body =
        "<p>" +
        [
          "Drag the mower across every tuft. Finish early for a time bonus.",
          "Chase the hen with your finger. Catch it as often as possible.",
          "Aim ahead of your rival. Tap your bottom row to dodge incoming balloons.",
          "Tap a lane to steer. Collect coins and avoid gnomes.",
          "Tap gnomes before they hide. Hens cost 3 points.",
        ][game] +
        "</p>" +
        btn("start", "Start • 20s");
      break;
  }
  modal.innerHTML =
    '<div class="panel"><h2>' +
    title +
    btn("close", "×") +
    '</h2><div class="scroll">' +
    body +
    "</div></div>";
}
function scrub(i: number) {
  if (lot !== p) {
    say("Only the owner can clean up");
    return;
  }
  if (i !== clean) {
    clean = i;
    count = 0;
  }
  const left = 3 + Math.floor(i / 3) - ++count;
  if (left > 0) say("Scrub! Tap " + left + " more");
  else {
    clean = -1;
    sync("clean", i);
  }
}
scene.onTap = (i) =>
  i === -2
    ? panel("Gazette")
    : i < 0
      ? panel(lot === p ? "Yard" : "Pranks")
      : scrub(i);
scene.status = (t) => {
  hud.querySelector("b")!.textContent = t;
};
scene.finish = (v) => {
  draw();
  panel("Games");
  say(v + " points");
  sync("score", game, v);
};
document.addEventListener("click", async (e) => {
  const b = (e.target as Element).closest("button");
  if (!b) {
    if (e.target === modal) close();
    return;
  }
  const [, a, num] = b.dataset.a!.match(/^(\D+)(\d*)$/)!,
    i = Number(num);
  switch (a) {
    case "restore": {
      const link = prompt("Paste your private neighborhood link");
      const hash = link?.match(/#([a-f0-9]{32}-[01])$/)?.[1];
      if (hash) {
        location.hash = hash;
        location.reload();
      } else if (link) say("Invalid link");
      break;
    }
    case "backup":
      prompt(
        "Keep this private link to restore this player on another device",
        location.origin + "/#" + room + "-" + p,
      );
      break;
    case "style":
    case "landscape":
      if (!online || !scene.ready) {
        say("Still connecting");
        break;
      }
      close();
      toast.innerText = "";
      editing = a;
      lot = p;
      draft = structuredClone(saved(p));
      category = 0;
      tool = 0;
      undo = [];
      scene.placeMode = a === "landscape";
      renderEditor();
      break;
    case "cancel":
      endEdit();
      break;
    case "save":
      if (!busy && draft) {
        const ok = await sync("design");
        if (ok) endEdit();
      }
      break;
    case "cat":
      category = i;
      renderEditor();
      break;
    case "pick":
      draft!.look[category] = i;
      renderEditor();
      break;
    case "resetLook":
      draft!.look = defaults(p).look;
      renderEditor();
      break;
    case "next":
    case "back":
      category = (category + (a === "next" ? 1 : 14)) % 15;
      renderEditor();
      break;
    case "tool":
      tool = i;
      renderEditor();
      break;
    case "undo":
      if (undo.length) draft!.garden = undo.pop()!;
      renderEditor();
      break;
    case "prevHouse":
    case "nextHouse":
      draft!.house = (draft!.house + (a === "nextHouse" ? 1 : 3)) % 4;
      renderEditor();
      break;

    case "close":
      close();
      break;
    case "visit":
      lot = 1 - lot;
      close();
      draw();
      break;
    case "swap":
      lot = p = 1 - p;
      remember();
      close();
      draw();
      break;
    case "share": {
      const url = location.origin + "/#" + room + "-" + (1 - p);
      try {
        if (navigator.share)
          await navigator.share({ url, title: "Petty Neighbors" });
        else {
          await navigator.clipboard.writeText(url);
          say("Invite copied");
        }
      } catch {
        prompt("Copy your invite", url);
      }
      break;
    }
    case "stock":
    case "decor":
      tab = Number(a === "decor");
      panel("Shop");
      break;
    case "clean":
      close();
      lot = p;
      draw();
      scrub(i);
      break;
    case "prank":
      lot = 1 - p;
      close();
      draw();
      sync(a, i);
      break;
    case "toggle":
      lot = p;
      sync(a, i);
      break;
    case "daily":
    case "buy":
      sync(a, i);
      break;
    case "game":
      game = i;
      panel("How");
      break;
    case "start":
      if (!scene.ready) {
        say("Loading artwork...");
        return;
      }
      close();
      toast.innerText = "";
      hud.innerHTML =
        '<div class="score">' +
        games[game] +
        "<b></b></div>" +
        btn("quit", "Quit", "quit");
      scene.launch(game);
      break;
    case "quit":
      scene.mode = -1;
      draw();
      panel("Games");
      break;
    default:
      panel(a);
  }
});
document.addEventListener("gesturestart", (e) => e.preventDefault());
scene.loaded = draw;
draw();
sync();
