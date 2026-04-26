import type { FeatureName, TransactionFeatures } from "./types";

export const FEATURE_NAMES = [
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
] as const satisfies readonly FeatureName[];

export const PCA_FEATURE_NAMES = FEATURE_NAMES.filter(
  (featureName) => featureName.startsWith("V"),
) as FeatureName[];

export const DEFAULT_TRANSACTION: TransactionFeatures = FEATURE_NAMES.reduce(
  (transaction, featureName) => ({
    ...transaction,
    [featureName]: 0,
  }),
  {} as TransactionFeatures,
);
