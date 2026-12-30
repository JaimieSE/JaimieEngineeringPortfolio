// Serves the static export the way GitHub Pages does, including the base path.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const base = process.env.BASE_PATH ?? "";
const port = Number(process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".ico": "image/x-icon",
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const send = async (code, file) => {
    res.writeHead(code, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  };
  try {
    if (!pathname.startsWith(`${base}/`)) throw new Error("outside base path");
    let file = join("out", normalize(decodeURIComponent(pathname.slice(base.length))));
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith("/")) return res.writeHead(301, { location: `${pathname}/` }).end();
      file = join(file, "index.html");
    }
    await send(200, file);
  } catch {
    await send(404, "out/404.html").catch(() => res.end("Run npm run build first"));
  }
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
