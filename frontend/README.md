# Explainable Credit Card Fraud Detection Frontend

React + Vite + TypeScript frontend for an Explainable Credit Card Fraud Detection application. The app sends transaction features to a backend model API and displays the prediction, fraud probability, risk level, and SHAP-based feature contributions.

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

The frontend expects the backend to be available at:

```text
http://localhost:8000
```

Optional `.env` override:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Usage

Use **Demo examples** to load sample transactions from `GET /examples`. The selected example fills the transaction form, shows the actual class, and still allows values to be edited before prediction.

Use **Manual input** to enter `Time`, `Amount`, and `V1` through `V28` directly. All manual values default to `0`.

Click **Predict Transaction** to send the current transaction to `POST /predict`. The frontend does not include ML logic; it only sends input to the backend and displays the backend response.

The prediction request includes exactly `Time`, `V1` through `V28`, and `Amount`. It does not send `Class` to `POST /predict`.

The prediction result displays `label`, `prediction`, `fraudProbability`, `riskLevel`, `explanationAvailable`, and the number of `topFeatures`. Detailed `topFeatures` values are shown in the SHAP explanation table and chart when explanations are available.

## Build

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```
