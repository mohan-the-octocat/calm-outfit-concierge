# RetailNext Calm Outfit Concierge — Deck

## Slide 1 — Purpose
- Fix “can’t find in store” pain for event-driven shoppers.
- Offer calm, curated path to in-stock outfits with fastest fulfillment.

## Slide 2 — Business Situation
- Event occasions (weddings, office parties) drive urgent needs.
- Negative reviews cite inability to locate styles/sizes in store.
- Site is promo-heavy → choice overload; pickup underused despite speed.

## Slide 3 — What We’ll Show
- 3-question intake ("I am / I need / I like") + optional image.
- In-stock, occasion-aware picks with pickup + shipping rail.
- Guardrails and alternates/notify-me to avoid dead ends.

## Slide 4 — OpenAI Platform
- `gpt-4o`: vision + reasoning; structured JSON for intent/suitability.
- `gpt-4o-mini`: fast/cheap rewrites & classification.
- `text-embedding-3-large`: high-quality retrieval.
- `omni-moderation-latest`: safety on input/output.
- Responses API for multi-modal + tool calling.

## Slide 5 — Solution Flow
```mermaid
flowchart LR
  U[User] --> FE[Calm Web UI]
  FE --> API[Cloud Run API]
  API --> OAI[OpenAI]
  API --> DB[(AlloyDB + pgvector)]
  API --> FS[Firestore Profiles]
  API --> INV[Inventory]
  API --> SLA[Shipping SLA]
  API --> GCS[Images]
```

## Slide 6 — Request Sequence
```mermaid
sequenceDiagram
  participant U as User
  participant FE as Web
  participant API as API
  participant OAI as OpenAI
  participant DB as Vector DB
  participant FS as Profile
  participant INV as Inventory
  participant SLA as SLA
  U->>FE: 3 answers + optional image URL
  FE->>API: intent payload
  API->>OAI: parse intent (4o/4o-mini)
  API->>FS: get profile defaults
  API->>OAI: embed query
  API->>DB: vector search + filters
  API->>OAI: suitability check
  API->>INV: pickup ETA
  API->>SLA: shipping options
  API-->>FE: curated items + fulfillment rail
```

## Slide 7 — Product Experience
- Calm 3-step intake with profile prefill.
- Results: 3–6 items, hero slots ≤2, freshness tags, contextual promo chip.
- Fulfillment rail: pickup vs same-day/express/standard with cut-offs.
- Detail: size/store selector, return flag, reserve pickup (hold timer).
- Out-of-stock: alternates + notify-me.

## Slide 8 — Business Value
- Conversion & basket lift from relevant, in-stock matches.
- Fewer negative reviews via availability clarity and alternates.
- Higher pickup/express attach; faster time-to-outfit.
- Better sell-through of event-tagged inventory; lower dead stock.

## Slide 9 — Architecture (GCP-native)
- Frontend: Cloud Storage + Cloud CDN.
- API: Cloud Run (FastAPI, Python).
- Data: AlloyDB + pgvector; Firestore for profiles; Cloud Storage for assets.
- Jobs: Cloud Run Jobs + Scheduler; Pub/Sub for inventory updates.
- Observability: Cloud Logging/Monitoring; Secret Manager; optional Cloud Armor.

## Slide 10 — Pilot Plan & Metrics
- Pilot 1–2 stores; measure conversion, pickup/express attach, negative-review delta.
- SLOs: API p95 ≤3.5s (text), ≤5s (image); inventory lag within target.
- A/B minimal vs promo-heavy for promo-seeker segment.

## Slide 11 — Risks & Mitigations
- Inventory freshness → frequent sync, last-updated/confidence display.
- Latency → 4o-mini where possible; caching; CDN assets.
- SLA variability → cut-off-aware rail; pickup-first fallback.
- Promo-seeker drop-off → contextual promos post-intent; segment A/B.

## Slide 12 — Call to Action
- Approve pilot scope and data feeds (catalog, inventory, SLA).
- Provide store list for pickup enablement.
- Schedule exec demo using the calm flow.
