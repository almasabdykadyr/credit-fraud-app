from __future__ import annotations

import sys
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.base import BaseEstimator, TransformerMixin

from app.config import FEATURE_COLUMNS, MODEL_PATH
from app.schemas import TransactionInput


class ModelLoadError(RuntimeError):
    pass


class PredictionError(RuntimeError):
    pass


class CreditCardFeatureEngineer(BaseEstimator, TransformerMixin):
    """Compatibility transformer required by the persisted training pipeline."""

    def fit(self, X: Any, y: Any = None) -> "CreditCardFeatureEngineer":
        return self

    def transform(self, X: Any) -> pd.DataFrame:
        data = pd.DataFrame(X, columns=FEATURE_COLUMNS) if not isinstance(X, pd.DataFrame) else X.copy()
        engineered = data.copy()

        engineered["Amount_log"] = np.log1p(engineered["Amount"].clip(lower=0))
        hour = (engineered["Time"] // 3600) % 24
        engineered["Hour_sin"] = np.sin(2 * np.pi * hour / 24)
        engineered["Hour_cos"] = np.cos(2 * np.pi * hour / 24)
        engineered["V14_x_V17"] = engineered["V14"] * engineered["V17"]
        engineered["V17_x_V12"] = engineered["V17"] * engineered["V12"]
        engineered["V12_x_V10"] = engineered["V12"] * engineered["V10"]

        return engineered

    def get_feature_names_out(self, input_features: Any = None) -> np.ndarray:
        return np.asarray(
            [
                *FEATURE_COLUMNS,
                "Amount_log",
                "Hour_sin",
                "Hour_cos",
                "V14_x_V17",
                "V17_x_V12",
                "V12_x_V10",
            ],
            dtype=object,
        )


setattr(sys.modules["__main__"], "CreditCardFeatureEngineer", CreditCardFeatureEngineer)


class ModelService:
    def __init__(self) -> None:
        if not MODEL_PATH.exists():
            raise ModelLoadError(
                f"Required model file not found at {MODEL_PATH}. "
                "Place the trained scikit-learn Pipeline at backend/model.pkl."
            )
        self.pipeline = joblib.load(MODEL_PATH)
        self._disable_estimator_parallelism(self.pipeline)

    def predict(self, payload: TransactionInput) -> dict[str, Any]:
        input_df = self._to_dataframe(payload)

        try:
            prediction = int(self.pipeline.predict(input_df)[0])
            fraud_probability = float(self.pipeline.predict_proba(input_df)[0, 1])
        except Exception as exc:
            raise PredictionError(f"Model prediction failed: {exc}") from exc

        explanation_available, top_features = self._explain(input_df)

        return {
            "prediction": prediction,
            "label": "Potential fraud" if prediction == 1 else "Legitimate transaction",
            "fraudProbability": fraud_probability,
            "riskLevel": self._risk_level(fraud_probability),
            "explanationAvailable": explanation_available,
            "topFeatures": top_features,
        }

    @staticmethod
    def _to_dataframe(payload: TransactionInput) -> pd.DataFrame:
        values = payload.model_dump()
        return pd.DataFrame([{column: values[column] for column in FEATURE_COLUMNS}], columns=FEATURE_COLUMNS)

    @staticmethod
    def _disable_estimator_parallelism(estimator: Any) -> None:
        if hasattr(estimator, "n_jobs"):
            try:
                estimator.n_jobs = 1
            except Exception:
                pass

        for _, step in getattr(estimator, "steps", []):
            ModelService._disable_estimator_parallelism(step)

        for _, transformer, _ in getattr(estimator, "transformers_", []):
            if transformer not in ("drop", "passthrough"):
                ModelService._disable_estimator_parallelism(transformer)

    @staticmethod
    def _risk_level(fraud_probability: float) -> str:
        if fraud_probability < 0.30:
            return "Low Risk"
        if fraud_probability < 0.70:
            return "Medium Risk"
        return "High Risk"

    def _explain(self, input_df: pd.DataFrame) -> tuple[bool, list[dict[str, Any]]]:
        try:
            estimator, transformed_input, feature_names = self._prepare_shap_input(input_df)
            explainer = shap.TreeExplainer(estimator)
            shap_values = explainer.shap_values(transformed_input)
            shap_row = self._select_positive_class_shap_values(shap_values)
            transformed_row = self._as_dense_array(transformed_input)[0]

            if shap_row.shape[0] != transformed_row.shape[0]:
                return False, []

            top_indices = np.argsort(np.abs(shap_row))[::-1][:10]
            features = []

            for index in top_indices:
                feature = feature_names[index] if index < len(feature_names) else f"f{index}"
                shap_value = float(shap_row[index])
                features.append(
                    {
                        "feature": feature,
                        "value": self._display_value(feature, input_df, transformed_row, index),
                        "shapValue": shap_value,
                        "direction": "increases fraud risk"
                        if shap_value > 0
                        else "decreases fraud risk",
                    }
                )

            return True, features
        except Exception:
            return False, []

    def _prepare_shap_input(self, input_df: pd.DataFrame) -> tuple[Any, Any, list[str]]:
        named_steps = getattr(self.pipeline, "named_steps", {})
        preprocessor = named_steps.get("preprocessor") if named_steps else None
        estimator = named_steps.get("model") if named_steps else None

        if preprocessor is not None and estimator is not None:
            transformed_input = preprocessor.transform(input_df)
            feature_names = self._feature_names(preprocessor, transformed_input)
            return estimator, transformed_input, feature_names

        return self.pipeline, input_df, FEATURE_COLUMNS

    @staticmethod
    def _feature_names(preprocessor: Any, transformed_input: Any) -> list[str]:
        try:
            names = list(preprocessor.get_feature_names_out())
            return [name.split("__", 1)[-1] for name in names]
        except Exception:
            feature_count = ModelService._as_dense_array(transformed_input).shape[1]
            return [f"f{index}" for index in range(feature_count)]

    @staticmethod
    def _select_positive_class_shap_values(shap_values: Any) -> np.ndarray:
        if isinstance(shap_values, list):
            selected = shap_values[1] if len(shap_values) > 1 else shap_values[0]
        else:
            selected = np.asarray(shap_values)
            if selected.ndim == 3:
                if selected.shape[2] > 1:
                    selected = selected[:, :, 1]
                elif selected.shape[0] > 1:
                    selected = selected[1]
                else:
                    selected = selected[:, :, 0]

        selected = np.asarray(selected)
        if selected.ndim == 2:
            return selected[0]
        if selected.ndim == 1:
            return selected
        raise ValueError(f"Unsupported SHAP value shape: {selected.shape}")

    @staticmethod
    def _as_dense_array(data: Any) -> np.ndarray:
        if hasattr(data, "toarray"):
            return np.asarray(data.toarray())
        if isinstance(data, pd.DataFrame):
            return data.to_numpy()
        return np.asarray(data)

    @staticmethod
    def _display_value(
        feature: str,
        input_df: pd.DataFrame,
        transformed_row: np.ndarray,
        index: int,
    ) -> float:
        if feature in input_df.columns:
            return float(input_df.iloc[0][feature])
        return float(transformed_row[index])
