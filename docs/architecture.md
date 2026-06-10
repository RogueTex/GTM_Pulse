# Architecture

Pulse GTM Agents is a local full-stack Node application with a deterministic agent engine and JSON persistence.

## Runtime

```text
Browser UI
  -> /api/workspace
  -> /api/runs
  -> /api/opportunities
  -> /api/opportunities/:id/:action
  -> AgentEngine
  -> Store
  -> data/state.json
```

## Server

`server/index.js` owns the HTTP server, static file serving, API routing, and JSON responses.

It uses only built-in Node modules:

- `node:http`
- `node:fs/promises`
- `node:path`
- `node:url`

## Agent Engine

`server/agent-engine.js` owns product behavior:

- URL validation
- GTM profile inference
- run creation
- source scan generation
- opportunity generation
- opportunity filtering
- review actions
- feedback events
- playbook memory updates

The engine is deterministic so local evals can test behavior without network calls or model calls.

## Store

`server/store.js` owns persistence.

The store reads and writes a single JSON document:

```text
data/state.json
```

This makes local development transparent. You can inspect the entire application state without a database.

## Frontend

`public/app.js` owns client state and API calls.

It renders:

- run lifecycle
- source activity
- GTM profile
- opportunity inbox
- memory rules
- feedback events
- API route list

## Production Extension Path

The deterministic engine can be swapped piece by piece:

- replace profile inference with an LLM structured-output call
- replace source templates with adapters for Reddit, Hacker News, GitHub, LinkedIn, X, and web search
- replace JSON store with Postgres
- add background schedules for recurring runs
- add auth and team workspaces
- add queue-backed review workflows
- add outbound alerting for high-fit opportunities
