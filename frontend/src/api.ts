import type {
  DemoExample,
  HealthResponse,
  PredictionResponse,
  TransactionFeatures,
} from "./types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function checkHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/health");
}

export function getExamples(): Promise<DemoExample[]> {
  return requestJson<DemoExample[]>("/examples");
}

export function predictTransaction(
  transaction: TransactionFeatures,
): Promise<PredictionResponse> {
  return requestJson<PredictionResponse>("/predict", {
    method: "POST",
    body: JSON.stringify(transaction),
  });
}
