from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.responses import JSONResponse
import pandas as pd
import joblib
import csv
import os
from datetime import datetime

app = FastAPI()

# ✅ CORS CONFIG (IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # use "*" for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ FIX MODEL PATH (VERY IMPORTANT)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

scaler = joblib.load(os.path.join(BASE_DIR, "models/scaler.pkl"))
selector = joblib.load(os.path.join(BASE_DIR, "models/selector.pkl"))
model = joblib.load(os.path.join(BASE_DIR, "models/adhd_model.pkl"))

# ✅ FILES
CSV_FILE = os.path.join(BASE_DIR, "game_output.csv")
PREDICTIONS_LOG_FILE = os.path.join(BASE_DIR, "predictions_log.csv")

# ✅ COLUMN ORDER (MUST MATCH TRAINING)
CSV_COLUMNS = [
    "working memory performance combined task",
    "response inhibition performance combined task",
    "omission errors combined task",
    "reaction time combined task",
    "SD of reaction time combined task",
]

# ✅ REQUEST MODEL
class GameResult(BaseModel):
    working_memory_performance_combined_task: float
    response_inhibition_performance_combined_task: float
    omission_errors_combined_task: float
    reaction_time_combined_task: float
    sd_of_reaction_time_combined_task: float

# ✅ HELPER FUNCTION
def convert_to_csv_row(data: GameResult):
    d = data.dict()
    return {
        "working memory performance combined task": d["working_memory_performance_combined_task"],
        "response inhibition performance combined task": d["response_inhibition_performance_combined_task"],
        "omission errors combined task": d["omission_errors_combined_task"],
        "reaction time combined task": d["reaction_time_combined_task"],
        "SD of reaction time combined task": d["sd_of_reaction_time_combined_task"],
    }

# ✅ HEALTH CHECK
@app.get("/")
def home():
    return {"message": "Backend is running 🚀"}

# ✅ SAVE RESULTS
@app.post("/submit_results")
def submit_results(data: GameResult):
    try:
        row = convert_to_csv_row(data)

        file_exists = os.path.isfile(CSV_FILE)
        with open(CSV_FILE, "a", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=CSV_COLUMNS)
            if not file_exists:
                writer.writeheader()
            writer.writerow(row)

        return {"message": "Results saved"}

    except Exception as e:
        print("🔥 ERROR IN submit_results:", str(e))
        return JSONResponse(content={"error": str(e)}, status_code=500)

# ✅ PREDICT
@app.post("/predict")
def predict(data: GameResult):
    try:
        print("📥 Incoming data:", data)

        # Convert to DataFrame
        row = convert_to_csv_row(data)
        df = pd.DataFrame([row])
        print("📊 DataFrame:", df)

        # Scale
        X_scaled = scaler.transform(df)

        # Feature selection
        X_selected = selector.transform(X_scaled)

        # Predict
        probs = model.predict_proba(X_selected)[0]
        pred = model.predict(X_selected)[0]

        label = "ADHD" if pred == 1 else "Control"

        # ✅ Log predictions
        log_dict = row.copy()
        log_dict.update({
            "predicted_label": label,
            "prob_control": float(probs[0]),
            "prob_adhd": float(probs[1]),
            "timestamp": datetime.now().isoformat()
        })

        log_exists = os.path.isfile(PREDICTIONS_LOG_FILE)
        df_log = pd.DataFrame([log_dict])

        with open(PREDICTIONS_LOG_FILE, "a", newline="") as f:
            df_log.to_csv(f, header=not log_exists, index=False)

        # ✅ Response
        return {
            "prediction": int(pred),
            "label": label,
            "prob_control": float(probs[0]),
            "prob_adhd": float(probs[1]),
        }

    except Exception as e:
        print("🔥 ERROR IN /predict:", str(e))
        return JSONResponse(
            content={"error": str(e)},
            status_code=500
        )