import type { VercelRequest, VercelResponse } from "@vercel/node";
import { get, put } from "@vercel/blob";
import { fresh, play, prepareLots } from "../rules.js";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  const { room, p, a, i, v, design, note } = req.body || {};
  if (
    req.method !== "POST" ||
    typeof room !== "string" ||
    !/^\w{32}$/.test(room) ||
    ![0, 1].includes(p)
  )
    return res.status(400).end();
  const file = "yards/" + room + ".json";
  for (let retry = 0; retry < 4; retry++) {
    const blob = await get(file, { access: "private", useCache: false });
    const s =
      blob?.statusCode === 200
        ? prepareLots(await new Response(blob.stream).json())
        : fresh();
    if (!a) return res.json({ s });
    let msg;
    try {
      msg = play(s, p, a, i, v, design, note);
    } catch {
      return res
        .status(409)
        .json({ s, msg: "Move unavailable • check supplies" });
    }
    try {
      await put(file, JSON.stringify(s), {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: !!blob,
        ifMatch: blob?.blob.etag,
        contentType: "application/json",
      });
    } catch (err) {
      if (retry === 3) throw err;
      continue;
    }
    return res.json({ s, msg });
  }
}
