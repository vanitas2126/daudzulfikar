import fs from "fs";
import type { IncomingMessage, ServerResponse } from "http";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_BODY_BYTES = 24 * 1024 * 1024;

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on("data", (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Ukuran permintaan melebihi batas 24 MB."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? (JSON.parse(text) as Record<string, unknown>) : {});
      } catch {
        reject(new Error("Body JSON tidak valid."));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

/** Dev-only middleware so ?admin can save directly to public/ during `npm run dev`. */
function localAdminPlugin(): Plugin {
  const publicDir = path.resolve(__dirname, "public");
  const uploadsDir = path.resolve(publicDir, "uploads");
  const dataFile = path.resolve(publicDir, "data", "portfolio.json");

  return {
    name: "local-portfolio-admin",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split("?")[0] ?? "";
        if (!pathname.startsWith("/__admin/")) {
          next();
          return;
        }

        try {
          if (req.method === "GET" && pathname === "/__admin/status") {
            sendJson(res, 200, { ok: true, mode: "local-dev" });
            return;
          }

          if (req.method === "POST" && pathname === "/__admin/save") {
            const body = await readJsonBody(req);
            if (typeof body.content !== "string") {
              sendJson(res, 400, { error: "Field content harus berupa string JSON." });
              return;
            }
            JSON.parse(body.content);
            fs.mkdirSync(path.dirname(dataFile), { recursive: true });
            fs.writeFileSync(dataFile, body.content, "utf8");
            sendJson(res, 200, { ok: true, path: "public/data/portfolio.json" });
            return;
          }

          if (req.method === "POST" && pathname === "/__admin/upload") {
            const body = await readJsonBody(req);
            const relPath = typeof body.path === "string" ? body.path.replace(/\\/g, "/") : "";
            const base64 = typeof body.base64 === "string" ? body.base64 : "";
            if (!relPath.startsWith("public/uploads/") || !base64) {
              sendJson(res, 400, { error: "Path upload atau data base64 tidak valid." });
              return;
            }

            const subPath = relPath.slice("public/uploads/".length);
            const targetPath = path.resolve(uploadsDir, subPath);
            const relativeCheck = path.relative(uploadsDir, targetPath);
            if (relativeCheck.startsWith("..") || path.isAbsolute(relativeCheck)) {
              sendJson(res, 400, { error: "Lokasi upload tidak diizinkan." });
              return;
            }

            fs.mkdirSync(path.dirname(targetPath), { recursive: true });
            fs.writeFileSync(targetPath, Buffer.from(base64, "base64"));
            sendJson(res, 200, {
              ok: true,
              path: relPath,
              publicPath: relPath.replace(/^public\//, ""),
            });
            return;
          }

          sendJson(res, 404, { error: "Endpoint admin lokal tidak ditemukan." });
        } catch (error) {
          sendJson(res, 500, {
            error: error instanceof Error ? error.message : "Gagal memproses penyimpanan lokal.",
          });
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), localAdminPlugin(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
