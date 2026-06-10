const state = {
  workspace: null,
  opportunities: [],
  view: "run",
  filters: {
    q: "",
    type: "all",
    status: "all",
  },
};

const viewTitles = {
  run: "Run",
  profile: "Profile",
  inbox: "Inbox",
  memory: "Memory",
  api: "API",
};

const elements = {
  navItems: document.querySelectorAll(".nav-item"),
  views: document.querySelectorAll(".view"),
  viewTitle: document.querySelector("#viewTitle"),
  runForm: document.querySelector("#runForm"),
  urlInput: document.querySelector("#urlInput"),
  resetButton: document.querySelector("#resetButton"),
  runCount: document.querySelector("#runCount"),
  runStatus: document.querySelector("#runStatus"),
  stageList: document.querySelector("#stageList"),
  sourceList: document.querySelector("#sourceList"),
  profilePanel: document.querySelector("#profilePanel"),
  boundaryList: document.querySelector("#boundaryList"),
  opportunityList: document.querySelector("#opportunityList"),
  searchInput: document.querySelector("#searchInput"),
  typeFilter: document.querySelector("#typeFilter"),
  statusFilter: document.querySelector("#statusFilter"),
  memoryList: document.querySelector("#memoryList"),
  memoryCount: document.querySelector("#memoryCount"),
  feedbackList: document.querySelector("#feedbackList"),
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...options,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body;
}

function emptyNode(message = "Start a run to populate this view.") {
  const node = document.createElement("div");
  node.className = "empty";
  node.innerHTML = `<strong>No data yet</strong><p>${message}</p>`;
  return node;
}

function setView(view) {
  state.view = view;
  elements.navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  elements.views.forEach((section) => section.classList.toggle("active", section.id === view));
  elements.viewTitle.textContent = viewTitles[view];
}

function renderRun() {
  const run = state.workspace?.activeRun;
  elements.runCount.textContent = `${state.workspace?.activeRun ? state.workspace.runs?.length || 1 : 0} runs`;
  elements.runStatus.textContent = run?.status || "No run";
  elements.stageList.innerHTML = "";
  elements.sourceList.innerHTML = "";

  if (!run) {
    elements.stageList.appendChild(emptyNode());
    elements.sourceList.appendChild(emptyNode());
    return;
  }

  run.stages.forEach((stage) => {
    const item = document.createElement("div");
    item.className = "stage-row";
    item.innerHTML = `
      <span>${String(stage.order).padStart(2, "0")}</span>
      <div>
        <strong>${stage.name}</strong>
        <p>${stage.detail}</p>
      </div>
      <em>${stage.status}</em>
    `;
    elements.stageList.appendChild(item);
  });

  state.workspace.sources.forEach((source) => {
    const item = document.createElement("div");
    item.className = "source-row";
    item.innerHTML = `
      <div>
        <strong>${source.source}</strong>
        <p>${source.scanned} scanned - ${source.matched} matched</p>
      </div>
      <span class="mini-pill">${source.status}</span>
    `;
    elements.sourceList.appendChild(item);
  });
}

function renderProfile() {
  const profile = state.workspace?.profile;
  elements.profilePanel.innerHTML = "";
  elements.boundaryList.innerHTML = "";

  if (!profile) {
    elements.profilePanel.appendChild(emptyNode());
    elements.boundaryList.appendChild(emptyNode());
    return;
  }

  elements.profilePanel.innerHTML = `
    <div class="profile-card">
      <span>Company</span>
      <strong>${profile.company}</strong>
    </div>
    <div class="profile-card">
      <span>Product</span>
      <strong>${profile.product}</strong>
    </div>
    <div class="profile-card">
      <span>Audience</span>
      <strong>${profile.audience.join(", ")}</strong>
    </div>
    <div class="profile-card">
      <span>Confidence</span>
      <strong>${profile.confidence}%</strong>
    </div>
    <div class="tag-list">${profile.triggerPhrases.map((phrase) => `<span>${phrase}</span>`).join("")}</div>
  `;

  profile.boundaries.forEach((boundary) => {
    const item = document.createElement("div");
    item.className = "memory-row";
    item.innerHTML = `<p>${boundary}</p>`;
    elements.boundaryList.appendChild(item);
  });
}

function renderOpportunities() {
  elements.opportunityList.innerHTML = "";
  if (!state.opportunities.length) {
    elements.opportunityList.appendChild(emptyNode("No opportunities match the current filters."));
    return;
  }

  state.opportunities.forEach((opportunity) => {
    const card = document.createElement("div");
    card.className = "opportunity-card";
    card.innerHTML = `
      <div class="opportunity-top">
        <div>
          <p class="eyebrow">${opportunity.type} - ${opportunity.source}</p>
          <h3>${opportunity.title}</h3>
        </div>
        <div class="score-stack">
          <span>Fit ${opportunity.fitScore}</span>
          <span>Risk ${opportunity.riskScore}</span>
          <span>${opportunity.status}</span>
        </div>
      </div>
      <p>${opportunity.summary}</p>
      <dl>
        <div>
          <dt>Why</dt>
          <dd>${opportunity.whyItMatters}</dd>
        </div>
        <div>
          <dt>Action</dt>
          <dd>${opportunity.suggestedAction}</dd>
        </div>
      </dl>
      <blockquote>${opportunity.draft}</blockquote>
      <div class="card-actions">
        <button data-action="approve" data-id="${opportunity.id}" type="button">Approve</button>
        <button data-action="save" data-id="${opportunity.id}" type="button">Save</button>
        <button data-action="teach" data-id="${opportunity.id}" type="button">Teach</button>
        <button data-action="dismiss" data-id="${opportunity.id}" type="button">Dismiss</button>
      </div>
    `;
    elements.opportunityList.appendChild(card);
  });
}

function renderMemory() {
  const memory = state.workspace?.memory || [];
  const feedback = state.workspace?.feedback || [];
  elements.memoryList.innerHTML = "";
  elements.feedbackList.innerHTML = "";
  elements.memoryCount.textContent = `${memory.length} rules`;

  memory.forEach((item) => {
    const row = document.createElement("div");
    row.className = "memory-row";
    row.innerHTML = `<strong>${item.weight}x</strong><p>${item.rule}</p>`;
    elements.memoryList.appendChild(row);
  });

  if (!feedback.length) {
    elements.feedbackList.appendChild(emptyNode("Review an opportunity to create feedback events."));
    return;
  }

  feedback.forEach((item) => {
    const row = document.createElement("div");
    row.className = "memory-row";
    row.innerHTML = `<strong>${item.action}</strong><p>${item.opportunityId}</p>`;
    elements.feedbackList.appendChild(row);
  });
}

async function refreshWorkspace() {
  state.workspace = await api("/api/workspace");
  await refreshOpportunities();
  renderRun();
  renderProfile();
  renderMemory();
}

async function refreshOpportunities() {
  const params = new URLSearchParams(state.filters);
  state.opportunities = await api(`/api/opportunities?${params.toString()}`);
  renderOpportunities();
}

async function startRun(event) {
  event.preventDefault();
  const result = await api("/api/runs", {
    method: "POST",
    body: JSON.stringify({ url: elements.urlInput.value }),
  });
  state.workspace.activeRun = result.run;
  setView("inbox");
  await refreshWorkspace();
}

async function reviewOpportunity(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  await api(`/api/opportunities/${button.dataset.id}/${button.dataset.action}`, {
    method: "POST",
    body: JSON.stringify({ note: "Reviewed in local workspace" }),
  });
  await refreshWorkspace();
}

async function resetData() {
  await api("/api/reset", { method: "POST" });
  await refreshWorkspace();
  setView("run");
}

elements.navItems.forEach((item) => {
  item.addEventListener("click", () => setView(item.dataset.view));
});

elements.runForm.addEventListener("submit", startRun);
elements.resetButton.addEventListener("click", resetData);
elements.opportunityList.addEventListener("click", reviewOpportunity);
elements.searchInput.addEventListener("input", async (event) => {
  state.filters.q = event.target.value;
  await refreshOpportunities();
});
elements.typeFilter.addEventListener("change", async (event) => {
  state.filters.type = event.target.value;
  await refreshOpportunities();
});
elements.statusFilter.addEventListener("change", async (event) => {
  state.filters.status = event.target.value;
  await refreshOpportunities();
});

refreshWorkspace().catch((error) => {
  document.body.innerHTML = `<main class="fatal"><h1>Pulse GTM Agents</h1><p>${error.message}</p></main>`;
});
