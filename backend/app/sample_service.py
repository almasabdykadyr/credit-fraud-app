from __future__ import annotations

import pandas as pd
from fastapi import HTTPException

from app.config import FEATURE_COLUMNS, SAMPLE_COLUMNS, SAMPLE_TRANSACTIONS_PATH


def get_examples() -> list[dict]:
    if not SAMPLE_TRANSACTIONS_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=(
                f"Required sample file not found at {SAMPLE_TRANSACTIONS_PATH}. "
                "Place sample_transactions.csv in the backend directory."
            ),
        )

    try:
        samples = pd.read_csv(SAMPLE_TRANSACTIONS_PATH)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to read sample transactions: {exc}") from exc

    missing_columns = [column for column in SAMPLE_COLUMNS if column not in samples.columns]
    if missing_columns:
        raise HTTPException(
            status_code=500,
            detail=f"sample_transactions.csv is missing required columns: {', '.join(missing_columns)}",
        )

    examples = []
    for row_index, row in samples[SAMPLE_COLUMNS].iterrows():
        actual_class = int(row["Class"])
        if actual_class not in (0, 1):
            continue

        examples.append(
            {
                "id": int(row_index),
                "label": "Fraud transaction example"
                if actual_class == 1
                else "Legitimate transaction example",
                "actualClass": actual_class,
                "features": {
                    feature: float(row[feature])
                    for feature in FEATURE_COLUMNS
                },
            }
        )

    return examples
