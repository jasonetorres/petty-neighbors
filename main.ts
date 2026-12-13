import { facade, interior, route, parts, options } from "./house";
import { newPlan, type Plan } from "./rules";
import { estimate, owned, amount, prices, stages, jobs } from "./rules";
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
  pageStart = 0,
  tool = 0,
  category = 0,
  editing = "",
  undo: number[][][] = [];
const saved = (id: number) => {
  const d = structuredClone(s.players[id].design ?? defaults(id));
  if (!s.players[id].built) d.house = 4;
  if (id || d.styled) return d;
  const look = [...d.look];
  look[2] = 7;
  look[6] = 2;
  if (look[1] === 6) look[1] = 1;
  return { ...d, look };
};
let letters = ["", ""],
  jobStep = 0;
const escapeText = (str: string) =>
  str.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function jobBoard() {
  const j = s.players[p].job!;
  const task = jobs[j.id];
  const x = 12 + Math.random() * 76,
    y = 47 + Math.random() * 21;
  hud.innerHTML =
    '<div class="score">' +
    task.name +
    " • " +
    jobStep +
    "/" +
    task.count +
    "<small>Tap the " +
    ["grass", "egg", "hen"][j.id] +
    " for " +
    task.pay +
    " coins total</small></div>" +
    btn("cancel", "Quit", "quit") +
    '<div class="target" style="left:' +
    x +
    "%;top:" +
    y +
    '%">' +
    btn("gather", icon(task.icon), j.id === 2 ? "hen" : "") +
    "</div>";
}
let move = "",
  which = 0,
  checks: number[] = [],
  round = 0,
  match = 0,
  deadline = 0,
  started = 0,
  passed = 0;
const costumes = ["frog", "gnome", "hen", "duck"];
async function attempt(action: string, id: number) {
  if (busy || editing) return;
  const actor = p;
  if (
    !(await sync()) ||
    p !== actor ||
    (menu !== "Pranks" && menu !== "Bag") ||
    editing
  )
    return;
  toast.innerText = "";
  const victim = s.players[1 - p];
  if (action === "door" && (victim.fire || s.players[p].coins < 20)) {
    say(victim.fire ? "Already on the doorstep" : "Need 20 coins");
    return;
  }
  move = action;
  which = id;
  passed = 0;
  checks = [
    ...(victim.placed.includes(10) ? [1] : []),
    ...(victim.camera ? [2] : []),
  ];
  close();
  lot = 1 - p;
  draw();
  trial();
}
function trial() {
  clearTimeout(trialTimer);
  round = 0;
  if (!checks.length) {
    endEdit();
    sync(move, which, passed);
    return;
  }
  editing = "trial";
  lastBeat = -1;
  started = performance.now();
  deadline = started + 8000;
  trialTimer = window.setTimeout(() => judge(false), 8000);
  if (checks[0] === 1) {
    hud.innerHTML =
      '<div class="studio duel"><h2>Alarm dance</h2><p>Tap on the beat when the star is in the green. Hit three beats!</p><div class="beat"><i></i></div>' +
      btn("beat", "Dance 0/3", "red") +
      "</div>";
  } else disguise();
}
function disguise() {
  match = Math.floor(Math.random() * 4);
  hud.innerHTML =
    '<div class="studio duel"><h2>Porch paparazzi</h2><p>Match three disguises in 8 seconds!</p>' +
    icon(costumes[match]) +
    '<div class="choices">' +
    Phaser.Utils.Array.Shuffle([0, 1, 2, 3])
      .map((j) => btn("mask" + j, icon(costumes[j])))
      .join("") +
    "</div><p>" +
    round +
    " / 3</p></div>";
}
function judge(ok: boolean) {
  if (!ok || performance.now() > deadline) {
    checks = [];
    trial();
    return;
  }
  if (++round === 3) {
    passed += checks.shift()!;
    trial();
    return;
  }
  if (checks[0] === 2) disguise();
  else hud.querySelector("button")!.innerText = "Dance " + round + "/3";
}
let lastBeat = -1,
  trialTimer = 0;

function remember() {
  localStorage.person = p;
  document.cookie =
    "petty=" +
    room +
    "-" +
    p +
    "; Max-Age=31536000; SameSite=Strict; Path=/; Secure";
}
let paint = 0,
  position = 67,
  walking = false,
  frontPart = 0;
let historyPlan: Plan[] = [];
function houseScreen() {
  const d = draft!,
    h = d.plan!;
  const view = editing === "tour";
  const bill = estimate(s.players[p], d);
  const back = btn("cancel", "×");
  const save = btn("save", bill ? "Pay " + bill : "Save", "red");
  const head =
    '<div class="tabs">' +
    back +
    (view
      ? names[lot] + "'s home"
      : btn("outside", "Exterior", editing === "outside" ? "red" : "") +
        btn("rooms", "Rooms", editing === "rooms" ? "red" : "") +
        save) +
    "</div>";
  if (editing === "outside") {
    hud.innerHTML =
      '<div class="studio architecture">' +
      head +
      '<div class="preview"><img src="' +
      facade(h, d.house).toDataURL() +
      '"></div><div class="chooser">' +
      btn("tierdown", "&lt;") +
      homes[d.house] +
      " • " +
      s.players[p].coins +
      " coins" +
      btn("tierup", "&gt;") +
      '</div><div class="cats">' +
      parts
        .map((part, i) => btn("part" + i, part, frontPart === i ? "red" : ""))
        .join("") +
      '</div><div class="choices">' +
      options[frontPart]
        .map((item, i) =>
          btn("finish" + i, item, h.front[frontPart] === i ? "red" : ""),
        )
        .join("") +
      "</div></div>";
    return;
  }
  const piece = (i: number) =>
    '<i style="background-position:' +
    (i % 3) * 50 +
    "% " +
    Math.floor(i / 3) * 50 +
    '%"></i>';
  const cells = h.tiles
    .map((tile, i) =>
      btn(
        "cell" + i,
        h.pieces[i] ? piece(h.pieces[i] - 1) : i === 67 ? "▼" : "",
        "floor f" + tile,
      ),
    )
    .join("");
  hud.innerHTML =
    '<div class="studio architecture">' +
    head +
    '<div class="floorplan">' +
    cells +
    (view ? '<img class="walker" src="' + icons[names[p]] + '">' : "") +
    "</div>" +
    (view
      ? "<small>Tap the floor to walk.</small>" + btn("cancel", "Back to yard")
      : '<div class="chooser">' +
        btn("rewind", "Undo") +
        interior[paint] +
        btn("tour", "Walk") +
        '</div><div class="palette">' +
        interior
          .map((item, i) =>
            btn(
              "brush" + i,
              i >= 6 && i < 15 ? piece(i - 6) : item,
              i === paint ? "red" : "",
            ),
          )
          .join("") +
        "</div>") +
    (view && lot === p ? btn("rooms", "Edit rooms") : "") +
    "</div>";
  if (view) stepTo(67);
}
function stepTo(i: number) {
  position = i;
  const walker = hud.querySelector<HTMLElement>(".walker")!;
  walker.style.left = (i % 8) * 12.5 + "%";
  walker.style.top = (Math.floor(i / 8) * 100) / 9 + "%";
}
async function cell(i: number) {
  const h = draft!.plan!;
  if (editing === "tour") {
    if (walking) return;
    const path = route(h, position, i);
    if (!path.length && position !== i) say("No clear path");
    walking = true;
    const current = hud.querySelector(".walker");
    for (const next of path) {
      if (!current?.isConnected) break;
      stepTo(next);
      await new Promise((r) => setTimeout(r, 140));
    }
    walking = false;
    return;
  }
  if (i === 67 && paint >= 4 && paint !== 5 && paint !== 15) {
    say("Keep the entrance clear");
    return;
  }
  historyPlan.push(structuredClone(h));
  if (historyPlan.length > 80) historyPlan.shift();
  if (paint < 6) {
    h.tiles[i] = paint;
    if (paint >= 4) h.pieces[i] = 0;
  } else if (paint === 15) {
    if (h.pieces[i]) h.pieces[i] = 0;
    else h.tiles[i] = 0;
  } else if (h.tiles[i] < 4) h.pieces[i] = paint - 5;
  else say("Choose a floor tile first");
  houseScreen();
}
function openHouse(view = false) {
  toast.innerText = "";
  if (!scene.ready || !online) {
    say("Connecting…");
    return;
  }
  close();
  if (!view) lot = p;
  draft = structuredClone(saved(lot));
  if (draft.house === 4) draft.house = 0;
  draft.plan ??= newPlan();
  editing = view ? "tour" : "outside";
  frontPart = paint = 0;
  historyPlan = [];
  houseScreen();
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
    btn(
      "save",
      estimate(s.players[p], d) ? "Pay " + estimate(s.players[p], d) : "Save",
      "red",
    ) +
    '</div><div class="tray"><div class="catalog">' +
    btn("shelf0", "Decor", pageStart === 0 ? "red" : "") +
    btn("shelf9", "Nature", pageStart === 9 ? "red" : "") +
    "<small>" +
    s.players[p].coins +
    ' coins</small></div><div class="tools">' +
    (tool === furniture.length
      ? "Tap a piece to remove"
      : furniture[tool] +
        " • " +
        (owned(s.players[p], tool) > amount(d, tool)
          ? "Owned"
          : prices[tool])) +
    btn("clear", "Clear") +
    btn("undo", "Undo") +
    '</div><div class="pieces">' +
    furniture
      .slice(pageStart, pageStart + 9)
      .map((name, i) =>
        btn(
          "tool" + (pageStart + i),
          '<i role="img" aria-label="' +
            name +
            '" style="background-image:url(/' +
            (pageStart ? "nature" : "garden") +
            ".png);background-position:" +
            (i % 3) * 50 +
            "% " +
            Math.floor(i / 3) * 50 +
            '%"></i>',
          pageStart + i === tool ? "red" : "",
        ),
      )
      .join("") +
    btn(
      "tool" + furniture.length,
      "Erase",
      tool === furniture.length ? "red" : "",
    ) +
    "</div></div>";
}
scene.place = (x, y) => {
  if (!draft || editing !== "landscape") return;
  const list = draft.garden;
  const old = structuredClone(list);
  if (tool === furniture.length) {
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
    if (y < 150 || y > 510) {
      say("Tap the lawn above the fence");
      return;
    }
    if (list.length >= 40) {
      say("Full yard • erase a piece first");
      return;
    }
    list.push([
      tool,
      Math.round(
        Math.max(tool === 9 ? 64 : 21, Math.min(tool === 9 ? 296 : 338, x)),
      ),
      Math.round(Math.max(170, Math.min(495, y))),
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
    const payload = JSON.stringify({
      room,
      op: crypto.randomUUID(),
      p,
      a,
      i,
      v,
      note: a === "send" ? letters[p] : undefined,
      design: a === "design" ? draft : undefined,
    });
    let res: Response | undefined;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt)
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        res = await fetch("/api/yard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: controller.signal,
        });
        if (res.ok || res.status === 409) break;
      } catch {
        res = undefined;
      } finally {
        clearTimeout(timeout);
      }
    }
    if (!res) throw Error();
    const data = await res.json();
    if (!data.s) throw Error();
    if (data.s.rev < s.rev) return res.ok;
    const changed = data.s.rev > s.rev;
    if (changed || !online || a) {
      s = data.s;
      online = true;
      draw();
      if (
        menu &&
        !(menu === "Inbox" && document.activeElement?.tagName === "TEXTAREA")
      )
        panel(menu);
    }
    if (data.msg) say(data.msg);
    return res.ok;
  } catch {
    online = false;
    if (a) say("Save unconfirmed • checking connection");
    draw();
  } finally {
    if (a) busy = false;
  }
}
const reconnect = () => {
  if (!busy && !document.hidden) sync();
};
window.addEventListener("online", reconnect);
document.addEventListener("visibilitychange", reconnect);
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
    btn(
      "Mail",
      s.players[p].unread || s.players[p].stink ? icon("letter") : "",
      "mailbox " + (s.players[p].unread ? "dot" : ""),
    ) +
    (home
      ? '<div class="shortcuts">' +
        btn("Tasks", "Tasks") +
        btn("landscape", "Build") +
        btn("architect", "House") +
        "</div>"
      : "") +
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
    case "Tasks":
      title = "Odd jobs";
      body =
        "<p>" +
        m.coins +
        " coins • Work as often as you like</p>" +
        jobs
          .map((j, i) =>
            row(
              j.icon,
              j.name,
              btn("work" + i, "Start"),
              j.count + " targets • +" + j.pay + " coins",
            ),
          )
          .join("") +
        "<p>" +
        ((m.built || 0) < 4
          ? "Next up • " +
            homes[m.built || 0] +
            " for " +
            stages[m.built || 0] +
            " coins"
          : "Fully upgraded!") +
        "</p>" +
        btn("landscape", "Build", "red");
      break;
    case "Inbox":
      title = "Mailbox";
      body =
        (m.stink
          ? row(
              "poo",
              "Special delivery!",
              btn("scoop", "Scoop"),
              "Smells like trouble",
            )
          : "") +
        "<p>To " +
        names[1 - p] +
        '</p><textarea maxlength="240" placeholder="Leave a note…">' +
        escapeText(letters[p]) +
        '</textarea><div class="tabs">' +
        btn("send0", "Send", "red") +
        btn("send1", icon("poo") + " Send poo") +
        "</div><small>Anyone with the invite can read these notes.</small>" +
        (s.letters ?? [])
          .map(
            (l) =>
              '<div class="note">' +
              (l.poo ? icon("poo") : "") +
              names[l.by] +
              "<small>" +
              new Date(l.at).toLocaleString() +
              "</small><span>" +
              escapeText(l.text) +
              "</span></div>",
          )
          .join("");
      break;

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
        "<p>Tap the lawn to walk, the house to manage your yard, or the mailbox for notes.</p>" +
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
        btn("landscape", "Build", "red") +
        btn("Tasks", "Tasks") +
        btn("style", "Stylist") +
        "</div><p>Tap a mess to scrub it clean. Security triggers once per purchase.</p>" +
        row(
          "camera",
          "Porch camera",
          m.camera ? "Armed" : btn("camera", "60 coins"),
          "Disguise challenge",
        ) +
        (m.fire ? row("sack", "Flaming poo", btn("stomp", "Stomp")) : "") +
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
          row(
            "sack",
            "Flaming poo",
            btn("door", "20 coins"),
            "Leave it on the doorstep",
          ) +
          row(
            "poo",
            "Dog delivery",
            btn("Mail", "Send"),
            "Straight to the mailbox",
          ) +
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
modal.addEventListener("input", (e) => {
  if (e.target instanceof HTMLTextAreaElement) letters[p] = e.target.value;
});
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
  !editing && i === -1
    ? openHouse(true)
    : editing
      ? undefined
      : i === -2
        ? panel("Inbox")
        : i === -3
          ? lot === p
            ? sync("stomp")
            : say("Run before they see you!")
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
    case "architect":
      openHouse();
      break;
    case "rooms":
    case "outside":
    case "tour":
      editing = a;
      houseScreen();
      break;
    case "tierup":
    case "tierdown":
      draft!.house = (draft!.house + (a === "tierup" ? 1 : 3)) % 4;
      houseScreen();
      break;
    case "part":
      frontPart = i;
      houseScreen();
      break;
    case "finish":
      draft!.plan!.front[frontPart] = i;
      houseScreen();
      break;
    case "brush":
      paint = i;
      houseScreen();
      break;
    case "cell":
      cell(i);
      break;
    case "rewind":
      if (historyPlan.length) draft!.plan = historyPlan.pop()!;
      houseScreen();
      break;
    case "Mail":
    case "Mailbox":
      panel("Inbox");
      if (s.players[p].unread) sync("read");
      break;
    case "send":
      if (!letters[p].trim() && !i) {
        say("Write a note first");
        return;
      }
      if (i && s.players[1 - p].stink) {
        say("They still have the last one!");
        return;
      }
      if (await sync("send", i)) {
        letters[p] = "";
        panel("Inbox");
      }
      break;
    case "scoop":
    case "camera":
    case "stomp":
      sync(a);
      break;
    case "door":
      attempt(a, 0);
      break;
    case "beat": {
      const cycle = (performance.now() - started) / 1200;
      if (Math.floor(cycle) === lastBeat) return;
      lastBeat = Math.floor(cycle);
      judge(Math.abs((cycle % 1) - 0.5) < 0.19);
      break;
    }
    case "mask":
      judge(i === match);
      break;
    case "work":
      if (await sync("work", i)) {
        close();
        lot = p;
        draw();
        editing = "job";
        jobStep = 0;
        toast.innerText = "";
        jobBoard();
      }
      break;
    case "gather": {
      const j = s.players[p].job!;
      if (++jobStep >= jobs[j.id].count) {
        endEdit();
        await sync("collect", j.id, j.ref);
        panel("Tasks");
      } else jobBoard();
      break;
    }
    case "clear":
      undo.push(draft!.garden);
      draft!.garden = [];
      renderEditor();
      break;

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
      pageStart = 0;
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
        if (editing === "rooms" || editing === "outside") {
          const plan = draft.plan!;
          if (
            plan.tiles.some(
              (t, i) =>
                i !== 67 &&
                t !== 4 &&
                !plan.pieces[i] &&
                !route(plan, 67, i).length,
            )
          ) {
            say("Add doorways so every room is reachable");
            return;
          }
        }
        if (estimate(s.players[p], draft) > s.players[p].coins) {
          say("Short on coins • try Tasks");
          return;
        }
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
    case "shelf":
      pageStart = tool = i;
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
      draft!.house = (draft!.house + (a === "nextHouse" ? 1 : 4)) % 5;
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
      attempt(a, i);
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
