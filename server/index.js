import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { AgentEngine } from "./agent-engine.js";
import { Store } from "./store.js";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const publicDir = join(rootDir, "public");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const store = new Store(join(rootDir, "data", "state.json"));
const engine = new AgentEngine(store);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function route(pattern, pathname) {
  const keys = [];
  const regex = new RegExp(
    `^${pattern.replace(/:[^/]+/g, (match) => {
      keys.push(match.slice(1));
      return "([^/]+)";
    })}$`,
  );
  const match = pathname.match(regex);
  if (!match) return null;
  return Object.fromEntries(keys.map((key, index) => [key, decodeURIComponent(match[index + 1])]));
}

async function serveStatic(request, response, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
    });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

async function handleApi(request, response, url) {
  const { pathname, searchParams } = url;

  if (request.method === "GET" && pathname === "/api/health") {
    sendJson(response, 200, { ok: true, service: "pulse-gtm-agents" });
    return;
  }

  if (request.method === "GET" && pathname === "/api/workspace") {
    sendJson(response, 200, await engine.workspace());
    return;
  }

  if (request.method === "POST" && pathname === "/api/runs") {
    const body = await readBody(request);
    sendJson(response, 201, await engine.startRun(body.url));
    return;
  }

  const runMatch = route("/api/runs/:id", pathname);
  if (request.method === "GET" && runMatch) {
    const run = await engine.getRun(runMatch.id);
    if (!run) sendJson(response, 404, { error: "Run not found" });
    else sendJson(response, 200, run);
    return;
  }

  if (request.method === "GET" && pathname === "/api/opportunities") {
    sendJson(response, 200, await engine.opportunities({
      q: searchParams.get("q") || "",
      type: searchParams.get("type") || "all",
      status: searchParams.get("status") || "all",
    }));
    return;
  }

  const actionMatch = route("/api/opportunities/:id/:action", pathname);
  if (request.method === "POST" && actionMatch) {
    const body = await readBody(request);
    const result = await engine.reviewOpportunity(actionMatch.id, actionMatch.action, body.note || "");
    if (!result) sendJson(response, 404, { error: "Opportunity not found" });
    else sendJson(response, 200, result);
    return;
  }

  if (request.method === "POST" && pathname === "/api/reset") {
    sendJson(response, 200, await engine.reset());
    return;
  }

  sendJson(response, 404, { error: "Unknown API route" });
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url);
      return;
    }
    await serveStatic(request, response, url.pathname);
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
});

server.listen(port, host, () => {
  console.log(`Pulse GTM Agents running at http://${host}:${port}`);
});
