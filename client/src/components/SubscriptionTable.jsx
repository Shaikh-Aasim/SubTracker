import "./SubscriptionTable.css";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    d
  );
}

function renewalCopy(sub) {
  if (sub.isOverdue) return `${Math.abs(sub.daysRemaining)}d overdue`;
  if (sub.daysRemaining === 0) return "Renews today";
  if (sub.daysRemaining === 1) return "Renews in 1 day";
  return `Renews in ${sub.daysRemaining} days`;
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__mark" aria-hidden="true">
        ⎘
      </div>
      <h3>No subscriptions yet</h3>
      <p>Add your first subscription above to start tracking your monthly burn rate.</p>
    </div>
  );
}

export default function SubscriptionTable({ subscriptions, onToggleStatus, togglingId, loading }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="table-skeleton">
          {[0, 1, 2].map((i) => (
            <div className="table-skeleton__row skeleton" key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="table-card">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="table-card">
      <table className="sub-table">
        <thead>
          <tr>
            <th>Service</th>
            <th>Cost</th>
            <th>Cycle</th>
            <th>Monthly equiv.</th>
            <th>Next renewal</th>
            <th>Status</th>
            <th className="sub-table__toggle-col">Active</th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((sub) => {
            const isPaused = sub.status === "Paused";
            return (
              <tr
                key={sub.id}
                className={[
                  isPaused ? "row-paused" : "",
                  sub.isRenewingSoon && !isPaused ? "row-warn" : "",
                ].join(" ")}
              >
                <td className="cell-service">
                  <span className="cell-service__name">{sub.serviceName}</span>
                </td>
                <td className="mono">{formatCurrency(sub.cost)}</td>
                <td>
                  <span className="cycle-pill">{sub.billingCycle}</span>
                </td>
                <td className="mono">{formatCurrency(sub.monthlyEquivalent)}</td>
                <td className="mono">{formatDate(sub.nextRenewalDate)}</td>
                <td>
                  {isPaused ? (
                    <span className="badge badge--paused">Paused</span>
                  ) : sub.isOverdue ? (
                    <span className="badge badge--overdue">{renewalCopy(sub)}</span>
                  ) : sub.isRenewingSoon ? (
                    <span className="badge badge--soon">{renewalCopy(sub)}</span>
                  ) : (
                    <span className="badge badge--ok">{renewalCopy(sub)}</span>
                  )}
                </td>
                <td className="sub-table__toggle-col">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!isPaused}
                    aria-label={`${isPaused ? "Activate" : "Pause"} ${sub.serviceName}`}
                    className={`toggle ${!isPaused ? "toggle--on" : ""}`}
                    disabled={togglingId === sub.id}
                    onClick={() => onToggleStatus(sub.id, isPaused ? "Active" : "Paused")}
                  >
                    <span className="toggle__thumb" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
