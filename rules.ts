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
  coins: 250,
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
  news: [] as string[],
  duels: games.map(() => null as null | { by: number; score: number }),
  rev: 0,
});
export type Save = ReturnType<typeof fresh>;
export function play(s: Save, p: number, a: string, i: number, v: number) {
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
  if (a === "daily" && me.daily !== day) {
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
    const trap = other.placed.find((k) => k < 12);
    if (trap === 11 && me.mess.includes(i))
      throw Error("Clean your yard first");
    me.bag[i]--;
    me.xp += 10 + i * 2;
    if (trap) other.placed.splice(other.placed.indexOf(trap), 1);
    if (trap === 10)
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
    me.best[i] = Math.max(v, me.best[i]);
    me.coins += 10 + Math.min(v, 40);
    me.xp += 15;
    const d = s.duels[i];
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
      s.duels[i] = null;
    } else {
      if (!d || v > d.score) s.duels[i] = { by: p, score: v };
      msg = "Challenge set • Beat " + s.duels[i]!.score;
    }
  } else throw Error("Move unavailable");
  s.rev++;
  return msg;
}
