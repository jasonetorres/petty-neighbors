import type { VercelRequest, VercelResponse } from "@vercel/node";
import { get, put } from "@vercel/blob";
// Short-lived connection descriptions are separate from the durable game state.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const { room, p, description } = req.body || {};
  if (
    req.method !== "POST" ||
    typeof room !== "string" ||
    !/^\w{32}$/.test(room) ||
    ![0, 1].includes(p)
  )
    return res.status(400).end();
  const key = (player: number) =>
    "connections/" + room + "-" + player + ".json";
  if (description) {
    if (typeof description !== "string" || description.length > 16000)
      return res.status(400).end();
    await put(key(p), JSON.stringify({ description, at: Date.now() }), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      ttlDays: 1,
      contentType: "application/json",
    });
  }
  const blob = await get(key(1 - p), { access: "private", useCache: false });
  const peer =
    blob?.statusCode === 200 ? await new Response(blob.stream).json() : null;
  return res.json({
    description: peer && Date.now() - peer.at < 22000 ? peer.description : null,
  });
}
