# Explainable Credit Card Fraud Detection API

FastAPI backend for serving predictions from an existing trained scikit-learn Pipeline saved as `model.pkl`. The API accepts Kaggle Credit Card Fraud Detection transaction features, returns the predicted class, fraud probability, risk level, and SHAP feature explanations when available.

The backend does not train a model. It only loads and uses the existing `model.pkl`.

## Required Files

Place these files in the backend directory:

- `model.pkl`: trained scikit-learn Pipeline
- `sample_transactions.csv`: demo rows with columns:

```text
Time,V1,V2,V3,V4,V5,V6,V7,V8,V9,V10,V11,V12,V13,V14,V15,V16,V17,V18,V19,V20,V21,V22,V23,V24,V25,V26,V27,V28,Amount,Class
```

## Install

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

On macOS or Linux, activate with:

```bash
source .venv/bin/activate
```

## Run

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.

Interactive docs:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Endpoints

### GET /health

Returns API health.

```json
{
  "status": "ok"
}
```

### GET /examples

Reads examples from `sample_transactions.csv`.

- Returns all valid rows from the CSV.
- Does not include `Class` inside `features`.
- Labels class `0` as `Legitimate transaction example`.
- Labels class `1` as `Fraud transaction example`.

### POST /predict

Runs model prediction and attempts to generate SHAP explanations.

Example request:

```json
{
  "Time": 0.0,
  "V1": -1.359807,
  "V2": -0.072781,
  "V3": 2.536347,
  "V4": 1.378155,
  "V5": -0.338321,
  "V6": 0.462388,
  "V7": 0.239599,
  "V8": 0.098698,
  "V9": 0.363787,
  "V10": 0.090794,
  "V11": -0.5516,
  "V12": -0.617801,
  "V13": -0.99139,
  "V14": -0.311169,
  "V15": 1.468177,
  "V16": -0.470401,
  "V17": 0.207971,
  "V18": 0.025791,
  "V19": 0.403993,
  "V20": 0.251412,
  "V21": -0.018307,
  "V22": 0.277838,
  "V23": -0.110474,
  "V24": 0.066928,
  "V25": 0.128539,
  "V26": -0.189115,
  "V27": 0.133558,
  "V28": -0.021053,
  "Amount": 149.62
}
```

Example response:

```json
{
  "prediction": 0,
  "label": "Legitimate transaction",
  "fraudProbability": 0.034,
  "riskLevel": "Low Risk",
  "explanationAvailable": true,
  "topFeatures": [
    {
      "feature": "V14",
      "value": -0.311169,
      "shapValue": -0.082,
      "direction": "decreases fraud risk"
    }
  ]
}
```

## SHAP Notes

The API expects `model.pkl` to be a scikit-learn Pipeline. If the pipeline has `preprocessor` and `model` steps, the backend transforms the input with `preprocessor.transform(...)` and explains the final estimator with `shap.TreeExplainer`.

SHAP output is normalized for binary classification by selecting class `1` when SHAP returns class-specific values. If SHAP fails because the final estimator is unsupported or feature transformation metadata is unavailable, prediction still succeeds and the API returns:

```json
{
  "explanationAvailable": false,
  "topFeatures": []
}
```

## CORS

CORS is enabled for:

- `http://localhost:5173`
- `http://localhost:3000`
