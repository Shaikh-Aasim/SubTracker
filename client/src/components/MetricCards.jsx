import "./MetricCards.css";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function MetricCards({ monthlyBurnRate, upcomingRenewalCount, loading }) {
  return (
    <div className="metrics">
      <div className="receipt-card">
        <div className="receipt-card__eyebrow">
          <span>MONTHLY STATEMENT</span>
          <span className="receipt-card__dot" aria-hidden="true" />
        </div>
        <div className="receipt-card__label">Total monthly burn rate</div>
        <div className="receipt-card__value">
          {loading ? <span className="skeleton skeleton--value" /> : formatCurrency(monthlyBurnRate)}
        </div>
        <div className="receipt-card__foot">Active subscriptions only · normalized to /mo</div>
        <div className="receipt-card__tear" aria-hidden="true" />
      </div>

      <div className={`stat-card ${upcomingRenewalCount > 0 ? "stat-card--warn" : ""}`}>
        <div className="stat-card__label">Renewing soon</div>
        <div className="stat-card__value">
          {loading ? (
            <span className="skeleton skeleton--value-sm" />
          ) : (
            <>
              <span className="stat-card__number">{upcomingRenewalCount}</span>
              <span className="stat-card__unit">{upcomingRenewalCount === 1 ? "alert" : "alerts"}</span>
            </>
          )}
        </div>
        <div className="stat-card__foot">Active subscriptions, within 7 days</div>
      </div>
    </div>
  );
}