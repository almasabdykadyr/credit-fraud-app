import type { DemoExample } from "../types";

interface ExampleSelectorProps {
  examples: DemoExample[];
  selectedExampleId: number | "";
  isLoading: boolean;
  error: string | null;
  onSelect: (exampleId: number | "") => void;
}

export function ExampleSelector({
  examples,
  selectedExampleId,
  isLoading,
  error,
  onSelect,
}: ExampleSelectorProps) {
  const selectedExample = examples.find(
    (example) => example.id === selectedExampleId,
  );

  return (
    <div className="example-selector">
      <label htmlFor="example-select">Demo transaction</label>
      <select
        id="example-select"
        value={selectedExampleId}
        disabled={isLoading || examples.length === 0}
        onChange={(event) => {
          const value = event.target.value;
          onSelect(value === "" ? "" : Number(value));
        }}
      >
        <option value="">
          {isLoading ? "Loading examples..." : "Select an example"}
        </option>
        {examples.map((example) => (
          <option key={example.id} value={example.id}>
            {example.label}
          </option>
        ))}
      </select>

      {error ? <p className="form-error">{error}</p> : null}
      {selectedExample ? (
        <p className="actual-class">
          Actual class:{" "}
          <strong>
            {selectedExample.actualClass === 0 ? "Legitimate" : "Fraud"}
          </strong>
        </p>
      ) : null}
    </div>
  );
}
