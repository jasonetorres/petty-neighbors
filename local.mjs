import { createServer } from "vite";
import { play, fresh } from "./rules.ts";
let rooms = {},
  links = new Map();
const app = await createServer({
  plugins: [
    {
      name: "local",
      configureServer(server) {
        server.middlewares.use("/api/link", (req, res) => {
          let body = "";
          req.on("data", (c) => (body += c));
          req.on("end", () => {
            const { room, p, description } = JSON.parse(body);
            if (description)
              links.set(room + p, { description, at: Date.now() });
            const other = links.get(room + (1 - p));
            res.end(
              JSON.stringify({
                description:
                  other && Date.now() - other.at < 22000
                    ? other.description
                    : null,
              }),
            );
          });
        });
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
