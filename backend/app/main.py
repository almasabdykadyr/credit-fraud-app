from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ALLOW_CREDENTIALS, CORS_ORIGINS
from app.model_service import ModelLoadError, ModelService, PredictionError
from app.sample_service import get_examples
from app.schemas import (
    ExampleTransaction,
    HealthResponse,
    PredictionResponse,
    TransactionInput,
)


try:
    model_service = ModelService()
except ModelLoadError:
    raise
except Exception as exc:
    raise ModelLoadError(f"Failed to load model.pkl: {exc}") from exc


app = FastAPI(
    title="Explainable Credit Card Fraud Detection API",
    description="REST API for credit card fraud prediction with SHAP explanations.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=CORS_ALLOW_CREDENTIALS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.get("/examples", response_model=list[ExampleTransaction])
def examples() -> list[dict]:
    return get_examples()


@app.post("/predict", response_model=PredictionResponse)
def predict(transaction: TransactionInput) -> dict:
    try:
        return model_service.predict(transaction)
    except PredictionError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
