import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { Store } from "./store.js";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const store = new Store(join(rootDir, "data", "state.json"));

await store.reset();
console.log("Data reset complete.");
