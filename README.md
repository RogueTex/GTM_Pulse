# Pulse GTM Agents

Pulse GTM Agents is an agent-native go-to-market system.

It starts with one landing page, infers a GTM profile, streams a live dry-run research process, finds high-intent public market signals, drafts useful human-reviewed actions, and updates a visible campaign playbook from operator feedback.

The product adds a distinct operating layer: **Signal-to-Playbook Memory**.

## Core Loop

1. Enter a company landing page.
2. The agents infer product, ICP, trigger phrases, competitors, and engagement boundaries.
3. The run streams research stages so the user can see the agent working.
4. Opportunities appear as comment ideas, original post ideas, and competitive intelligence.
5. Each opportunity includes fit score, risk score, why it matters, suggested action, and a draft.
6. The user approves, copies, dismisses, or teaches the system.
7. Feedback updates the visible playbook memory.

## Why It Matters

This is not a generic AI chatbot. It is designed around GTM workflow, agent UX, scoring, human review, and a clear path toward real integrations.

The current build is intentionally dependency-free so it can run anywhere, while the repo documents how the system can evolve into a full production service.

## Features

- One-URL onboarding flow
- Live dry-run agent progress
- Source activity panel
- Inferred GTM profile
- Dynamic follow-up questions
- Opportunity inbox with search and filtering
- Fit and risk scoring
- Human-approved drafts
- Approve, save, teach, and dismiss actions
- Signal-to-Playbook Memory
- Medium article draft for positioning the build

## Run Locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

## Repo Map

```text
.
├── index.html
├── styles.css
├── app.js
├── article-draft.md
└── docs
    ├── architecture.md
    └── product-spec.md
```

## Real Product Extension Points

- Landing page ingestion via Exa, Firecrawl, or custom fetcher
- Structured GTM profile extraction with an LLM
- Search adapters for Reddit, Hacker News, GitHub, X, LinkedIn, and web search
- Persistent storage for profiles, opportunities, feedback, and learned rules
- Email alerts for high-fit opportunities
- Browser companion for approved research missions
- Human review queue with approval, edits, and audit history

## Article Angle

Suggested Medium title:

> I Built GTM Agents That Turn Market Signals Into a Living Playbook

The article draft is in `article-draft.md`.
