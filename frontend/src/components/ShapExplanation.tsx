import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PredictionResponse, TopFeature } from "../types";

interface ShapExplanationProps {
  prediction: PredictionResponse | null;
}

interface ShapChartDatum extends TopFeature {
  displayValue: number;
}

export function ShapExplanation({ prediction }: ShapExplanationProps) {
  const sortedFeatures = useMemo(() => {
    return [...(prediction?.topFeatures ?? [])]
      .sort((first, second) => Math.abs(second.shapValue) - Math.abs(first.shapValue))
      .slice(0, 10);
  }, [prediction]);

  const chartData: ShapChartDatum[] = sortedFeatures.map((feature) => ({
    ...feature,
    displayValue: feature.shapValue,
  }));

  return (
    <section className="panel" aria-labelledby="shap-explanation">
      <div className="section-heading">
        <div>
          <p className="section-kicker">SHAP explanation</p>
          <h2 id="shap-explanation">Feature contributions</h2>
        </div>
      </div>

      {!prediction ? (
        <p className="empty-state">
          SHAP feature contributions will appear after prediction.
        </p>
      ) : !prediction.explanationAvailable ? (
        <p className="empty-state">
          SHAP explanation is not available for this prediction.
        </p>
      ) : sortedFeatures.length === 0 ? (
        <p className="empty-state">
          SHAP explanation returned no top features for this prediction.
        </p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Value</th>
                  <th>SHAP Value</th>
                  <th>Direction</th>
                </tr>
              </thead>
              <tbody>
                {sortedFeatures.map((feature) => (
                  <tr key={`${feature.feature}-${feature.shapValue}`}>
                    <td>{feature.feature}</td>
                    <td>{feature.value}</td>
                    <td>{feature.shapValue}</td>
                    <td>{feature.direction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="chart-container" aria-label="SHAP value bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 12, right: 24, left: 24, bottom: 12 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={64}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => [
                    typeof value === "number" ? value : String(value ?? ""),
                    "SHAP value",
                  ]}
                  labelFormatter={(label) => `Feature ${label}`}
                />
                <ReferenceLine x={0} stroke="#334155" />
                <Bar dataKey="displayValue" radius={[4, 4, 4, 4]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.feature}`}
                      fill={entry.shapValue >= 0 ? "#dc2626" : "#16a34a"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-note">
            Positive SHAP values increase fraud risk; negative values decrease
            fraud risk.
          </p>
        </>
      )}
    </section>
  );
}
