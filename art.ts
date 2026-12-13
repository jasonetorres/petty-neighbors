// Each row is a frame in the neighborhood atlas. All sprites share one palette.
const ink: Record<string, string> = {
  k: "2a192b",
  h: "633339",
  b: "ab5936",
  s: "ffb070",
  p: "ffda95",
  w: "fffde1",
  r: "ec3955",
  d: "a91f49",
  o: "ff8533",
  y: "ffcf32",
  l: "b1ee4c",
  g: "46ae49",
  t: "19745a",
  a: "56dffe",
  u: "2586dc",
  n: "33468d",
  v: "a658cf",
  f: "ff85c2",
  c: "99a8bc",
  z: "49516a",
};
const frames: Record<string, string> = {
  Dad: "....kkkkkk/...kuuaauuk/..kuuuuunnnk/..knnnkkkkkkk/..khhhbbbbhk/..khhpppppsk/.kshpkpppkpk/.ksspkpppkpk/..khsspppshk/..khhhhhhhhk/...khhwwhhk/..kuukhhkuuk/.kauuuwwuuuuk/.knuuuuuuyunk/.ksknuuuuuksk/.kpknyyyynkpk/..kkzzzzzzkk/...knnnknnk/...khhk.khhk/..kkkkk.kkkk",
  Mady: "...kkk..kkk/..krfrkkfrdk/..kdrbbbbbdk/.khhbossbbbhk/.khbbbbbssbhk/.khbhpppbbbhk/.khspkpppkphk/.khppkpppkphk/.khfspprpsfhk/.khhkspppskhk/.khfrksskrfhk/.kkrrrwwrrrkk/..kskrrrrksk/..kpkfrfrkpk/..kkfffffrkk/...krrrrrdk/..kddddddddk/...kwsk.kswk/...krdk.kdrk/...kkkk.kkkk",
  camera:
    "...kkkkk/..kczcczk/.kkkkkkkkkk/kcczzzzcczk/kczkaakzcrk/kczkuukzc zk/kzzkkkkzzzk/.kkkkkkkkk/....kzk/....kkk",
  poo: ".....kk/....kbk/...kbbhk/..kbsbhhk/...khbbhk/..ksbbbhhk/.khhhhhhkk/.kbsbbbbhhk/kbbbbbbbhhhk/khhhhhhhhhhk/.kkkkkkkkkk",
  sack: "..kk..kk/..kbkkbk/...kbbk/..kddddk/..ksppbk/.ksspssbk/.ksbhhbbk/ksssbhssbk/kssbbhbsbk/kbbhhhbbbk/khhhhhhhhk/.kkkkkkkk",
  blaze:
    "......r/.....rr/....ror/.r..roor..r/.rrrooyror/.rooooyoor/rooyyyyyoor/royywwyyyor/roywwwwyyor/.oywwwwyo/...oyyyo",
  letter:
    "kkkkkkkkkkkk/kwpwwwwwwpwk/kwwpwwwwpwwk/kwpwpwwpwpwk/kwwwwrrwwwwk/kwwwrddrwwwk/kpppprrppppk/kkkkkkkkkkkk",
  coin: "...kkkkk/..kywwyyk/.kyyoooyyk/kpyoywyoyok/kwyoyyyoyok/kyyoyyyoyok/koyoyyyoyok/koyyoooyyok/.koyyyyyok/..koooook/...kkkkk",
  news: "..kkkkkkkkk/..kwwwwwwwk/kkkhhhhhhpk/kckwwwwwwpk/kckuuwwhhpk/kckunwwwwpk/kckwwhhhhpk/kckwwwwwwpk/.kccccccck/..kkkkkkk",
  Bag: "....kkkk/...khyyhk/..kkkkkkkk/.kbsooooobk/.kooyyyyook/.kobhbbhbbk/kkbhyyyyhbkk/kokooooookok/kbkhyppyhkbk/khkhykkohkhk/kkkhbbbbhkkk/..kkkkkkkk",
  Shop: "..kkkkkkkkkk/..krrrrrrrrk/.kkkkkkkkkkkk/.krwwrrwwrrwk/krdwwrdwwrdwwk/kddccddccddcck/.kkhhkkhhkkhk/.kbwwwwkppkhk/.kbaaawkppkhk/.kbuuaukphkhk/.khhhhhkppkhk/.kkkkkkkkkkkk",
  Games:
    "..kkkkkkkkk/.kwwwwwwwwck/.kccwwwwccck/kcckwwwwcrcck/kwkkkwwagyyck/kwckwwwvcuwwk/kwwwckkkcwwwk/kccck...kccck/kcck.....kcck/.kk.......kk",
  Yard: "......kk/.....krok/....kryook/...krroorok/..krrrrrror k/.krrrwwrrrdk/kdddkcckddddk/.kpppwwppphk/.kpakkkaaphk/.kpukokauphk/.kppkoyppphk/.khhkhkhhhhk/.kkkkkkkkkkk",
  Pranks:
    "..kk.....kk/.krlk...klrk/.kdrkkkkkrdk/..krrrrrrrk/.krkrrrrrkrk/.krwkrrrkwrk/.krkkrrrkkdk/.krrrroorrrk/.kdwwwwwwwdk/..kdwkkkwdk/...kdddddk/....kkkkk",
  trophy:
    "..kkkkkkkk/kkkywwyyokkk/kykyyyyyokyk/kykyyyyookyk/.kkoyyyookk/...koyyok/....kyok/....kyok/...kyyyok/..khhhhhhk/..kkkkkkkk",
  egg: "....kkk/...kwwwk/..kwwwwwk/.kwwwwwwck/.kwwyywwck/kw wyyyywwck/kwwyyoowwck/.kcwwwwwck/..kkkkkkk",
  paper:
    "..kkkkkk/.kwwccwwk/kwwkhhkwck/kcwwwwwwck/kcccccccck/kwwwwwkwck/kwwwwwkwck/kwwwwwkck/kcccccwk/.kwwwwwk/..kkkkkk",
  duck: "..kkkk/.kyyyyk/.kyykyk/koyyyyk/kkkyyyk..kk/..kyyykkkyk/.kyyywwyyok/.koyyyyoook/..kooooook/...kkkkkk",
  gnome:
    ".....kk/....krrk/...krrdk/..krrrdk/..krrrdk/.krrrrrdk/.kpppppsk/.kwkppkwk/.kwwsswwk/kauwwwwuuk/ksuwwwuusk/kkunwnnukk/.khhkkhhk/.kkkkkkkk",
  paint:
    "....kkk/...kffvk/.kkkfvk/kffvffkkkk/.kvfffrffvk/..kfrrffkk/.kffvvvfk/.kvvkkkvk/..kk...kk",
  hen: "....kk.k/...krdkrk/..kwwwwwk/..kwkwcwk/.koywwwwk.kk/..krwwwwkkwk/..kwwwwwwcck/.kwwwwcccwk/.kccwwwwwck/..kkkkkkkk/....ko.ko/...kkk.kkk",
  ball: "...kkkk/..kawwak/.kawwaaak/kawaaaauuk/kaaaaaauuk/kuaaaauuuk/.kuuuuunk/..knnnnk/....kk/...kuuk/...kkkk",
  cap: "...kkkkk/..krrwwrk/.kwwrwwrdk/.kwwrrrrdk/kr rrwwrrrdk/kddrwwrddd k/.kkkkkkkkk/...kwppk/...kwppk/..kwwpppk/..kkkkkkk",
  frog: ".kkk..kkk/kllgkkllgk/kwkkggkwkk/klggllgggk/kggkkkkggk/.klpppplk/klgppppglk/kgtpppptgk/.kkttttkk/kkk....kkk",
  ship: "....kkkkk/...kawaaak/..kawggguuk/..kagkgkguk/.kkggggggkk/kccwwwwwwcck/kzyzrzazyrzk/.kzzzzzzzzk/..kkyyyokk/...kyyyyok",
  alarm:
    "....kkk/...krwrk/..krwrrdk/..krrrrdk/..kdddddk/.kccccccck/.kzzzzzzzk/..kkkkkkk",
  trap: ".......kk/......kyok/.....kyo k/....kyok/...kyok/..kyok/.kyook/.koyyok/..kkoyyok/....kkoyok/......kkk",
  lamp: "....kk/...kzzk/..kzzzzk/.kkkkkkkk/..kywwyk/..kywwyk/..ko yyok/.kkkkkkkk/....kk/....kk/....kk/...kzzk/..kkkkkk",
  cart: "kk/kzkkkkkkkkk/.kcccccccck/.kzazazazck/..kcccccck/..kzazazck/...kkkkkk/...kczzzzzk/..kkk..kkk/..kck..kck/..kkk..kkk",
  mower:
    "kk/kck/.kck/..kckkk/..kzzzzk/.kkrrrrkk/krrroorrrk/khhhhhhhhk/kkk...kkk/kck...kck/kkk...kkk",
  grass: ".....g/.l..gl..l/.gl.gl.lg/..glgglg/..tgltg/..ttttt",
  gift: "..kk..kk/.krykkyrk/..kryyrk/kkkkkkkkkk/krffyyffrk/kdddyydddk/.krryyrrk/.krryyrrk/.kddyyddk/.kkkkkkkk",
};
export const icons: Record<string, string> = {};
export const atlas = document.createElement("canvas");
atlas.width = 24 * 50;
atlas.height = 24;
export const index: Record<string, number> = {};
const ctx = atlas.getContext("2d")!;
for (const name of ["Dad", "Mady"]) {
  const rows = frames[name].split("/");
  frames[name + "step"] = rows
    .slice(0, -2)
    .concat(["..khhhk.khhk", "..kkkkk"])
    .join("/");
}
Object.entries(frames).forEach(([key, data], i) => {
  index[key] = i;
  const rows = data.replaceAll(" ", "").split("/"),
    width = Math.max(...rows.map((r) => r.length));
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (ink[c]) {
        ctx.fillStyle = "#" + ink[c];
        ctx.fillRect(
          i * 24 + x + Math.floor((24 - width) / 2),
          y + Math.floor((24 - rows.length) / 2),
          1,
          1,
        );
      }
    }),
  );
  const icon = document.createElement("canvas");
  icon.width = icon.height = 24;
  icon.getContext("2d")!.drawImage(atlas, -24 * i, 0);
  icons[key] = icon.toDataURL();
});
export const objects = [
  "egg",
  "paper",
  "duck",
  "gnome",
  "paint",
  "hen",
  "ball",
  "cap",
  "frog",
  "ship",
  "alarm",
  "trap",
  "gnome",
  "duck",
  "hen",
  "cap",
  "lamp",
  "frog",
];
