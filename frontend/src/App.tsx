import { useEffect, useState } from "react";
import { checkHealth, getExamples, predictTransaction } from "./api";
import { DEFAULT_TRANSACTION } from "./constants";
import { AboutModel } from "./components/AboutModel";
import { BackendStatus } from "./components/BackendStatus";
import { ExampleSelector } from "./components/ExampleSelector";
import { Header } from "./components/Header";
import { PredictionResult } from "./components/PredictionResult";
import { ShapExplanation } from "./components/ShapExplanation";
import { TransactionForm } from "./components/TransactionForm";
import type {
  DemoExample,
  FeatureName,
  PredictionResponse,
  TransactionFeatures,
} from "./types";

type InputMode = "demo" | "manual";

function App() {
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(
    null,
  );
  const [examples, setExamples] = useState<DemoExample[]>([]);
  const [examplesError, setExamplesError] = useState<string | null>(null);
  const [areExamplesLoading, setAreExamplesLoading] = useState(true);
  const [selectedExampleId, setSelectedExampleId] = useState<number | "">("");
  const [mode, setMode] = useState<InputMode>("demo");
  const [transaction, setTransaction] =
    useState<TransactionFeatures>(DEFAULT_TRANSACTION);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    checkHealth()
      .then((response) => {
        if (!isCancelled) {
          setIsBackendConnected(response.status === "ok");
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setIsBackendConnected(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    getExamples()
      .then((data) => {
        if (!isCancelled) {
          setExamples(data);
          setExamplesError(null);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setExamplesError("Could not load demo examples.");
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setAreExamplesLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  function handleFeatureChange(featureName: FeatureName, value: number) {
    setTransaction((currentTransaction) => ({
      ...currentTransaction,
      [featureName]: Number.isFinite(value) ? value : 0,
    }));
  }

  function handleExampleSelect(exampleId: number | "") {
    setSelectedExampleId(exampleId);

    if (exampleId === "") {
      return;
    }

    const selectedExample = examples.find((example) => example.id === exampleId);

    if (!selectedExample) {
      return;
    }

    setTransaction({
      ...DEFAULT_TRANSACTION,
      ...selectedExample.features,
    });
    setPrediction(null);
    setPredictionError(null);
  }

  async function handlePredict() {
    setIsPredicting(true);
    setPredictionError(null);

    try {
      const response = await predictTransaction(transaction);
      setPrediction(response);
    } catch {
      setPredictionError(
        "Prediction failed. Check that the backend is running and try again.",
      );
    } finally {
      setIsPredicting(false);
    }
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="content">
        <BackendStatus isConnected={isBackendConnected} />
        <div className="main-grid">
          <div className="left-column">
            <TransactionForm
              transaction={transaction}
              mode={mode}
              isPredicting={isPredicting}
              onModeChange={(nextMode) => {
                setMode(nextMode);
                setPredictionError(null);
              }}
              onFeatureChange={handleFeatureChange}
              onPredict={handlePredict}
            >
              <ExampleSelector
                examples={examples}
                selectedExampleId={selectedExampleId}
                isLoading={areExamplesLoading}
                error={examplesError}
                onSelect={handleExampleSelect}
              />
            </TransactionForm>
          </div>
          <div className="right-column">
            <PredictionResult prediction={prediction} error={predictionError} />
            <ShapExplanation prediction={prediction} />
          </div>
        </div>
        <AboutModel />
      </main>
    </div>
  );
}

export default App;
