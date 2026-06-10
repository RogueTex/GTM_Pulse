# Architecture

Pulse GTM Agents currently ships as a dependency-free static prototype. The frontend simulates the core loop that a production agent system would run with real model calls, search adapters, persistence, and scheduled jobs.

## Current Architecture

```text
index.html
  App structure and product surfaces

styles.css
  Responsive application UI

app.js
  Seeded agent stages, profile fields, questions, opportunities, scoring,
  inbox filtering, dry-run streaming, and playbook memory updates
```

## Production Architecture

```text
Landing Page URL
  -> Ingestion Service
  -> GTM Profile Extractor
  -> Dynamic Question Generator
  -> Source Search Adapters
  -> Opportunity Scorer
  -> Draft Generator
  -> Human Review Queue
  -> Feedback Memory
  -> Hourly Monitor
  -> Email Alerts
```

## Suggested Stack

- Next.js for the application shell and API routes
- OpenAI structured outputs for GTM profile, opportunity scoring, and drafts
- Exa or Firecrawl for landing page and web research
- Source adapters for Reddit, Hacker News, GitHub issues, and web search
- Supabase Postgres for profiles, opportunities, feedback, and run state
- Cron jobs for recurring research
- Resend for high-quality opportunity alerts

## Data Model Sketch

```text
profiles
  id
  url
  product_name
  description
  target_customers
  excluded_audiences
  trigger_phrases
  competitors
  tone_rules
  created_at
  updated_at

opportunities
  id
  profile_id
  source
  source_url
  type
  summary
  why_it_matters
  suggested_action
  draft
  fit_score
  risk_score
  status
  created_at

feedback_events
  id
  opportunity_id
  action
  note
  created_at

playbook_rules
  id
  profile_id
  rule
  weight
  source_event_id
  created_at
```

## Agent Responsibilities

### Profile Agent

Reads the landing page and creates the shared GTM profile. It should capture product, audience, pain, alternatives, differentiators, excluded users, trigger phrases, and tone boundaries.

### Question Agent

Finds only the missing context that materially improves opportunity quality. The product should feel like reviewing a smart first draft, not filling out a long form.

### Source Agents

Search source-specific conversations and preserve platform norms. Reddit, Hacker News, and GitHub all require different standards for what counts as useful participation.

### Scoring Agent

Scores opportunity fit, risk, freshness, intent, novelty, and usefulness. Scores must be visible so the operator understands why something is recommended.

### Draft Agent

Drafts a useful response or original post idea. It should lead with help, disclose appropriately, and avoid spammy automation.

### Memory Agent

Turns operator feedback into playbook rules that influence future scoring, prioritization, and draft tone.
