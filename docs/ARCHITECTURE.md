# CMO OS — Architecture

## Overview
CMO OS is a pipeline-driven application built on Next.js + Neon Postgres + Prisma.

It has six major layers:
1. **Source ingestion**
2. **Research enrichment**
3. **Opportunity analysis and scoring**
4. **Draft generation**
5. **Lead-specific chat refinement and manual approval**
6. **Manual email sending + monitoring**

---

## System Components

### 1. Next.js App
Responsible for:
- dashboard UI
- server actions / route handlers
- lead detail working room
- chat workflows
- manual review / approval / send actions

### 2. Neon Postgres
System of record for:
- companies
- research
- opportunities
- contacts
- lead threads
- thread messages
- email drafts
- email draft versions
- source runs
- outreach events
- feedback

### 3. Prisma ORM
Responsible for:
- type-safe DB schema access
- migrations
- query layer for dashboard + jobs

### 4. Job Layer
Can begin with simple cron + route handlers / scripts.
Responsible for:
- source runs
- research runs
- scoring runs
- initial draft generation runs
- manual send jobs

### 5. Lead Copilot Chat Layer
Responsible for:
- reading company + research + draft context
- responding to Devesh’s instructions on a lead
- generating revised draft versions
- preserving thread history

### 6. Resend
Responsible for:
- final message delivery only after manual click send
- provider message IDs
- webhook events

---

## Data Flow

### A. Source ingestion
Input:
- HN / YC / TechCrunch public sources

Output:
- source run record
- raw source item records
- company upsert

### B. Research enrichment
Input:
- company record with website/source URL

Output:
- research profile
- extracted public evidence
- normalized summary fields

### C. Analysis and scoring
Input:
- company + research profile

Output:
- opportunity record
- scores
- recommended outreach angle

### D. Initial draft generation
Input:
- qualified opportunity + contact/company context

Output:
- draft record
- initial draft version
- rationale record

### E. Lead chat refinement
Input:
- company context
- research profile
- GTM analysis
- active draft version
- previous chat history

Output:
- assistant response
- optional revised draft version
- version history preserved

### F. Human review
Input:
- draft record and versions

Output:
- approved / edited / rejected draft
- active draft version selected

### G. Sending
Input:
- explicitly selected active draft version

Output:
- Resend API call
- outreach event log
- updated statuses

---

## Pipeline States

### Company lifecycle
`new -> researched -> qualified -> drafted -> approved -> sent -> replied / rejected / archived`

### Draft lifecycle
`pending_review -> edited -> approved -> ready_to_send -> sent`
`pending_review -> rejected`
`approved -> failed`

### Version lifecycle
- first generated version is created automatically
- every dashboard chat/edit action may create a new version
- one version is marked active
- only active version may be sent

---

## Source Adapters
Each source adapter should implement a common interface:

- `fetchSourceItems()`
- `normalizeSourceItems()`
- `extractCandidateCompanies()`
- `upsertCompanies()`

This keeps the system extensible.

---

## Research Strategy
Research should use a tiered approach:

### Tier 1
- homepage
- about page
- pricing page
- product page

### Tier 2
- source article/post text
- launch description
- docs / blog if available

### Tier 3 (later)
- hiring pages
- social profiles
- founder interviews

Research output should be stored as structured fields, not just raw text.

---

## Scoring Engine
The scoring engine should be deterministic in storage, even if model-assisted.

### Inputs
- source recency
- company stage signal
- product category
- website clarity
- GTM maturity signal
- specificity of opportunity
- personalization confidence
- risk flags

### Outputs
- fit_score
- timing_score
- gtm_need_score
- personalization_score
- risk_score
- total_score

Store all components separately for explainability.

---

## Drafting Engine
The drafting engine should produce:
- short summary of why startup is relevant
- suggested GTM/product offer
- email draft subject
- email draft body
- tone marker / angle

Initial drafting should happen only after research + qualification.

---

## Lead Copilot Chat
This is a core part of the MVP.

### Responsibilities
- answer lead-specific questions
- make the draft shorter / more casual / more specific
- produce alternative versions
- adjust CTA / tone / offer angle
- preserve all iterations in DB

### Inputs
- company data
- research profile
- opportunity record
- contact data
- active draft version
- recent thread messages

### Outputs
- assistant reply
- optional new draft version
- metadata about what changed

---

## Approval System
Human review is a core safeguard.

Devesh should be able to:
- approve draft as-is
- manually edit draft
- reject draft
- snooze lead
- archive lead
- choose active version
- click Send manually

Approvals should be timestamped.

---

## Sending System
Sending should happen only from approved drafts and only from the active draft version.

### Flow
1. select approved draft
2. select active draft version
3. click Send
4. resolve sender identity
5. send via Resend
6. store provider message ID
7. update draft + version status
8. store outreach event

### Failure behavior
- mark draft `failed`
- keep error message in outreach event log
- do not silently retry indefinitely

---

## Monitoring and Observability
Need explicit tables/logs for:
- source run status
- research run status
- analysis run status
- send success/failure
- provider event logs
- lead chat activity
- draft version history

Dashboard should surface failures clearly.

---

## Security / Safety Notes
- no automatic sending in MVP
- only public-source research in MVP
- preserve source URLs for auditability
- keep secrets in env only
- validate structured model outputs before persistence
- no email leaves the system unless Devesh clicks Send

---

## Recommended Directory Layout

```txt
app/
  dashboard/
    page.tsx
    leads/
    approval/
    sources/
    sent/
lib/
  db.ts
  prisma.ts
  scoring.ts
  drafting.ts
  threads.ts
  sources/
    hackernews.ts
    yc.ts
    techcrunch.ts
  research/
    fetchCompanyPages.ts
    summarizeCompany.ts
  resend.ts
prisma/
  schema.prisma
scripts/
  run-source.ts
  run-research.ts
  run-analysis.ts
  run-drafts.ts
```

---

## Recommendation
For MVP, keep orchestration simple and explicit.
Avoid overbuilding queues too early.
Use:
- Prisma
- cron/scripts
- clear DB state transitions
- dashboard-first observability
- manual send only
