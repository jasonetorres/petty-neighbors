import { createServer } from "vite";
import { play, fresh } from "./rules.ts";
let rooms = {};
const app = await createServer({
  plugins: [
    {
      name: "local",
      configureServer(server) {
        server.middlewares.use("/api/yard", (req, res) => {
          let body = "";
          req.on("data", (c) => (body += c));
          req.on("end", () => {
            const { room, p, a, i, v } = JSON.parse(body),
              s = (rooms[room] ??= fresh());
            res.end(JSON.stringify({ s, msg: a ? play(s, p, a, i, v) : "" }));
          });
        });
      },
    },
  ],
});
await app.listen();
app.printUrls();
