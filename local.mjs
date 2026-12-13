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
            const { room, p, a, i, v, design, note } = JSON.parse(body),
              s = (rooms[room] ??= fresh());
            try {
              res.end(
                JSON.stringify({
                  s,
                  msg: a ? play(s, p, a, i, v, design, note) : "",
                }),
              );
            } catch {
              res.statusCode = 409;
              res.end(JSON.stringify({ s, msg: "Unavailable" }));
            }
          });
        });
      },
    },
  ],
});
await app.listen();
app.printUrls();
