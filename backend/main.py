import os
import io
import json
from pathlib import Path
from typing import List, Optional

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, Field
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY is required")

client = OpenAI(api_key=OPENAI_API_KEY)

# ---- Data and embeddings store ----

class CatalogItem(BaseModel):
    id: str
    title: str
    gender: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[HttpUrl] = None
    extra: dict = Field(default_factory=dict)

class CatalogStore:
    def __init__(self):
        self.df: Optional[pd.DataFrame] = None
        self.embeddings: Optional[np.ndarray] = None

    def load_csv(self, path: str):
        df = pd.read_csv(path)
        if "id" not in df.columns:
            df["id"] = df.index.astype(str)
        self.df = df
        self.embeddings = None

    def embed(self, model: str = "text-embedding-3-large", text_column: str = "productDisplayName"):
        if self.df is None:
            raise RuntimeError("Catalog not loaded")
        texts = self.df[text_column].fillna("").astype(str).tolist()
        vectors = []
        for chunk_start in range(0, len(texts), 1000):
            chunk = texts[chunk_start: chunk_start + 1000]
            resp = client.embeddings.create(model=model, input=chunk)
            vectors.extend([item.embedding for item in resp.data])
        self.embeddings = np.array(vectors, dtype=np.float32)

    def search(self, query_vec: np.ndarray, top_k: int = 5, filters: dict = None):
        if self.embeddings is None:
            raise RuntimeError("Embeddings not built")
        # Cosine similarity
        norms = np.linalg.norm(self.embeddings, axis=1, keepdims=True)
        normed = self.embeddings / np.clip(norms, 1e-8, None)
        q = query_vec / np.clip(np.linalg.norm(query_vec), 1e-8, None)
        scores = normed @ q
        idxs = np.argsort(-scores)[: top_k * 3]
        df = self.df.iloc[idxs].copy()
        if filters:
            for key, val in filters.items():
                if val and key in df.columns:
                    df = df[df[key].str.lower() == str(val).lower()]
        df = df.head(top_k)
        payload = df.to_dict(orient="records")
        results = []
        for record in payload:
            results.append({"score": float(scores[self.df.index.get_loc(record["id"])]), "item": record})
        return results

catalog_store = CatalogStore()

BASE_DIR = Path(__file__).parent
SAMPLE_CSV = BASE_DIR / "data" / "sample_styles.csv"

# Optionally load sample catalog if provided
sample_path = os.environ.get("CATALOG_CSV") or (str(SAMPLE_CSV) if SAMPLE_CSV.exists() else None)
if sample_path and os.path.exists(sample_path):
    catalog_store.load_csv(sample_path)
    auto_embed = os.environ.get("AUTO_EMBED_SAMPLE", "true").lower() == "true"
    if auto_embed:
        try:
            catalog_store.embed(text_column="productDisplayName")
        except Exception as e:
            # Log and continue; embedding can be invoked via /embed
            print(f"[startup] embedding sample catalog failed: {e}")

# ---- Schemas ----

class AnalyzeRequest(BaseModel):
    image_url: HttpUrl

class Suggestion(BaseModel):
    items: List[str]
    category: Optional[str] = None
    gender: Optional[str] = None

class AnalyzeResponse(BaseModel):
    suggestion: Suggestion

class EmbedRequest(BaseModel):
    csv_path: str
    text_column: str = "productDisplayName"

class QueryRequest(BaseModel):
    text: str
    gender: Optional[str] = None
    category: Optional[str] = None
    top_k: int = 5

class QueryResponseItem(BaseModel):
    score: float
    item: dict

class QueryResponse(BaseModel):
    results: List[QueryResponseItem]

# ---- FastAPI app ----

app = FastAPI(title="Calm Outfit Concierge API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"]
)

# ---- Routes ----

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest):
    prompt = (
        "You are a fashion vision assistant. Given an outfit image, return a JSON with keys: "
        "items (list of complementary items), category, gender. Be concise."
    )
    try:
        resp = client.responses.create(
            model="gpt-4o",
            input=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": [{"type": "input_image", "image_url": req.image_url}, {"type": "text", "text": "Describe complementary pieces."}]},
            ],
            response_format={"type": "json_object"},
        )
    except Exception as e:
        raise HTTPException(502, detail=str(e))

    try:
        data = json.loads(resp.output[0].content[0].text)
        suggestion = Suggestion(**data)
    except Exception as e:
        raise HTTPException(500, detail=f"Failed to parse model output: {e}")

    return AnalyzeResponse(suggestion=suggestion)

@app.post("/embed")
def embed(req: EmbedRequest):
    try:
        catalog_store.load_csv(req.csv_path)
        catalog_store.embed(text_column=req.text_column)
    except Exception as e:
        raise HTTPException(500, detail=str(e))
    return {"status": "ok", "rows": len(catalog_store.df)}

@app.post("/query", response_model=QueryResponse)
def query(req: QueryRequest):
    if catalog_store.df is None:
        raise HTTPException(400, detail="Catalog not loaded")
    try:
        emb = client.embeddings.create(model="text-embedding-3-large", input=req.text)
        vec = np.array(emb.data[0].embedding, dtype=np.float32)
        filters = {"gender": req.gender, "masterCategory": req.category}
        results = catalog_store.search(vec, top_k=req.top_k, filters=filters)
    except Exception as e:
        raise HTTPException(500, detail=str(e))
    return QueryResponse(results=[QueryResponseItem(**r) for r in results])
