interface BackendStatusProps {
  isConnected: boolean | null;
}

export function BackendStatus({ isConnected }: BackendStatusProps) {
  const statusLabel =
    isConnected === null
      ? "Checking backend"
      : isConnected
        ? "Backend connected"
        : "Backend unavailable";

  return (
    <section className="panel status-panel" aria-labelledby="backend-status">
      <div>
        <p className="section-kicker">Backend status</p>
        <h2 id="backend-status">API connection</h2>
      </div>
      <span
        className={`status-pill ${
          isConnected ? "status-ok" : isConnected === false ? "status-error" : ""
        }`}
      >
        <span className="status-dot" aria-hidden="true" />
        {statusLabel}
      </span>
    </section>
  );
}
