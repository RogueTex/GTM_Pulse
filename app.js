const stages = [
  {
    label: "Reading website",
    detail: "Extracted product promise, customer language, and proof points from the landing page.",
  },
  {
    label: "Inferring GTM profile",
    detail: "Mapped target users, pain phrases, competitors, exclusions, and tone boundaries.",
  },
  {
    label: "Generating search angles",
    detail: "Built queries around alternatives, enrichment accuracy, data hygiene, and sales ops workflows.",
  },
  {
    label: "Searching public sources",
    detail: "Scanned Reddit, Hacker News, GitHub issues, launch comments, and the open web.",
  },
  {
    label: "Scoring fit and risk",
    detail: "Ranked each signal by buyer intent, freshness, usefulness, novelty, and community risk.",
  },
  {
    label: "Drafting human review actions",
    detail: "Prepared useful replies, post ideas, and competitive notes with platform norms attached.",
  },
];

const sources = [
  { name: "Reddit", scanned: 126, found: 8, status: "Queued" },
  { name: "Hacker News", scanned: 42, found: 3, status: "Queued" },
  { name: "GitHub Issues", scanned: 68, found: 4, status: "Queued" },
  { name: "Product Hunt", scanned: 31, found: 2, status: "Queued" },
  { name: "Web search", scanned: 94, found: 6, status: "Queued" },
];

const profile = [
  {
    title: "Product",
    confidence: 92,
    body: "B2B data enrichment and company intelligence for revenue teams that need cleaner account context.",
  },
  {
    title: "Best-fit users",
    confidence: 86,
    body: "RevOps, sales ops, growth teams, and founders running outbound or account-based motions.",
  },
  {
    title: "Trigger phrases",
    confidence: 81,
    body: "bad CRM data, lead enrichment, firmographic accuracy, account scoring, sales intelligence alternatives.",
  },
  {
    title: "Boundaries",
    confidence: 78,
    body: "Do not spam cold threads. Prioritize helpful diagnostics, practical context, and transparent disclosure.",
  },
];

const questions = [
  {
    question: "Should the agents compare directly against competitors?",
    suggestions: ["Use direct comparison only when a thread asks for alternatives.", "Avoid aggressive vendor dunking."],
  },
  {
    question: "Which source should be prioritized for fast replies?",
    suggestions: ["Prioritize Reddit and GitHub issues for pain-rich discussions.", "Use Hacker News for strategic post ideas."],
  },
  {
    question: "What tone should drafts use?",
    suggestions: ["Operator-to-operator, specific, and light on claims.", "Lead with the problem before mentioning the product."],
  },
];

const opportunities = [
  {
    id: 1,
    type: "Comment",
    source: "Reddit",
    title: "Founder asks for Clearbit alternative after enrichment misses",
    summary: "A B2B SaaS founder says their outbound list quality dropped after stale enrichment data.",
    why: "High intent, named problem, asks for alternatives, and matches the ICP.",
    action: "Reply with a diagnostic checklist and disclose the product only after helping.",
    draft: "Before swapping tools, I would check three things: source freshness, domain matching, and whether enrichment is happening before or after dedupe. If the issue is stale firmographics, a better enrichment workflow can help more than just changing vendors.",
    fit: 94,
    risk: 18,
    status: "New",
  },
  {
    id: 2,
    type: "Post",
    source: "Hacker News",
    title: "Repeated discussion about CRM data decay",
    summary: "Multiple comments mention how fast company size, role, and domain data decay in sales systems.",
    why: "Good original post opportunity because the pain is broad and educational.",
    action: "Write a tactical post on why CRM data decays and how GTM teams should refresh it.",
    draft: "A practical post: 'CRM data does not go bad all at once. It decays field by field.' Show a simple refresh cadence and explain which fields matter most for outbound.",
    fit: 88,
    risk: 24,
    status: "New",
  },
  {
    id: 3,
    type: "Competitive",
    source: "Product Hunt",
    title: "New lightweight enrichment tool launches with founder-friendly pricing",
    summary: "A new competitor is positioning around price, simplicity, and no annual contracts.",
    why: "Competitive movement that may pull early-stage buyers away from heavier platforms.",
    action: "Add a positioning note around data depth, reliability, and scale readiness.",
    draft: "Track whether buyers frame the launch as cheaper enrichment or simpler account intelligence. The response should avoid price defense and focus on workflow reliability.",
    fit: 81,
    risk: 12,
    status: "New",
  },
  {
    id: 4,
    type: "Comment",
    source: "GitHub Issues",
    title: "Open-source CRM users discuss missing firmographic enrichment",
    summary: "A thread asks how to attach company metadata to inbound leads without building a custom scraper.",
    why: "Developer-friendly, specific workflow pain, and low community risk if the answer is technical.",
    action: "Share implementation options and link only if asked.",
    draft: "For this flow I would avoid scraping first. Start with domain normalization, enrich by company domain, then store confidence and source timestamps so sales can see what changed.",
    fit: 90,
    risk: 20,
    status: "New",
  },
  {
    id: 5,
    type: "Post",
    source: "Web search",
    title: "Search volume rising for sales intelligence alternatives",
    summary: "Queries around alternatives and data accuracy are clustered around quarter-end planning.",
    why: "Good timing for a comparison asset with a practical buyer checklist.",
    action: "Draft a short post and longer checklist for evaluating enrichment vendors.",
    draft: "The best sales intelligence tool is not the one with the largest database. It is the one that keeps your highest-value fields accurate at the moment your team acts.",
    fit: 84,
    risk: 15,
    status: "New",
  },
];

const state = {
  view: "run",
  runStarted: false,
  completedStages: 0,
  search: "",
  filter: "all",
  memory: [
    "Prioritize threads that explicitly ask for alternatives or implementation help.",
    "Avoid replying when the only hook is a brand mention without a stated problem.",
    "Lead with a diagnostic checklist before mentioning product fit.",
  ],
  accepted: 0,
  dismissed: 0,
};

const viewTitles = {
  run: "Live run",
  profile: "GTM profile",
  inbox: "Opportunity inbox",
  memory: "Playbook memory",
  article: "Medium draft",
};

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const viewTitle = document.querySelector("#viewTitle");
const runForm = document.querySelector("#runForm");
const runStatus = document.querySelector("#runStatus");
const stageList = document.querySelector("#stageList");
const sourceList = document.querySelector("#sourceList");
const profileCards = document.querySelector("#profileCards");
const questionList = document.querySelector("#questionList");
const opportunityList = document.querySelector("#opportunityList");
const opportunitySearch = document.querySelector("#opportunitySearch");
const opportunityFilter = document.querySelector("#opportunityFilter");
const memoryRules = document.querySelector("#memoryRules");
const memoryScore = document.querySelector("#memoryScore");
const playbook = document.querySelector("#playbook");

function renderView() {
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === state.view));
  views.forEach((view) => view.classList.toggle("active", view.id === state.view));
  viewTitle.textContent = viewTitles[state.view];
}

function renderStages() {
  stageList.innerHTML = "";
  stages.forEach((stage, index) => {
    const done = index < state.completedStages;
    const active = index === state.completedStages && state.runStarted;
    const row = document.createElement("article");
    row.className = `stage ${done ? "done" : ""} ${active ? "active" : ""}`;
    row.innerHTML = `
      <span class="stage-index">${String(index + 1).padStart(2, "0")}</span>
      <div>
        <strong>${stage.label}</strong>
        <p>${stage.detail}</p>
      </div>
    `;
    stageList.appendChild(row);
  });
}

function renderSources() {
  sourceList.innerHTML = "";
  sources.forEach((source, index) => {
    const active = state.runStarted && index < Math.max(1, state.completedStages - 1);
    const complete = state.completedStages >= 5 && index < sources.length;
    const row = document.createElement("article");
    row.className = "source-row";
    row.innerHTML = `
      <div>
        <strong>${source.name}</strong>
        <p>${source.scanned} scanned - ${source.found} useful signals</p>
      </div>
      <span class="mini-pill">${complete ? "Done" : active ? "Scanning" : source.status}</span>
    `;
    sourceList.appendChild(row);
  });
}

function renderProfile() {
  profileCards.innerHTML = "";
  profile.forEach((item) => {
    const card = document.createElement("article");
    card.className = "profile-card";
    card.innerHTML = `
      <div class="card-top">
        <strong>${item.title}</strong>
        <span>${item.confidence}% confidence</span>
      </div>
      <p>${item.body}</p>
    `;
    profileCards.appendChild(card);
  });

  questionList.innerHTML = "";
  questions.forEach((item) => {
    const card = document.createElement("article");
    card.className = "question-card";
    card.innerHTML = `
      <strong>${item.question}</strong>
      <div class="suggestion-list">
        ${item.suggestions.map((suggestion) => `<button type="button">${suggestion}</button>`).join("")}
      </div>
    `;
    questionList.appendChild(card);
  });
}

function filteredOpportunities() {
  return opportunities.filter((opportunity) => {
    const filterMatch = state.filter === "all" || opportunity.type === state.filter;
    const haystack = `${opportunity.title} ${opportunity.summary} ${opportunity.source}`.toLowerCase();
    return filterMatch && haystack.includes(state.search.toLowerCase());
  });
}

function renderOpportunities() {
  const visible = filteredOpportunities();
  opportunityList.innerHTML = "";

  visible.forEach((opportunity) => {
    const card = document.createElement("article");
    card.className = "opportunity-card";
    card.innerHTML = `
      <div class="opportunity-top">
        <div>
          <p class="eyebrow">${opportunity.type} - ${opportunity.source}</p>
          <h3>${opportunity.title}</h3>
        </div>
        <div class="score-stack">
          <span class="score good">Fit ${opportunity.fit}</span>
          <span class="score risk">Risk ${opportunity.risk}</span>
        </div>
      </div>
      <p>${opportunity.summary}</p>
      <dl class="opportunity-detail">
        <div>
          <dt>Why it matters</dt>
          <dd>${opportunity.why}</dd>
        </div>
        <div>
          <dt>Suggested action</dt>
          <dd>${opportunity.action}</dd>
        </div>
      </dl>
      <blockquote>${opportunity.draft}</blockquote>
      <div class="card-actions">
        <button class="primary-button small" data-action="approve" data-id="${opportunity.id}" type="button">Approve</button>
        <button class="secondary-button small" data-action="save" data-id="${opportunity.id}" type="button">Save draft</button>
        <button class="secondary-button small" data-action="teach" data-id="${opportunity.id}" type="button">Teach</button>
        <button class="ghost-button small" data-action="dismiss" data-id="${opportunity.id}" type="button">Dismiss</button>
      </div>
    `;
    opportunityList.appendChild(card);
  });

  if (!visible.length) {
    opportunityList.innerHTML = '<article class="empty-state"><strong>No matching opportunities</strong><p>Try another source type or search phrase.</p></article>';
  }
}

function renderMemory() {
  memoryRules.innerHTML = "";
  state.memory.forEach((rule, index) => {
    const row = document.createElement("article");
    row.className = "memory-rule";
    row.innerHTML = `<span>${String(index + 1).padStart(2, "0")}</span><p>${rule}</p>`;
    memoryRules.appendChild(row);
  });

  memoryScore.textContent = `${state.memory.length} rules`;
  playbook.innerHTML = `
    <article>
      <strong>Campaign focus</strong>
      <p>Alternative-seeking founders and RevOps teams with clear data quality pain.</p>
    </article>
    <article>
      <strong>Best opening move</strong>
      <p>Diagnostic checklist, then optional product mention after the thread has context.</p>
    </article>
    <article>
      <strong>Operator feedback</strong>
      <p>${state.accepted} approved - ${state.dismissed} dismissed - memory is steering future scoring.</p>
    </article>
  `;
}

function startRun() {
  state.runStarted = true;
  state.completedStages = 0;
  runStatus.textContent = "Running";
  renderStages();
  renderSources();

  stages.forEach((_, index) => {
    window.setTimeout(() => {
      state.completedStages = index + 1;
      runStatus.textContent = state.completedStages === stages.length ? "Complete" : "Running";
      renderStages();
      renderSources();
      if (state.completedStages === 4) {
        state.view = "inbox";
        renderView();
      }
    }, 520 * (index + 1));
  });
}

function handleOpportunityAction(action, id) {
  const opportunity = opportunities.find((item) => item.id === Number(id));
  if (!opportunity) return;

  if (action === "approve") {
    state.accepted += 1;
    state.memory.unshift(`Approved ${opportunity.source} ${opportunity.type.toLowerCase()}: ${opportunity.action}`);
  }

  if (action === "dismiss") {
    state.dismissed += 1;
    state.memory.unshift(`Dismissed a ${opportunity.source} signal unless it has stronger buyer intent.`);
  }

  if (action === "teach") {
    state.memory.unshift(`Boost opportunities like "${opportunity.title}" when the thread includes a named workflow pain.`);
  }

  if (action === "save") {
    navigator.clipboard?.writeText(opportunity.draft);
    state.memory.unshift(`Saved draft for ${opportunity.source}; preserve this tone for similar opportunities.`);
  }

  state.memory = state.memory.slice(0, 8);
  renderMemory();
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    state.view = item.dataset.view;
    renderView();
  });
});

runForm.addEventListener("submit", (event) => {
  event.preventDefault();
  startRun();
});

opportunitySearch.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderOpportunities();
});

opportunityFilter.addEventListener("change", (event) => {
  state.filter = event.target.value;
  renderOpportunities();
});

opportunityList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  handleOpportunityAction(button.dataset.action, button.dataset.id);
});

renderView();
renderStages();
renderSources();
renderProfile();
renderOpportunities();
renderMemory();
