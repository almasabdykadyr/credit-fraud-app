import type { PredictionResponse } from "../types";

interface PredictionResultProps {
  prediction: PredictionResponse | null;
  error: string | null;
}

function getRiskClass(riskLevel: string) {
  const normalizedRisk = riskLevel.toLowerCase();

  if (normalizedRisk.includes("high")) {
    return "risk-high";
  }

  if (normalizedRisk.includes("medium")) {
    return "risk-medium";
  }

  return "risk-low";
}

export function PredictionResult({ prediction, error }: PredictionResultProps) {
  return (
    <section className="panel" aria-labelledby="model-output">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Model output</p>
          <h2 id="model-output">Prediction result</h2>
        </div>
      </div>

      {error ? <p className="alert-error">{error}</p> : null}

      {prediction ? (
        <div className={`result-card ${getRiskClass(prediction.riskLevel)}`}>
          <div>
            <p className="result-label">{prediction.label}</p>
            <p className="result-probability">
              {(prediction.fraudProbability * 100).toFixed(2)}%
            </p>
            <p className="muted">Fraud probability</p>
          </div>
          <dl className="metric-grid">
            <div>
              <dt>Risk level</dt>
              <dd>{prediction.riskLevel}</dd>
            </div>
            <div>
              <dt>Raw prediction</dt>
              <dd>{prediction.prediction}</dd>
            </div>
            <div>
              <dt>Raw fraudProbability</dt>
              <dd>{prediction.fraudProbability}</dd>
            </div>
            <div>
              <dt>explanationAvailable</dt>
              <dd>{prediction.explanationAvailable ? "true" : "false"}</dd>
            </div>
            <div>
              <dt>topFeatures</dt>
              <dd>{prediction.topFeatures.length}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="empty-state">
          Submit a transaction to display the model prediction.
        </p>
      )}
    </section>
  );
}
