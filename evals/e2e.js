import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const statePath = join(rootDir, "data", "state.json");
const externalBaseUrl = process.env.BASE_URL;
const port = Number(process.env.EVAL_PORT || 5187);
const baseUrl = externalBaseUrl || `http://127.0.0.1:${port}`;
const landingPageUrl = process.env.EVAL_TARGET_URL || "https://example.com";

let serverProcess = null;
let originalState = null;
let serverOutput = "";

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  assert.equal(
    response.ok,
    true,
    `${options.method || "GET"} ${path} returned ${response.status}: ${text}`,
  );
  return body;
}

async function waitForServer() {
  const deadline = Date.now() + 8000;
  let lastError;

  while (Date.now() < deadline) {
    if (serverProcess?.exitCode !== null) {
      throw new Error(`Server exited before health check passed.\n${serverOutput.trim()}`);
    }

    try {
      const health = await request("/api/health");
      assert.equal(health.ok, true);
      return health;
    } catch (error) {
      lastError = error;
      await delay(150);
    }
  }

  throw new Error(`Server did not become healthy at ${baseUrl}: ${lastError?.message}`);
}

async function snapshotState() {
  try {
    originalState = await readFile(statePath, "utf8");
  } catch {
    originalState = null;
  }
}

async function restoreState() {
  if (externalBaseUrl || originalState === null) return;
  await writeFile(statePath, originalState);
}

async function startServer() {
  if (externalBaseUrl) return;

  serverProcess = spawn(process.execPath, ["server/index.js"], {
    cwd: rootDir,
    env: {
      ...process.env,
      PORT: String(port),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  serverProcess.stdout.on("data", (chunk) => {
    serverOutput += chunk;
    if (process.env.EVAL_VERBOSE) process.stdout.write(chunk);
  });
  serverProcess.stderr.on("data", (chunk) => {
    serverOutput += chunk;
    if (process.env.EVAL_VERBOSE) process.stderr.write(chunk);
  });
}

async function stopServer() {
  if (!serverProcess) return;

  serverProcess.kill("SIGTERM");
  await Promise.race([
    new Promise((resolve) => serverProcess.once("exit", resolve)),
    delay(1000).then(() => serverProcess.kill("SIGKILL")),
  ]);
}

async function runEval() {
  await snapshotState();
  await startServer();
  const health = await waitForServer();
  assert.equal(health.service, "pulse-gtm-agents");

  const resetWorkspace = await request("/api/reset", { method: "POST", body: "{}" });
  const initialMemoryCount = resetWorkspace.memory.length;
  assert.ok(initialMemoryCount >= 1, "reset workspace should include seed memory");

  const runResult = await request("/api/runs", {
    method: "POST",
    body: JSON.stringify({ url: landingPageUrl }),
  });
  assert.equal(runResult.run.status, "complete");
  assert.equal(runResult.profile.url, landingPageUrl);
  assert.equal(runResult.sources.every((source) => source.status === "complete"), true);
  assert.equal(runResult.opportunities.length >= 5, true);

  const fetchedRun = await request(`/api/runs/${runResult.run.id}`);
  assert.equal(fetchedRun.id, runResult.run.id);
  assert.equal(fetchedRun.stages.every((stage) => stage.status === "complete"), true);

  const opportunities = await request("/api/opportunities");
  assert.equal(opportunities.length, runResult.opportunities.length);
  const target = opportunities.find((opportunity) => opportunity.status === "new");
  assert.ok(target, "expected at least one new opportunity to review");

  const reviewResult = await request(`/api/opportunities/${target.id}/teach`, {
    method: "POST",
    body: JSON.stringify({ note: "Prioritize named workflow pain before broad category chatter." }),
  });
  assert.equal(reviewResult.opportunity.id, target.id);
  assert.equal(reviewResult.opportunity.status, "taught");
  assert.equal(reviewResult.feedback.action, "teach");
  assert.equal(reviewResult.memory.length, initialMemoryCount + 1);
  assert.match(reviewResult.memory[0].rule, /named workflow pain/i);

  const reviewedOpportunities = await request("/api/opportunities?status=taught");
  assert.equal(reviewedOpportunities.some((opportunity) => opportunity.id === target.id), true);

  const workspace = await request("/api/workspace");
  assert.equal(workspace.feedback[0].opportunityId, target.id);
  assert.equal(workspace.memory[0].id, reviewResult.memory[0].id);

  console.log("E2E eval passed: health, run creation, opportunity review, and memory update verified.");
}

try {
  await runEval();
} finally {
  await stopServer();
  await restoreState();
}
