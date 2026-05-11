# CMO OS — MVP Spec

## Goal
Build a human-supervised outbound operating system that discovers promising startups, researches them, identifies GTM/product opportunities, drafts short casual outreach emails, and lets Devesh monitor, chat on, edit, and manually send everything from a Next.js dashboard.

## Product Principle
This is **not** a spam bot.
This is a **prospect intelligence + personalized outbound OS**.

The system should optimize for:
- signal over volume
- relevance over generic personalization
- visibility over hidden automation
- human approval before any send
- fast iteration and learning

---

## MVP Scope

### In scope
1. Source startup/company leads from:
   - Hacker News
   - YC public company pages / launch pages
   - TechCrunch
2. Deduplicate and store discovered companies
3. Run company research from public website/pages
4. Generate structured GTM opportunity hypotheses
5. Score and prioritize companies
6. Draft short casual outreach emails
7. Refine drafts through a lead-specific chat interface in the dashboard
8. Store draft versions and allow side-by-side iteration
9. Send emails via Resend only when Devesh explicitly clicks Send
10. Track source runs, research runs, chat edits, sends, and statuses

### Out of scope for MVP
- fully autonomous sending
- auto-send campaigns without manual click approval
- large-scale contact enrichment
- reply classification automation
- domain rotation / warmup logic
- multi-user auth / teams
- advanced CRM sync
- aggressive scraping of protected/private sources

---

## Primary User
Devesh

He should be able to:
- see new startup leads quickly
- understand why a lead matters
- inspect the GTM reasoning
- chat with the system to improve the email
- compare versions
- approve/edit/reject drafts
- send manually
- monitor sending pipeline cleanly

---

## User Stories

### Lead discovery
- As Devesh, I want to see newly discovered startups from multiple sources in one place.
- As Devesh, I want duplicates merged so the list stays clean.

### Research
- As Devesh, I want each company to have a readable research profile.
- As Devesh, I want to know what they do, who they likely sell to, and where GTM help may matter.

### Opportunity analysis
- As Devesh, I want a prioritized list of companies with fit/timing/opportunity scores.
- As Devesh, I want the system to explain *why* a startup is worth contacting.

### Outreach
- As Devesh, I want email drafts that are short, casual, and specific.
- As Devesh, I want to chat with the system on a lead and ask it to tweak the email.
- As Devesh, I want multiple draft versions so I can compare and choose.
- As Devesh, I want approval controls before anything is sent.
- As Devesh, I want email sending to happen only when I explicitly click Send.

### Monitoring
- As Devesh, I want a dashboard for pipeline counts, statuses, and recent activity.

---

## Workflow

1. **Source ingestion**
   - Fetch startup candidates from enabled sources
   - Normalize, dedupe, and store raw lead data

2. **Research enrichment**
   - Visit company website / key public pages
   - Extract and summarize product, ICP, use cases, positioning
   - Capture research notes and source evidence

3. **GTM diagnosis**
   - Infer likely GTM maturity
   - Identify plausible GTM/product execution opportunities
   - Generate suggested offer angle

4. **Scoring**
   - Compute fit, timing, GTM need, personalization confidence, risk
   - Rank leads for review

5. **Drafting**
   - Generate short casual email subject/body
   - Save draft + rationale

6. **Lead chat refinement**
   - Devesh chats with the system on a specific lead
   - The system rewrites, shortens, changes tone, or regenerates variants
   - New draft versions are stored

7. **Human approval**
   - Devesh reviews, edits, approves, rejects, or snoozes
   - Devesh manually selects when to send

8. **Sending**
   - Only explicitly user-sent drafts go through Resend
   - Store provider IDs and status logs

9. **Feedback**
   - Record outcomes for future scoring/prompt tuning

---

## Source Connectors (MVP)

### 1. Hacker News
Use public APIs/pages to ingest:
- Show HN posts
- launch posts
- relevant startup/product launch threads

### 2. YC public pages
Use publicly available company listings/pages.

### 3. TechCrunch
Use public article pages for startup/funding/product-launch signals.

---

## Lead Qualification Logic
The system should score companies before they enter approval queue.

### Scoring dimensions
- **fit_score** — how likely Devesh can genuinely help
- **timing_score** — why now (launch/funding/momentum/hiring)
- **gtm_need_score** — likelihood they need GTM/product execution help
- **personalization_score** — enough context exists to write a strong email
- **risk_score** — low-quality source, weak signal, poor fit, too large, unclear value

### Priority formula
`total_score = fit + timing + gtm_need + personalization - risk`

### Review gate
Draft generation should happen only if:
- company website is valid
- research summary exists
- total score passes configurable threshold

---

## Email Style Rules
Email drafts should be:
- short
- casual
- direct
- specific
- non-agency sounding
- non-hypey

Avoid:
- fake admiration
- exaggerated personalization
- corporate GTM buzzwords
- long paragraphs
- hard CTA pressure

### Draft structure
- line 1: specific observation / why them
- line 2: where we could help / what we can build
- line 3: soft CTA

---

## Dashboard Spec

### `/dashboard`
Overview cards:
- leads discovered today
- researched leads
- leads needing review
- approved drafts
- sent emails
- recent source runs

### `/dashboard/leads`
Table with:
- company
- source
- stage/category
- total score
- status
- discovered_at
- research status
- draft status

### `/dashboard/leads/[id]`
Detailed company view with three working areas:

#### Left: company context
- company basics
- source info
- website/domain
- research summary
- GTM opportunity analysis
- scoring breakdown

#### Middle: draft editor
- subject field
- body field
- selected contact
- draft version history
- active version indicator
- Send button

#### Right: lead chat panel
- chat history
- prompt box
- quick actions:
  - make shorter
  - make more casual
  - make more specific
  - founder tone
  - generate 3 variants
  - soften CTA

### `/dashboard/approval`
Queue for human review:
- company
- why now
- proposed offer
- draft preview
- open in chat/editor
- approve / edit / reject / snooze

### `/dashboard/sources`
Source health:
- runs
- errors
- new leads count
- duplicate rate

### `/dashboard/sent`
Sent drafts:
- sent time
- provider status
- company/contact
- outcome state

---

## Status Model

### Company status
- `new`
- `researched`
- `qualified`
- `drafted`
- `approved`
- `sent`
- `replied`
- `rejected`
- `archived`

### Draft status
- `pending_review`
- `approved`
- `edited`
- `ready_to_send`
- `sent`
- `rejected`
- `failed`

### Run status
- `queued`
- `running`
- `succeeded`
- `failed`
- `partial`

---

## Job Design

### Source jobs
Periodic cron-driven jobs that:
- fetch source pages/APIs
- normalize leads
- store raw source items
- upsert companies

### Research jobs
Triggered for newly discovered companies.
Tasks:
- fetch homepage/about/product pages
- summarize content
- create research profile

### Analysis jobs
Triggered after research.
Tasks:
- compute GTM hypothesis
- compute scores
- decide draft eligibility

### Draft jobs
Triggered after analysis threshold met.
Tasks:
- create initial email draft
- save rationale and angle
- create initial draft version

### Lead chat jobs
Triggered from the dashboard when Devesh chats on a lead.
Tasks:
- read company + research + current draft context
- produce revised subject/body/angle
- save a new draft version
- preserve chat history

### Send jobs
Triggered only after Devesh explicitly clicks Send.
Tasks:
- send active draft version via Resend
- record delivery event

---

## Non-Functional Requirements
- clean auditability
- deterministic database state transitions
- clear failure logging
- source evidence preserved
- low hallucination risk through structured outputs
- safe to operate manually from dashboard

---

## Safety Rule
No email leaves the system unless Devesh clicks **Send**.

---

## MVP Success Criteria
The MVP is successful if Devesh can:
1. open dashboard and see sourced startups
2. inspect a company and understand the GTM reasoning
3. refine a draft through chat in the dashboard
4. send via Resend only by clicking Send
5. monitor what was sourced, drafted, revised, approved, and sent

---

## Recommended Build Order
1. Prisma schema + migrations
2. Next.js dashboard shell
3. source ingestion adapters
4. company research pipeline
5. scoring/opportunity pipeline
6. initial email draft generation
7. lead-specific chat refinement + versioning
8. manual-send Resend integration
9. logging and refinement
