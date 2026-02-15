import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <aside class="nav">
        <div
          *ngFor="let slide of slides; let i = index"
          class="nav-item"
          [class.active]="i === selectedIndex"
          (click)="select(i)"
        >
          <span class="chevron">›</span>
          <span class="nav-title">{{ slide.title }}</span>
        </div>
      </aside>

      <main class="content">
        <header class="slide-header">
          <div class="pill">Slide {{ selectedIndex + 1 }} / {{ slides.length }}</div>
          <h1>{{ slides[selectedIndex].title }}</h1>
        </header>

        <ul *ngIf="slides[selectedIndex].bullets?.length">
          <li *ngFor="let bullet of slides[selectedIndex].bullets">
            {{ bullet }}
          </li>
        </ul>

        <pre *ngIf="slides[selectedIndex].code" class="code"><code>{{ slides[selectedIndex].code }}</code></pre>
      </main>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif;
        color: #101010;
        background: #f7f5f3;
        min-height: 100vh;
      }
      .page {
        display: grid;
        grid-template-columns: 240px 1fr;
        gap: 20px;
        padding: 32px;
      }
      .nav {
        background: #fff;
        border: 1px solid #e5e1da;
        border-radius: 14px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.06);
        padding: 12px;
      }
      .nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        cursor: pointer;
        color: #4a433c;
        transition: background 150ms ease, color 150ms ease;
      }
      .nav-item:hover {
        background: #f3efe9;
        color: #1a1612;
      }
      .nav-item.active {
        background: #e8decf;
        color: #1a1612;
        font-weight: 600;
      }
      .chevron {
        font-size: 18px;
        transform: translateY(-1px);
      }
      .content {
        background: #fff;
        border: 1px solid #e5e1da;
        border-radius: 16px;
        box-shadow: 0 16px 34px rgba(0, 0, 0, 0.06);
        padding: 28px;
      }
      .slide-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 14px;
      }
      .slide-header h1 {
        margin: 0;
        font-size: 24px;
        letter-spacing: -0.01em;
      }
      .pill {
        padding: 6px 10px;
        border-radius: 999px;
        background: #f0e7d9;
        border: 1px solid #e0d5c2;
        font-size: 12px;
        color: #5a5248;
      }
      ul {
        margin: 0;
        padding-left: 18px;
        display: grid;
        gap: 8px;
        font-size: 15px;
        line-height: 1.5;
      }
      li {
        color: #2c2620;
      }
      .code {
        background: #0f172a;
        color: #e2e8f0;
        padding: 14px;
        border-radius: 12px;
        margin-top: 14px;
        white-space: pre-wrap;
        font-size: 13px;
      }
      @media (max-width: 900px) {
        .page {
          grid-template-columns: 1fr;
        }
        .nav {
          display: flex;
          overflow-x: auto;
          gap: 8px;
        }
        .nav-item {
          min-width: 180px;
        }
      }
    `,
  ],
})
export class AppComponent {
  selectedIndex = 0;

  slides = [
    {
      title: 'Purpose',
      bullets: [
        'Fix “can’t find in store” for event-driven shoppers.',
        'Deliver a calm, curated path to in-stock outfits with fastest fulfillment.',
      ],
    },
    {
      title: 'Business Situation',
      bullets: [
        'Event occasions drive urgent needs; current site is promo-heavy.',
        'Negative reviews cite inability to locate styles/sizes in store.',
        'Pickup is underused despite being fastest.',
      ],
    },
    {
      title: 'What We’ll Show',
      bullets: [
        '3-question intake + optional image upload/URL.',
        'Occasion-aware, in-stock picks with pickup + shipping rail.',
        'Guardrails and alternates/notify-me to avoid dead ends.',
      ],
    },
    {
      title: 'OpenAI Platform',
      bullets: [
        'gpt-4o: vision + reasoning; structured JSON.',
        'gpt-4o-mini: fast/low-cost rewrites and classification.',
        'text-embedding-3-large: high-quality retrieval.',
        'omni-moderation-latest: safety for input/output.',
        'Responses API for multi-modal + tool calling.',
      ],
    },
    {
      title: 'Solution Flow',
      code: `flowchart LR
  U[User] --> FE[Calm Web UI]
  FE --> API[Cloud Run API]
  API --> OAI[OpenAI]
  API --> DB[(AlloyDB + pgvector)]
  API --> FS[Firestore Profiles]
  API --> INV[Inventory]
  API --> SLA[Shipping SLA]
  API --> GCS[Images]`,
    },
    {
      title: 'Request Sequence',
      code: `sequenceDiagram
  participant U as User
  participant FE as Web
  participant API as API
  participant OAI as OpenAI
  participant DB as Vector DB
  participant FS as Profile
  participant INV as Inventory
  participant SLA as SLA
  U->>FE: answers + optional image URL
  FE->>API: intent payload
  API->>OAI: parse intent (4o/4o-mini)
  API->>FS: get profile defaults
  API->>OAI: embed query
  API->>DB: vector search + filters
  API->>OAI: suitability check
  API->>INV: pickup ETA
  API->>SLA: shipping options
  API-->>FE: curated items + fulfillment rail`,
    },
    {
      title: 'Product Experience',
      bullets: [
        'Calm intake with profile prefill.',
        'Results: 3–6 items, hero slots ≤2, freshness tags, contextual promo.',
        'Fulfillment rail: pickup vs same-day/express/standard with cut-offs.',
        'Detail: size/store selector, return flag, reserve pickup with hold timer.',
        'Out-of-stock path: alternates + notify-me.',
      ],
    },
    {
      title: 'Business Value',
      bullets: [
        'Conversion & basket lift from relevant, in-stock matches.',
        'Fewer negative reviews via availability clarity and alternates.',
        'Higher pickup/express attach; faster time-to-outfit.',
        'Better sell-through of event-tagged inventory; lower dead stock.',
      ],
    },
    {
      title: 'Architecture (GCP)',
      bullets: [
        'Frontend: Cloud Storage + Cloud CDN.',
        'API: Cloud Run (FastAPI, Python).',
        'Data: AlloyDB + pgvector; Firestore profiles; Cloud Storage assets.',
        'Jobs: Cloud Run Jobs + Scheduler; Pub/Sub for inventory updates.',
        'Observability: Cloud Logging/Monitoring; Secret Manager; optional Cloud Armor.',
      ],
    },
    {
      title: 'Pilot Plan & Metrics',
      bullets: [
        'Pilot 1–2 stores; measure conversion, pickup/express attach, negative-review delta.',
        'SLOs: API p95 ≤3.5s (text), ≤5s (image); inventory lag within target.',
        'A/B minimal vs promo-heavy for promo-seeker segment.',
      ],
    },
    {
      title: 'Risks & Mitigations',
      bullets: [
        'Inventory freshness → frequent sync + last-updated display.',
        'Latency → 4o-mini where possible; caching; CDN assets.',
        'SLA variability → cut-off-aware rail; pickup-first fallback.',
        'Promo-seeker drop-off → contextual promos post-intent; segment A/B.',
      ],
    },
    {
      title: 'Call to Action',
      bullets: [
        'Approve pilot scope and data feeds (catalog, inventory, SLA).',
        'Provide store list for pickup enablement.',
        'Schedule exec demo using the calm flow.',
      ],
    },
  ];

  select(index: number) {
    this.selectedIndex = index;
  }
}
