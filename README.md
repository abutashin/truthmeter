# 🕵️ TruthMeter — AI Fake News Classifier

A full-stack fact-checking web application powered by a RoBERTa model fine-tuned on the [LIAR2 dataset](https://huggingface.co/datasets/chengxuphd/liar2). Paste any political statement and get an instant **FAKE / REAL** verdict with confidence scores.

---

## 🧠 How It Works

1. A political statement (and optional justification) is sent to the FastAPI backend
2. The backend runs it through a fine-tuned RoBERTa model
3. The model returns a **FAKE** or **REAL** verdict with confidence scores
4. The React frontend displays the result with a live confidence breakdown

The model was trained on the LIAR2 dataset — ~23,000 labeled political statements from PolitiFact — with binary labels (0–2 → Fake, 3–5 → Real).

---

## 🗂️ Project Structure

```
truthmeter/
├── README.md
├── .gitignore
├── training/
│   └── liar2_training.ipynb     # Google Colab training notebook
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx              # Main React component
    │   └── main.jsx             # Entry point
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── .env.example
```

---

## 🚀 Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+
- A trained model on [HuggingFace Hub](https://huggingface.co) (see Training section)

### 1. Clone the repo
```bash
git clone https://github.com/your-username/truthmeter.git
cd truthmeter
```

### 2. Backend
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env → set MODEL_PATH to your HuggingFace Hub model ID

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`
API docs available at: `http://localhost:8000/docs`

### 3. Frontend
```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env → VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🤖 Training

The model was trained on Google Colab using the notebook in `training/liar2_training.ipynb`.

**Training details:**
- Base model: `roberta-base`
- Dataset: `chengxuphd/liar2` (~23k samples)
- Input: `statement + </s> + justification`
- Labels: Binary (Fake / Real)
- Epochs: 3
- Learning rate: 2e-5
- Loss: Weighted CrossEntropyLoss (handles class imbalance)

After training, push the model to HuggingFace Hub:
```python
trainer.push_to_hub("your-username/liar2-binary-classifier")
tokenizer.push_to_hub("your-username/liar2-binary-classifier")
```

---

## ☁️ Deployment

### Backend → Render

1. Go to [render.com](https://render.com) → **New Web Service**
2. Connect your GitHub repo
3. Configure:
   | Setting | Value |
   |---|---|
   | Root directory | `backend` |
   | Build command | `pip install -r requirements.txt` |
   | Start command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
4. Add environment variable: `MODEL_PATH = your-username/liar2-binary-classifier`
5. Deploy

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project** → Import from GitHub
2. Set **Root directory** to `frontend`
3. Add environment variable: `VITE_API_URL = https://your-app.onrender.com`
4. Deploy

> ⚠️ Don't forget to update the CORS origins in `backend/main.py` with your actual Vercel URL before deploying.

---

## 📡 API Reference

### `GET /`
Health check.

**Response:**
```json
{ "status": "ok", "model": "your-username/liar2-binary-classifier" }
```

---

### `POST /predict`
Classify a statement as fake or real.

**Request body:**
```json
{
  "statement": "The unemployment rate is at a 50-year low.",
  "justification": "Optional supporting context or evidence."
}
```

**Response:**
```json
{
  "prediction": "real",
  "confidence": 0.9231,
  "emoji": "✓",
  "color": "#22c55e",
  "scores": [
    { "label": "fake", "score": 0.0769, "truthScore": 0, "emoji": "✕", "color": "#ef4444" },
    { "label": "real", "score": 0.9231, "truthScore": 1, "emoji": "✓", "color": "#22c55e" }
  ]
}
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Model | RoBERTa-base (HuggingFace Transformers) |
| Training | PyTorch + HuggingFace Trainer API |
| Dataset | LIAR2 (chengxuphd/liar2) |
| Backend | FastAPI + Uvicorn |
| Frontend | React 18 + Vite |
| Backend hosting | Render |
| Frontend hosting | Vercel |
| Model hosting | HuggingFace Hub |

---

## ⚠️ Limitations

- The model is trained on PolitiFact data (US political statements). Performance may be lower on non-political or non-US content.
- Statements about COVID-19 may be misclassified due to dataset bias from the 2020–2021 collection period.
- Adding a justification significantly improves accuracy — the model uses both inputs together.
- This is a research/portfolio project and should not be used as a sole source of fact-checking.

---

## 📄 License

MIT License — feel free to use, modify, and distribute.
