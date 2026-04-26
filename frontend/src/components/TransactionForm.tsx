import { PCA_FEATURE_NAMES } from "../constants";
import type { ReactNode } from "react";
import type { FeatureName, TransactionFeatures } from "../types";

interface TransactionFormProps {
  transaction: TransactionFeatures;
  mode: "demo" | "manual";
  isPredicting: boolean;
  onModeChange: (mode: "demo" | "manual") => void;
  onFeatureChange: (featureName: FeatureName, value: number) => void;
  onPredict: () => void;
  children?: ReactNode;
}

export function TransactionForm({
  transaction,
  mode,
  isPredicting,
  onModeChange,
  onFeatureChange,
  onPredict,
  children,
}: TransactionFormProps) {
  function renderNumberInput(featureName: FeatureName, label = featureName) {
    return (
      <label className="field" key={featureName}>
        <span>{label}</span>
        <input
          type="number"
          step="any"
          value={transaction[featureName]}
          onChange={(event) =>
            onFeatureChange(featureName, Number(event.target.value))
          }
        />
      </label>
    );
  }

  return (
    <section className="panel" aria-labelledby="transaction-input">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Transaction input</p>
          <h2 id="transaction-input">Configure transaction features</h2>
        </div>
        <div className="mode-switch" role="tablist" aria-label="Input mode">
          <button
            type="button"
            className={mode === "demo" ? "active" : ""}
            aria-selected={mode === "demo"}
            role="tab"
            onClick={() => onModeChange("demo")}
          >
            Demo examples
          </button>
          <button
            type="button"
            className={mode === "manual" ? "active" : ""}
            aria-selected={mode === "manual"}
            role="tab"
            onClick={() => onModeChange("manual")}
          >
            Manual input
          </button>
        </div>
      </div>

      {mode === "demo" ? children : null}

      <div className="primary-fields">
        {renderNumberInput("Time")}
        {renderNumberInput("Amount")}
      </div>

      <div className="feature-grid">
        {PCA_FEATURE_NAMES.map((featureName) => renderNumberInput(featureName))}
      </div>

      <div className="actions">
        <button
          type="button"
          className="primary-button"
          disabled={isPredicting}
          onClick={onPredict}
        >
          {isPredicting ? "Predicting..." : "Predict Transaction"}
        </button>
      </div>
    </section>
  );
}
