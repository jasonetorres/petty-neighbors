export const names = ["Dad", "Mady"],
  games = [
    "Lawn Mowing Race",
    "Chicken Catch",
    "Balloon Battle",
    "Cart Rally",
    "Whack-a-Gnome",
  ];
export const tricks = [
  "Egg Express",
  "Paper Trail",
  "Rubber Ducks",
  "Gnome Invasion",
  "Paint Spill",
  "Chicken Run",
  "Balloon Blitz",
  "Mushroom Bloom",
  "Frog Parade",
  "Alien Landing",
];
export const items = [
  "Motion alarm",
  "Boomerang trap",
  "Garden gnome",
  "Duck pond pal",
  "Prize hen",
  "Mushroom patch",
  "Solar lantern",
  "Lucky frog",
];
export const cost = (i: number) =>
  i < 10 ? 10 + i * 10 : [45, 70, 35, 45, 55, 65, 85, 100][i - 10];
const player = () => ({
  design: undefined as Design | undefined,
  plus: undefined as ReturnType<typeof extras> | undefined,
  coins: 100,
  camera: false,
  unread: false,
  stink: false,
  fire: 0,
  built: 0,
  stock: undefined as number[] | undefined,
  job: undefined as { id: number; ref: number } | undefined,
  xp: 0,
  daily: "",
  bag: Array(18).fill(0) as number[],
  placed: [] as number[],
  mess: [] as number[],
  best: games.map(() => 0),
  wins: 0,
  clean: 0,
  hits: 0,
});
export const fresh = () => ({
  players: [player(), player()],
  letters: [] as {
    by: number;
    text: string;
    poo: boolean;
    id: number;
    at: number;
  }[],
  news: [] as string[],
  races: [] as {
    key: string;
    game: number;
    by: number;
    score: number;
    settled: boolean;
  }[],
  duels: games.map(() => null as null | { by: number; score: number }),
  rev: 0,
});
export type Save = ReturnType<typeof fresh>;
export function play(
  s: Save,
  p: number,
  a: string,
  i: number,
  v: number,
  design?: Design,
  note?: string,
) {
  const me = s.players[p],
    other = s.players[1 - p],
    day = new Date().toISOString().slice(0, 10);
  const report = (line: string) => {
    s.news.unshift(line);
    s.news.length = Math.min(20, s.news.length);
  };
  if (!me || !Number.isInteger(i) || i < 0 || i >= 18)
    throw Error("Invalid move");
  let msg = "Done!";
  function defense() {
    const alarm = other.placed.includes(10);
    if (alarm) {
      other.placed.splice(other.placed.indexOf(10), 1);
      if (!(v & 1)) return 10;
    }
    if (other.camera) {
      other.camera = false;
      if (!(v & 2)) return 12;
    }
    return other.placed.includes(11) ? 11 : 0;
  }
  rollover(s);
  const e = extra(me),
    r = extra(other),
    pet = e.pets[e.active];
  if (
    a === "adopt" &&
    i < 4 &&
    typeof note === "string" &&
    note.trim() &&
    note.length <= 16 &&
    !e.pets.some((q) => q.kind === i)
  ) {
    const fee = e.pets.length ? (i === 3 ? 120 : 50) : 0;
    if (me.coins < fee) throw Error();
    me.coins -= fee;
    e.active =
      e.pets.push({ name: note.trim(), kind: i, gear: 0, bond: 0 }) - 1;
    msg = "Welcome, " + note.trim() + "!";
  } else if (a === "summon" && e.pets[i]) {
    e.active = i;
    msg = "Here comes " + e.pets[i].name;
  } else if (a === "dress" && pet && i < 4) {
    pet.gear = i;
    msg = "Best dressed on the block";
  } else if (a === "feed" && pet && me.coins >= 3) {
    me.coins -= 3;
    pet.bond++;
    msg = pet.name + " • Bond " + pet.bond;
  } else if (a === "title" && unlocked(me)[i]) {
    e.title = i;
    msg = titles[i];
  } else if (a === "gift" && me.coins >= 20) {
    me.coins -= 20;
    other.coins += 20;
    other.unread = true;
    s.letters.unshift({
      by: p,
      text: "Sent you 20 coins. Definitely no strings attached.",
      poo: false,
      id: s.rev + 1,
      at: Date.now(),
    });
    s.letters.length = Math.min(40, s.letters.length);
    msg = "Gift delivered!";
  } else if (
    a === "mission" &&
    today()[i] &&
    e.done.includes(today()[i][0]) &&
    !e.claimed.includes(today()[i][0])
  ) {
    e.claimed.push(today()[i][0]);
    me.coins += 35;
    msg = "Mission complete • +35 coins";
    if (e.claimed.length === 3) {
      const prize = 18 + Math.floor(Math.random() * 4);
      me.stock = prices.map(
        (_, index) => owned(me, index) + (index === prize ? 1 : 0),
      );
      e.loot.push(prize);
      e.loot = e.loot.slice(-12);
      msg = "Rare drop! " + furniture[prize] + " and a star jacket!";
    }
  } else if (
    a === "festival" &&
    e.season !== utc().slice(0, 7) &&
    e.claimed.length >= 2
  ) {
    e.season = utc().slice(0, 7);
    const prize = [21, 3, 18, 10][seasonIndex()];
    me.stock = prices.map(
      (_, index) => owned(me, index) + (index === prize ? 1 : 0),
    );
    msg = seasonNames[seasonIndex()] + " • Free " + furniture[prize];
  } else if (a === "spray" && !e.shield && me.coins >= 25) {
    me.coins -= 25;
    e.shield = true;
    msg = "Skunk sprinkler armed";
  } else if (
    a === "raid" &&
    i < raids.length &&
    !r.chaos.includes(i) &&
    me.coins >= 15
  ) {
    const trap = defense();
    const target = trap === 11 ? e : r;
    if (trap === 11 && target.chaos.includes(i)) throw Error();
    me.coins -= 15;
    if (trap === 11) other.placed.splice(other.placed.indexOf(11), 1);
    if (trap === 10 || trap === 12)
      msg =
        names[p] +
        " caught rehearsing " +
        raids[i] +
        ". The footage is already a meme.";
    else if (!trap && r.shield) {
      r.shield = false;
      msg =
        names[p] +
        " got skunked by a sprinkler! Laundry day declared a local emergency.";
    } else {
      target.chaos.push(i);
      if (!trap) me.hits++;
      msg =
        (trap === 11 ? "Boomerang! " : "") +
        names[trap === 11 ? p : 1 - p] +
        [
          " inherits a pink bird sanctuary. HOA counting beaks.",
          " loses the garden to a goat with a salad subscription.",
          " gets a midnight concert. The band only knows one song.",
          " wakes up to a two-ply winter wonderland.",
          " has a new doorbell. The dog denies everything.",
          " finds a ransom note. One sock remains missing.",
        ][i];
    }
    report(msg);
  } else if (a === "restoreYard" && e.chaos.includes(i)) {
    e.chaos.splice(e.chaos.indexOf(i), 1);
    me.clean++;
    me.coins += 10;
    msg = "Peace restored • +10 coins";
  } else if (a === "camera" && !me.camera && me.coins >= 60) {
    me.coins -= 60;
    me.camera = true;
    msg = "Camera armed!";
  } else if (
    a === "send" &&
    typeof note === "string" &&
    note.length <= 240 &&
    (note.trim() || i === 1) &&
    i <= 1
  ) {
    if (i && other.stink) throw Error("Already delivered");
    s.letters ??= [];
    s.letters.unshift({
      by: p,
      text: note.trim(),
      poo: !!i,
      id: s.rev + 1,
      at: Date.now(),
    });
    s.letters.length = Math.min(40, s.letters.length);
    other.unread = true;
    if (i) {
      other.stink = true;
      report(
        "Special delivery! " +
          names[1 - p] +
          " gets a parcel with no return address. Postal workers demand hazard pay.",
      );
    }
    msg = "Delivered to " + names[1 - p];
  } else if (a === "read") {
    me.unread = false;
    msg = "";
  } else if (a === "scoop" && me.stink) {
    me.stink = false;
    me.coins += 5;
    msg = "Mail smells normal again! +5 coins";
  } else if (a === "door" && !other.fire && me.coins >= 20) {
    const trap = defense();
    const target = trap === 11 ? me : other;
    if (target.fire) throw Error("Already pranked");
    me.coins -= 20;
    if (trap === 11) other.placed.splice(other.placed.indexOf(trap), 1);
    if (trap === 12)
      msg =
        names[p] +
        " caught on camera carrying poo. Career in politics uncertain.";
    else if (trap === 10)
      msg = "Alarm saves the porch. One very nervous dog detained.";
    else {
      target.fire = 3;
      if (!trap) me.hits++;
      msg =
        trap === 11
          ? "Return to sender! " +
            names[p] +
            " gets their own flaming poo back."
          : names[1 - p] +
            " gets a flaming bag of poo. Local dog requests a lawyer.";
    }
    report(msg);
  } else if (a === "stomp" && me.fire) {
    me.fire--;
    if (!me.fire) {
      me.clean++;
      me.coins += 10;
      msg = "Shoes ruined. +10 coins";
    } else msg = me.fire === 1 ? "One last tap to scoop!" : "Stomp again!";
  } else if (a === "work" && jobs[i]) {
    me.job = { id: i, ref: s.rev + 1 };
    msg = "";
  } else if (a === "collect" && me.job && me.job.id === i && me.job.ref === v) {
    me.job = undefined;
    me.coins += jobs[i].pay;
    me.xp += 10;
    msg = jobs[i].name + " • +" + jobs[i].pay + " coins";
  } else if (a === "design" && design && valid(design)) {
    if (design.look[8] === 7 && !e.loot.length) throw Error();
    const bill = estimate(me, design);
    if (bill > me.coins) throw Error("Need more coins");
    me.coins -= bill;
    me.stock = prices.map((_, i) => Math.max(owned(me, i), amount(design, i)));
    me.built = Math.max(level(me), design.house === 4 ? 0 : design.house + 1);

    me.design = {
      styled: true,
      look: design.look,
      ...(design.plan ? { plan: design.plan } : {}),
      house: design.house,
      garden: design.garden,
    };
    msg = "Saved!";
  } else if (a === "daily" && me.daily !== day) {
    me.daily = day;
    me.coins += 75;
    msg = "Daily delivery +75 coins";
  } else if (
    a === "buy" &&
    me.coins >= cost(i) &&
    (i < 12 || (!me.bag[i] && !me.placed.includes(i)))
  ) {
    me.coins -= cost(i);
    me.bag[i]++;
    msg = "Added to bag";
  } else if (a === "toggle" && i >= 10) {
    if (me.placed.includes(i)) {
      me.placed.splice(me.placed.indexOf(i), 1);
      me.bag[i]++;
      msg = "Back in bag";
    } else if (me.bag[i]) {
      me.placed.push(i);
      me.bag[i]--;
      msg = "Installed!";
    } else throw Error("Visit the shop first");
  } else if (a === "prank" && i < 10 && me.bag[i] && !other.mess.includes(i)) {
    const trap = defense();
    if (trap === 11 && me.mess.includes(i))
      throw Error("Clean your yard first");
    me.bag[i]--;
    me.xp += 10 + i * 2;
    if (trap === 11) other.placed.splice(other.placed.indexOf(trap), 1);
    if (trap === 12)
      msg = names[p] + " caught on camera! Worst disguise of the year.";
    else if (trap === 10)
      msg = "Alarm foils " + names[p] + "! Local squirrels plead innocence.";
    else {
      (trap ? me : other).mess.push(i);
      if (!trap) me.hits++;
      msg = trap
        ? "Prank rebounds! " + names[p] + " gets a taste of " + tricks[i]
        : names[p] +
          " sends " +
          tricks[i] +
          " to " +
          names[1 - p] +
          ". " +
          [
            "Omelet prices plummet.",
            "Trees demand privacy.",
            "Pond at full capacity.",
            "Tiny hats, big problems.",
            "Art critics divided.",
            "Hen denies fowl play.",
            "Forecast calls for socks. Wet ones.",
            "No room for more shrooms.",
            "Choir refuses to disband.",
            "HOA fines spaceship.",
          ][i];
    }
    report(msg);
  } else if (a === "clean" && me.mess.includes(i)) {
    me.mess.splice(me.mess.indexOf(i), 1);
    me.clean++;
    me.coins += 15;
    me.xp += 15;
    msg = "Spotless! +15 coins";
  } else if (
    a === "score" &&
    i < 5 &&
    Number.isInteger(v) &&
    v >= 0 &&
    v <= 500
  ) {
    const key = note && /^[a-f0-9-]{36}$/.test(note) ? note : "";
    s.races ??= [];
    const race = s.races.find((r) => r.key === key);
    if (race && (race.by === p || race.game !== i || race.settled))
      throw Error();
    me.best[i] = Math.max(v, me.best[i]);
    me.coins += 10 + Math.min(v, 40);
    me.xp += 15;
    const d = key ? race : s.duels[i];
    if (d && d.by !== p) {
      const w = v > d.score ? p : 1 - p;
      msg =
        games[i] +
        " • " +
        (v === d.score ? "Dead heat!" : names[w] + " wins 50 coins!") +
        " " +
        v +
        " vs " +
        d.score;
      if (v !== d.score) {
        s.players[w].coins += 50;
        s.players[w].wins++;
      }
      report(msg);
      if (race) race.settled = true;
      else s.duels[i] = null;
    } else if (key) {
      s.races.unshift({ key, game: i, by: p, score: v, settled: false });
      s.races.length = Math.min(16, s.races.length);
      msg = "Finished • " + v + " points • Waiting for " + names[1 - p];
    } else {
      if (!d || v > d.score) s.duels[i] = { by: p, score: v };
      msg = "Challenge set • Beat " + s.duels[i]!.score;
    }
  } else throw Error("Move unavailable");
  if (!e.done.includes(a) && missions.some(([id]) => a === id)) e.done.push(a);
  if (
    [
      "collect",
      "score",
      "raid",
      "prank",
      "door",
      "clean",
      "restoreYard",
      "mission",
    ].includes(a)
  )
    e.points += a === "mission" ? 5 : 1;
  s.rev++;
  return msg;
}
export const colors = [
  "Ocean",
  "Berry",
  "Fern",
  "Plum",
  "Honey",
  "Midnight",
  "Snow",
  "Coral",
];
export const features: Record<string, string[]> = {
  Complexion: ["Peach", "Honey", "Tan", "Bronze", "Umber", "Espresso"],
  Hair: [
    "Crop",
    "Waves",
    "Bob",
    "Long",
    "Puffs",
    "Mohawk",
    "Bald",
    "Twin tails",
    "Buns",
  ],
  "Hair dye": [
    "Chestnut",
    "Black",
    "Blonde",
    "Ginger",
    "Silver",
    "Pink",
    "Blue",
    "Dark brown",
  ],
  Headwear: ["None", "Cap", "Bow", "Beanie", "Crown", "Sun hat"],
  "Hat color": colors,
  Eyes: ["Brown", "Blue", "Green", "Violet"],
  Face: [
    "Natural",
    "Beard",
    "Mustache",
    "Freckles",
    "Blush",
    "Eyeliner",
    "Lip gloss",
  ],
  Glasses: ["None", "Frames", "Shades"],
  Top: [
    "Tee",
    "Jacket",
    "Hoodie",
    "Stripes",
    "Overalls",
    "Varsity",
    "Heart tee",
    "Star jacket",
  ],
  "Top color": colors,
  Bottom: ["Jeans", "Shorts", "Skirt"],
  "Bottom color": colors,
  Shoes: ["Trainers", "Boots", "Sandals"],
  "Shoe color": colors,
  Extra: ["None", "Scarf", "Gold chain", "Satchel"],
};
export const homes = ["Cabin", "Cottage", "Tudor", "Mansion", "Empty lot"];
export const furniture = [
  "Roses",
  "Bench",
  "Fountain",
  "Cherry tree",
  "Grill",
  "Lamp",
  "Well",
  "Kennel",
  "Picnic",
  "Koi pond",
  "Apple tree",
  "Veggie bed",
  "Henhouse",
  "Fence",
  "Stone path",
  "Sunflowers",
  "Swing",
  "Fire pit",
  "Pool",
  "Trampoline",
  "Treehouse",
  "Hot tub",
];
export type Design = {
  plan?: Plan;
  styled?: boolean;
  house: number;
  look: number[];
  garden: number[][];
};
export const defaults = (p: number): Design => ({
  styled: true,
  house: 4,
  look: p
    ? [0, 3, 0, 2, 1, 0, 4, 0, 0, 1, 2, 1, 0, 1, 0]
    : [1, 1, 7, 0, 0, 0, 2, 0, 1, 0, 0, 5, 1, 5, 0],
  garden: [],
});
export function valid(d: Design) {
  const int = (v: number, max: number) =>
    Number.isInteger(v) && v >= 0 && v < max;
  return (
    d &&
    int(d.house, homes.length) &&
    (d.plan === undefined || validPlan(d.plan)) &&
    Array.isArray(d.look) &&
    d.look.length === Object.keys(features).length &&
    Object.values(features).every((a, i) => int(d.look[i], a.length)) &&
    Array.isArray(d.garden) &&
    d.garden.length <= 40 &&
    d.garden.every(
      (q) =>
        Array.isArray(q) &&
        q.length === 3 &&
        int(q[0], furniture.length) &&
        int(q[1], 339) &&
        q[1] >= 21 &&
        int(q[2], 496) &&
        q[2] >= 170,
    )
  );
}
export const prices = [
  15, 35, 65, 55, 40, 25, 60, 45, 50, 75, 40, 25, 65, 8, 5, 15, 50, 35, 95, 75,
  150, 120,
];
export const stages = [150, 275, 450, 700];
export const jobs = [
  { name: "Pull weeds", icon: "grass", count: 6, pay: 35 },
  { name: "Gather eggs", icon: "egg", count: 9, pay: 55 },
  { name: "Catch loose hens", icon: "hen", count: 12, pay: 80 },
];
type Owner = Save["players"][number];
export const level = (m: Owner) => m.built ?? 0;
export const amount = (d: Design | undefined, i: number) =>
  d?.garden.filter(([id]) => id === i).length ?? 0;
export const owned = (m: Owner, i: number) =>
  m.stock?.[i] ?? amount(m.design, i);
export function estimate(m: Owner, d: Design) {
  const build =
    d.house === 4
      ? 0
      : stages.slice(level(m), d.house + 1).reduce((a, b) => a + b, 0);
  return (
    build +
    prices.reduce(
      (sum, cost, i) => sum + cost * Math.max(0, amount(d, i) - owned(m, i)),
      0,
    )
  );
}

// Upgrade old neighborhoods on read. The next successful move persists the change.
export function prepareLots(s: Save) {
  for (const m of s.players) {
    if (m.built !== undefined) continue;
    m.built = 0;
    m.stock = prices.map((_, i) => amount(m.design, i));
    if (m.design) {
      m.design.house = 4;
      m.design.garden = [];
    }
    for (const id of m.placed) m.bag[id]++;
    m.placed = [];
  }
  return s;
}
export type Plan = { front: number[]; tiles: number[]; pieces: number[] };
export const newPlan = (): Plan => ({
  front: [0, 0, 0, 0, 0, 0],
  tiles: Array(72).fill(0),
  pieces: Array(72).fill(0),
});
export function validPlan(h: Plan) {
  const sequence = (a: number[], n: number, max: number) =>
    Array.isArray(a) &&
    a.length === n &&
    a.every((x) => Number.isInteger(x) && x >= 0 && x <= max);
  return (
    !!h &&
    sequence(h.front, 6, 3) &&
    sequence(h.tiles, 72, 5) &&
    sequence(h.pieces, 72, 13) &&
    h.pieces[67] === 0 &&
    h.tiles[67] !== 4 &&
    h.tiles.every((v, i) => v < 4 || !h.pieces[i])
  );
}
export const breeds = ["Corgi", "Calico", "Bunny", "Mint dragon"];
export const raids = [
  "Flock shock",
  "Goat rodeo",
  "Midnight mariachi",
  "Roll patrol",
  "Gas-powered bell",
  "Ransom note",
];
export const titles = [
  "New neighbor",
  "Public menace",
  "Drama queen",
  "HOA’s most wanted",
  "Pet whisperer",
  "Block champion",
];
export const seasonNames = [
  "Snow day",
  "Blossom bash",
  "Summer splash",
  "Harvest havoc",
];
export const seasonIndex = () =>
  Math.floor(((new Date().getUTCMonth() + 1) % 12) / 3);
const utc = () => new Date().toISOString().slice(0, 10);
export const week = () => Math.floor((Date.now() / 86400000 + 3) / 7);
export function extras() {
  return {
    pets: [] as { kind: number; name: string; gear: number; bond: number }[],
    active: 0,
    chaos: [] as number[],
    title: 0,
    day: utc(),
    done: [] as string[],
    claimed: [] as string[],
    week: week(),
    points: 0,
    trophies: 0,
    season: "",
    loot: [] as number[],
    shield: false,
  };
}
export function extra(m: ReturnType<typeof player>) {
  const e = (m.plus ??= extras());
  if (e.day !== utc()) {
    e.done = [];
    e.claimed = [];
    e.day = utc();
  }
  return e;
}
export const missions = [
  ["collect", "Finish a chore"],
  ["score", "Play an arcade round"],
  ["feed", "Feed a pet"],
  ["send", "Send a note"],
  ["design", "Save a new design"],
  ["gift", "Give 20 coins"],
  ["raid", "Pull a stunt"],
];
export const today = () =>
  [0, 1, 2].map(
    (j) =>
      missions[(Math.floor(Date.now() / 86400000) + j * 2) % missions.length],
  );
export function unlocked(m: ReturnType<typeof player>) {
  const e = extra(m);
  return [
    true,
    m.hits >= 2,
    m.clean >= 2,
    m.hits >= 6,
    e.pets.some((t) => t.bond >= 3),
    e.trophies > 0,
  ];
}
export function rollover(s: Save) {
  const sides = s.players.map(extra);
  if (sides.some((e) => e.week !== week())) {
    const pts = sides.map((e) => (e.week === week() - 1 ? e.points : 0));
    if (pts[0] !== pts[1]) {
      const win = pts[0] > pts[1] ? 0 : 1;
      sides[win].trophies++;
      s.players[win].coins += 150;
      s.news.unshift(
        names[win] +
          " wins the Block Cup! A 150-coin parade has been approved.",
      );
    }
    for (const side of sides) {
      side.week = week();
      side.points = 0;
    }
  }
}
