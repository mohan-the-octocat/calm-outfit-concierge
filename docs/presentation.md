# RetailNext Calm Outfit Concierge — Exec Brief (5–10 min)

## 1) Business Situation (assumptions from discovery)
- Event-driven shoppers (weddings, office parties, seasonal events) fail to find suitable, in-stock items; negative reviews cite “couldn’t find in store.”
- Inventory exists but is hard to surface by occasion/fit; store pickup often faster than delivery but underused.
- Current site is promo-heavy; choice overload hurts premium, time-poor customers.

## 2) OpenAI Platform Overview
- Reasoning + vision: `gpt-4o` for image/text understanding and structured outputs.
- Fast/low-cost tasks: `gpt-4o-mini` for rewrites/classification.
- Retrieval: `text-embedding-3-large` for high-quality semantic search.
- Safety: `omni-moderation-latest` for input/output checks.
- Responses API for multi-modal requests and tool-calling.

## 3) Solution Summary
- Calm, 3-question intake (“I am / I need / I like”) with optional image; prefilled by user profile.
- RAG retrieval over catalog + store inventory with size/store/budget filters.
- Fulfillment rail: pickup ETA + smart shipping (cut-offs, earliest arrival highlighted).
- Guardrails: suitability check vs occasion/season; moderation.
- Minimal UI that reveals contextual promos/new-arrival tags after intent capture.

## 4) Business Value
- Higher conversion & basket size: relevant, in-stock matches; fastest fulfillment surfaced.
- Fewer negative reviews: store-availability clarity and alternates/notify-me paths.
- Inventory efficiency: better sell-through of event-tagged items; less dead stock.
- Operational speed: associates use the same flow to serve in-store customers.

## 5) Architecture (GCP-native)
```mermaid
flowchart LR
  U[User] --> FE[Cloud CDN & Storage Web]
  FE --> API[Cloud Run API]
  API --> OAI[OpenAI APIs]
  API --> DB[(AlloyDB + pgvector)]
  API --> FS[Firestore Profiles]
  API --> INV[Inventory Tables]
  API --> SLA[Shipping SLA]
  API --> GCS[Cloud Storage assets]
  API --> LOG[Cloud Logging/Monitoring]
```

## 6) Flow Snapshot
```mermaid
sequenceDiagram
  participant U as User
  participant FE as Web UI
  participant API as Cloud Run API
  participant OAI as OpenAI
  participant DB as AlloyDB/pgvector
  participant FS as Firestore
  participant INV as Inventory
  participant SLA as SLA Store

  U->>FE: answers 3 questions / optional image URL
  FE->>API: intent payload
  API->>OAI: parse intent (4o/4o-mini)
  API->>FS: fetch profile defaults
  API->>OAI: embed query
  API->>DB: vector search + filters (size/store/budget)
  API->>OAI: suitability self-check
  API->>INV: pickup availability/ETA
  API->>SLA: shipping options/cut-offs
  API-->>FE: curated items + fulfillment rail + promos
```

## 7) Demo Plan (onsite)
- Show 3-step intake (prefilled profile), with an event like “evening reception in 3 days.”
- Upload or describe an outfit; see 3–6 curated items with pickup today/express tomorrow.
- Open detail overlay: size availability, return flag, reserve pickup (hold timer), and promo clarity.
- Hit “no size” path to show alternates/notify-me.

## 8) Risks & Mitigations
- Inventory freshness: frequent sync + last-updated/confidence display.
- Latency: use 4o-mini where possible; batch embeddings; CDN for web assets.
- Promo-seeker segment: contextual promos post-intent; A/B vs promo-heavy control.
- SLA variability: cut-off-aware rail; pickup-first fallback.

## 9) Next Steps
- Finalize SLA/timezone tables per region.
- Pilot with 1–2 stores; measure conversion, pickup attach, and negative-review reduction.
- Extend profile opt-in and consent for production rollout.
