import type { VercelRequest, VercelResponse } from "@vercel/node";
import { get, put } from "@vercel/blob";
import { fresh, play, prepareLots } from "../rules.js";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  const { room, p, a, i, v, design, note, op } = req.body || {};
  if (
    req.method !== "POST" ||
    typeof room !== "string" ||
    !/^\w{32}$/.test(room) ||
    ![0, 1].includes(p)
  )
    return res.status(400).end();
  const file = "yards/" + room + ".json";
  for (let retry = 0; retry < 6; retry++) {
    if (retry)
      await new Promise((resolve) =>
        setTimeout(resolve, 65 * 2 ** retry + Math.random() * 120),
      );
    const blob = await get(file, { access: "private", useCache: false });
    const s =
      blob?.statusCode === 200
        ? prepareLots(await new Response(blob.stream).json())
        : fresh();
    if (!a) return res.json({ s });
    const state = s as typeof s & { recent?: string[] };
    const key =
      typeof op === "string" && /^[a-f0-9-]{36}$/.test(op) ? p + "-" + op : "";
    if (key && state.recent?.includes(key))
      return res.json({ s, msg: "Saved" });
    if (key) state.recent = [...(state.recent ?? []).slice(-63), key];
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
        // HTTP GET returns a quoted entity tag. Blob writes use the raw value.
        ifMatch: blob?.blob.etag.replace(/^W\//, "").replaceAll('"', ""),
        contentType: "application/json",
      });
    } catch (err) {
      if (retry === 5) {
        console.error(
          "Save failed",
          err instanceof Error ? err.name : "unknown",
        );
        return res.status(503).json({ msg: "Retry save" });
      }
      continue;
    }
    return res.json({ s, msg });
  }
}
