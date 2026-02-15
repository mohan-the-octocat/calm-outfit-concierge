# Calm Outfit Concierge API (Cloud Run)

Implements the OpenAI outfit assistant flow (analyze image -> structured intent -> embed catalog -> retrieve matches) using FastAPI. Ready for Cloud Run deployment.

## Endpoints
- `GET /health` — liveness check.
- `POST /analyze` — body `{ "image_url": "https://..." }`; returns suggested complementary items, category, gender using `gpt-4o` vision.
- `POST /embed` — body `{ "csv_path": "./data.csv", "text_column": "productDisplayName" }`; loads CSV and builds embeddings with `text-embedding-3-large`.
- `POST /query` — body `{ "text": "mint green lehenga", "gender": "Women", "category": "Apparel", "top_k": 5 }`; returns top matches with scores.

## Environment
- `OPENAI_API_KEY` (required)
- `CATALOG_CSV` (optional) — path to preload catalog on startup.

## Run locally
```bash
cd backend
pip install -r requirements.txt
OPENAI_API_KEY=sk-... uvicorn main:app --reload --port 8080
```

## Build & Deploy to Cloud Run
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/calm-concierge-api
gcloud run deploy calm-concierge-api \
  --image gcr.io/PROJECT_ID/calm-concierge-api \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars OPENAI_API_KEY=YOUR_KEY
```

## Notes
- Uses in-memory embeddings; for prod, back with AlloyDB/pgvector or another vector store.
- CSV must include at least `productDisplayName`; `id` is auto-assigned if missing.
- Filters on `/query` use `gender` and `masterCategory` columns when present.
