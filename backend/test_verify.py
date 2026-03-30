from transformers import AutoModelForSequenceClassification, AutoTokenizer
import torch, os

path = "./liar2-6class-model"

# Check 1 — does model file exist and is it large enough?
for f in os.listdir(path):
    size = os.path.getsize(f"{path}/{f}") / 1e6
    print(f"{f}: {size:.1f} MB")

# Check 2 — what does config say about labels?
import json
config = json.load(open(f"{path}/config.json"))
print("num_labels:", config.get("num_labels"))
print("id2label:", config.get("id2label"))

# Check 3 — raw logits on an obvious false statement
tokenizer = AutoTokenizer.from_pretrained(path)
model = AutoModelForSequenceClassification.from_pretrained(path)
inputs = tokenizer("The moon is made of cheese.", return_tensors="pt")
with torch.no_grad():
    logits = model(**inputs).logits
print("Logits:", logits)
print("Predicted class:", logits.argmax().item())