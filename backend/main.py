from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch
import os

app = FastAPI(title="Truth Classifier", version="1.0.0")

# Allow requests from the React frontend (dev + prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://your-frontend.vercel.app"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model config ─────────────────────────────────────────────────────────────
MODEL_PATH = os.getenv("MODEL_PATH", "abuhussain2001/liar2-binary-classifier")  # local or HF Hub id

LABEL_NAMES = [
    "false",        # 1
    "true",         # 5
]

LABEL_META = {
    "false":       {"emoji": "🟠", "color": "#f97316", "truthScore": 0},
    "true":        {"emoji": "🟢", "color": "#22c55e", "truthScore": 1},
}

# ── Load model once at startup ────────────────────────────────────────────────
print(f"Loading model from: {MODEL_PATH}")
classifier = pipeline(
    "text-classification",
    model=MODEL_PATH,
    tokenizer=MODEL_PATH,
    return_all_scores=True,
    device=0 if torch.cuda.is_available() else -1,
)
print("Model loaded ✅")


# ── Request / Response schemas ────────────────────────────────────────────────
class PredictRequest(BaseModel):
    statement: str
    justification: str = ""  # optional


class LabelScore(BaseModel):
    label: str
    score: float
    emoji: str
    color: str
    truthScore: int


class PredictResponse(BaseModel):
    prediction: str          # top label
    confidence: float        # top score
    scores: list[LabelScore] # all 6 scores
    emoji: str
    color: str


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "ok", "model": MODEL_PATH}


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if not req.statement.strip():
        raise HTTPException(status_code=400, detail="Statement cannot be empty.")

    # Combine statement + justification (same format used during training)
    text = req.statement.strip()
    if req.justification.strip():
        text += " </s> " + req.justification.strip()

    raw_scores = classifier(text, truncation=True, max_length=256)[0]

    # Map id2label from model config → match LABEL_NAMES order
    scores = []
    for item in raw_scores:
        # HuggingFace returns labels as "LABEL_0", "LABEL_1", etc. unless remapped
        idx = int(item["label"].split("_")[-1])
        label = LABEL_NAMES[idx]
        meta = LABEL_META[label]
        scores.append(LabelScore(
            label=label,
            score=round(item["score"], 4),
            emoji=meta["emoji"],
            color=meta["color"],
            truthScore=meta["truthScore"],
        ))

    # Sort by original label order (0→5)
    scores.sort(key=lambda x: x.truthScore)

    top = max(scores, key=lambda x: x.score)

    return PredictResponse(
        prediction=top.label,
        confidence=top.score,
        scores=scores,
        emoji=top.emoji,
        color=top.color,
    )