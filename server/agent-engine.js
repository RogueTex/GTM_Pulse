const stages = [
  "Read landing page",
  "Infer GTM profile",
  "Build search angles",
  "Scan public sources",
  "Score opportunities",
  "Draft review actions",
];

const sourceCatalog = [
  "Reddit",
  "Hacker News",
  "GitHub Issues",
  "Product Hunt",
  "Web Search",
];

const opportunityTemplates = [
  {
    type: "Comment",
    source: "Reddit",
    title: "Founder asks for enrichment alternatives after stale account data",
    summary: "A founder says outbound quality dropped because company size and revenue data were wrong.",
    intent: "Explicit alternative request",
    draft: "Before swapping tools, I would isolate whether the issue is source freshness, domain normalization, or enrichment timing. Most teams get better results by enriching after dedupe and storing confidence plus source timestamps.",
    fitScore: 94,
    riskScore: 18,
  },
  {
    type: "Post",
    source: "Hacker News",
    title: "Recurring discussion about CRM data decay",
    summary: "Operators are comparing notes on why account fields become unreliable between campaigns.",
    intent: "Educational market pattern",
    draft: "Post idea: CRM data does not fail all at once. It decays field by field. Show which fields matter most for outbound, when to refresh them, and how to expose confidence to reps.",
    fitScore: 88,
    riskScore: 24,
  },
  {
    type: "Competitive",
    source: "Product Hunt",
    title: "New lightweight sales intelligence tool launches",
    summary: "A new entrant positions around low price, simple setup, and no annual contract.",
    intent: "Positioning movement",
    draft: "Track whether buyers describe the launch as cheaper enrichment or simpler account intelligence. Do not answer with price defense; answer with workflow reliability and data freshness.",
    fitScore: 81,
    riskScore: 12,
  },
  {
    type: "Comment",
    source: "GitHub Issues",
    title: "Open-source CRM users ask how to enrich inbound leads",
    summary: "A technical thread asks how to attach firmographic fields without building a scraper.",
    intent: "Implementation help",
    draft: "I would start with domain normalization, enrich by company domain, and persist source plus confidence metadata. That gives sales context without turning the CRM into a black box.",
    fitScore: 91,
    riskScore: 20,
  },
  {
    type: "Post",
    source: "Web Search",
    title: "Search demand rises for sales intelligence alternatives",
    summary: "Alternative and accuracy searches are clustering near quarter-end planning.",
    intent: "Planning-stage demand",
    draft: "Post idea: the best sales intelligence tool is not the one with the largest database. It is the one that keeps your highest-value fields accurate when your team acts.",
    fitScore: 84,
    riskScore: 15,
  },
];

function now() {
  return new Date().toISOString();
}

function slugFromUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").split(".")[0];
  } catch {
    return "company";
  }
}

function profileFromUrl(url) {
  const company = slugFromUrl(url);
  const displayName = company
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    company: displayName,
    url,
    product: "B2B revenue intelligence and account enrichment",
    audience: ["RevOps", "Sales Ops", "Growth", "Founder-led sales"],
    triggerPhrases: [
      "stale CRM data",
      "lead enrichment",
      "sales intelligence alternatives",
      "account scoring",
      "firmographic accuracy",
    ],
    boundaries: [
      "Do not auto-post",
      "Lead with useful diagnostics",
      "Disclose product context when relevant",
      "Avoid broad brand mentions without buyer intent",
    ],
    confidence: 86,
  };
}

function buildOpportunities(runId, profile) {
  return opportunityTemplates.map((template, index) => ({
    id: `${runId}-opp-${index + 1}`,
    runId,
    status: "new",
    createdAt: now(),
    updatedAt: now(),
    profileCompany: profile.company,
    suggestedAction:
      template.type === "Competitive"
        ? "Add to competitive positioning brief"
        : template.type === "Post"
          ? "Draft original operator-led post"
          : "Review and adapt reply",
    whyItMatters: `${template.intent}; strong overlap with ${profile.audience[0]} and ${profile.audience[1]}.`,
    ...template,
  }));
}

function buildSources() {
  return sourceCatalog.map((source, index) => ({
    source,
    scanned: 30 + index * 19,
    matched: 2 + (index % 3),
    status: "queued",
  }));
}

export class AgentEngine {
  constructor(store) {
    this.store = store;
  }

  async workspace() {
    const state = await this.store.read();
    return {
      activeRun: state.runs.at(-1) || null,
      runs: state.runs,
      profile: state.profiles.at(-1) || null,
      sources: state.sources,
      opportunities: state.opportunities,
      memory: state.memory,
      feedback: state.feedback,
    };
  }

  async startRun(url) {
    if (!url || !url.startsWith("http")) {
      throw new Error("A valid http(s) landing page URL is required.");
    }

    const state = await this.store.read();
    const runId = `run-${Date.now()}`;
    const profile = profileFromUrl(url);
    const sources = buildSources();
    const opportunities = buildOpportunities(runId, profile);
    const run = {
      id: runId,
      url,
      status: "complete",
      startedAt: now(),
      completedAt: now(),
      stages: stages.map((name, index) => ({
        name,
        status: "complete",
        detail: this.stageDetail(name, profile),
        order: index + 1,
      })),
      summary: `Found ${opportunities.length} reviewable opportunities for ${profile.company}.`,
    };

    state.runs.push(run);
    state.profiles.push(profile);
    state.sources = sources.map((source) => ({ ...source, status: "complete" }));
    state.opportunities = opportunities;
    await this.store.write(state);
    return { run, profile, sources: state.sources, opportunities };
  }

  stageDetail(name, profile) {
    const details = {
      "Read landing page": `Extracted offer and buyer language from ${profile.url}.`,
      "Infer GTM profile": `Built shared context for ${profile.audience.join(", ")}.`,
      "Build search angles": `Expanded ${profile.triggerPhrases.length} trigger phrases into source-specific searches.`,
      "Scan public sources": "Collected public conversations from source adapters.",
      "Score opportunities": "Ranked signals by intent, fit, usefulness, freshness, and community risk.",
      "Draft review actions": "Prepared human-reviewed replies, post ideas, and positioning notes.",
    };
    return details[name];
  }

  async getRun(id) {
    const state = await this.store.read();
    return state.runs.find((run) => run.id === id) || null;
  }

  async opportunities(filters = {}) {
    const state = await this.store.read();
    const q = filters.q.toLowerCase();
    return state.opportunities.filter((opportunity) => {
      const typeMatch = filters.type === "all" || opportunity.type === filters.type;
      const statusMatch = filters.status === "all" || opportunity.status === filters.status;
      const text = `${opportunity.title} ${opportunity.summary} ${opportunity.source}`.toLowerCase();
      return typeMatch && statusMatch && text.includes(q);
    });
  }

  async reviewOpportunity(id, action, note) {
    const validActions = new Set(["approve", "save", "teach", "dismiss"]);
    if (!validActions.has(action)) throw new Error("Invalid review action.");

    const state = await this.store.read();
    const opportunity = state.opportunities.find((item) => item.id === id);
    if (!opportunity) return null;

    const statusByAction = {
      approve: "approved",
      save: "saved",
      teach: "taught",
      dismiss: "dismissed",
    };

    opportunity.status = statusByAction[action];
    opportunity.updatedAt = now();

    const event = {
      id: `feedback-${Date.now()}`,
      opportunityId: id,
      action,
      note,
      createdAt: now(),
    };
    state.feedback.unshift(event);

    const memoryRule = this.memoryFromFeedback(opportunity, action, note);
    if (memoryRule) state.memory.unshift(memoryRule);
    state.memory = state.memory.slice(0, 10);

    await this.store.write(state);
    return { opportunity, feedback: event, memory: state.memory };
  }

  memoryFromFeedback(opportunity, action, note) {
    const suffix = note ? ` Operator note: ${note}` : "";
    if (action === "approve") {
      return {
        id: `memory-${Date.now()}`,
        rule: `Prioritize ${opportunity.source} ${opportunity.type.toLowerCase()} signals when they show ${opportunity.intent.toLowerCase()}.`,
        weight: 1.2,
        createdAt: now(),
      };
    }
    if (action === "dismiss") {
      return {
        id: `memory-${Date.now()}`,
        rule: `Lower priority for ${opportunity.source} signals that do not show enough buyer intent.${suffix}`,
        weight: 0.7,
        createdAt: now(),
      };
    }
    if (action === "teach") {
      return {
        id: `memory-${Date.now()}`,
        rule: `Boost opportunities similar to "${opportunity.title}" when the thread includes a named workflow pain.${suffix}`,
        weight: 1.4,
        createdAt: now(),
      };
    }
    if (action === "save") {
      return {
        id: `memory-${Date.now()}`,
        rule: `Reuse draft tone from ${opportunity.source}: specific, diagnostic, and action-oriented.`,
        weight: 1,
        createdAt: now(),
      };
    }
    return null;
  }

  async reset() {
    await this.store.reset();
    return this.workspace();
  }
}
