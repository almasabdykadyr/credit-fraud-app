export function Header() {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">MSc Machine Learning Project</p>
        <h1>Explainable Credit Card Fraud Detection System</h1>
        <p className="subtitle">
          Predict whether a transaction is legitimate or potentially fraudulent
          and explain the decision using SHAP.
        </p>
      </div>
    </header>
  );
}
