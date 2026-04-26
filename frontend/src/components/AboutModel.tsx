export function AboutModel() {
  return (
    <section className="panel" aria-labelledby="about-model">
      <div className="section-heading">
        <div>
          <p className="section-kicker">About the model</p>
          <h2 id="about-model">Dataset and interpretability</h2>
        </div>
      </div>
      <p className="about-text">
        The model was trained on the Kaggle Credit Card Fraud Detection dataset.
        The dataset is highly imbalanced, with fraudulent transactions
        representing a very small fraction of all transactions. The model uses
        Time, Amount, and anonymised PCA-transformed features V1–V28. The
        backend returns both the prediction and SHAP-based feature contributions
        to make the decision more interpretable.
      </p>
    </section>
  );
}
