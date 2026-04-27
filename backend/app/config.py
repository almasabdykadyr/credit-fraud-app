from pathlib import Path
import os


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "model.pkl"
SAMPLE_TRANSACTIONS_PATH = BASE_DIR / "sample_transactions.csv"

FEATURE_COLUMNS = [
    "Time",
    "V1",
    "V2",
    "V3",
    "V4",
    "V5",
    "V6",
    "V7",
    "V8",
    "V9",
    "V10",
    "V11",
    "V12",
    "V13",
    "V14",
    "V15",
    "V16",
    "V17",
    "V18",
    "V19",
    "V20",
    "V21",
    "V22",
    "V23",
    "V24",
    "V25",
    "V26",
    "V27",
    "V28",
    "Amount",
]

SAMPLE_COLUMNS = [*FEATURE_COLUMNS, "Class"]

CORS_ORIGINS_ENV = os.getenv("CORS_ORIGINS", "")
DEFAULT_CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
]

CORS_ORIGINS = (
    [origin.strip() for origin in CORS_ORIGINS_ENV.split(",") if origin.strip()]
    or DEFAULT_CORS_ORIGINS
)
CORS_ALLOW_CREDENTIALS = "*" not in CORS_ORIGINS
