import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const initialState = {
  runs: [],
  profiles: [],
  sources: [],
  opportunities: [],
  feedback: [],
  memory: [
    {
      id: "memory-default-1",
      rule: "Prioritize explicit requests for alternatives, implementation help, and workflow diagnostics.",
      weight: 1,
      createdAt: "seed",
    },
    {
      id: "memory-default-2",
      rule: "Avoid broad brand mentions unless the thread includes buyer pain or timing.",
      weight: 1,
      createdAt: "seed",
    },
    {
      id: "memory-default-3",
      rule: "Lead with useful context before introducing product relevance.",
      weight: 1,
      createdAt: "seed",
    },
  ],
};

function duplicateState(value) {
  return JSON.parse(JSON.stringify(value));
}

export class Store {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async read() {
    try {
      const raw = await readFile(this.filePath, "utf8");
      return JSON.parse(raw);
    } catch {
      await this.reset();
      return duplicateState(initialState);
    }
  }

  async write(state) {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, `${JSON.stringify(state, null, 2)}\n`);
  }

  async reset() {
    await this.write(duplicateState(initialState));
  }
}
