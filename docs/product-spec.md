# Product Spec

## Product

Pulse GTM Agents

## Problem

GTM teams miss useful public conversations because raw social listening is too noisy and disconnected from action.

## Users

- founder-led sales teams
- growth operators
- RevOps teams
- GTM engineers
- technical marketers

## Job To Be Done

When a team wants to find relevant public market moments, they need a system that understands the product, scores opportunities, drafts appropriate actions, and learns from operator review.

## MVP Behavior

### Start Run

The user enters a landing page URL. The system validates the URL and creates a run.

### Infer Profile

The run creates a shared GTM profile:

- company
- product category
- audience
- trigger phrases
- engagement boundaries
- confidence score

### Scan Sources

The local engine returns deterministic source scan results for:

- Reddit
- Hacker News
- GitHub Issues
- Product Hunt
- Web Search

### Create Opportunities

Each opportunity includes:

- type
- source
- title
- summary
- intent
- fit score
- risk score
- why it matters
- suggested action
- draft
- status

### Review Opportunities

Supported review actions:

- approve
- save
- teach
- dismiss

Review actions update:

- opportunity status
- feedback event log
- playbook memory

## Non-Goals

- auto-posting
- scraping private sources
- hiding scores inside a black box
- requiring external credentials for local development

## Success Criteria

- A new user can run the app locally with `npm run dev`.
- A run creates a profile and opportunities.
- Review actions persist to disk.
- Memory changes after review.
- Evals can verify the core loop.
