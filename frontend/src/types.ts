export type FeatureName =
  | "Time"
  | "V1"
  | "V2"
  | "V3"
  | "V4"
  | "V5"
  | "V6"
  | "V7"
  | "V8"
  | "V9"
  | "V10"
  | "V11"
  | "V12"
  | "V13"
  | "V14"
  | "V15"
  | "V16"
  | "V17"
  | "V18"
  | "V19"
  | "V20"
  | "V21"
  | "V22"
  | "V23"
  | "V24"
  | "V25"
  | "V26"
  | "V27"
  | "V28"
  | "Amount";

export type TransactionFeatures = Record<FeatureName, number>;

export interface DemoExample {
  id: number;
  label: string;
  actualClass: 0 | 1;
  features: TransactionFeatures;
}

export interface TopFeature {
  feature: string;
  value: number;
  shapValue: number;
  direction: string;
}

export interface PredictionResponse {
  prediction: 0 | 1;
  label: string;
  fraudProbability: number;
  riskLevel: string;
  explanationAvailable: boolean;
  topFeatures: TopFeature[];
}

export interface HealthResponse {
  status: "ok";
}
