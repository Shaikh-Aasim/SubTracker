import { useEffect, useState, useCallback } from "react";
import MetricCards from "./components/MetricCards";
import SubscriptionForm from "./components/SubscriptionForm";
import SubscriptionTable from "./components/SubscriptionTable";
import { fetchSubscriptions, createSubscription, updateSubscriptionStatus } from "./api";
import "./App.css";

export default function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [metrics, setMetrics] = useState({ monthlyBurnRate: 0, upcomingRenewalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await fetchSubscriptions();
      setSubscriptions(data.subscriptions);
      setMetrics(data.metrics);
    } catch (err) {
      setLoadError(err.message || "Could not load subscriptions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function showToast(message, tone = "ok") {
    setToast({ message, tone });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(null), 3200);
  }

  async function handleAdd(payload) {
    setSubmitting(true);
    try {
      const created = await createSubscription(payload);
      setSubscriptions((prev) => [...prev, created]);
      await load(); // refresh metrics from the source of truth
      showToast(`${created.serviceName} added.`);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(id, nextStatus) {
    setTogglingId(id);
    // Optimistic UI update for snappy feedback; reconciled with server response after.
    const previous = subscriptions;
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
    try {
      const updated = await updateSubscriptionStatus(id, nextStatus);
      setSubscriptions((prev) => prev.map((s) => (s.id === id ? updated : s)));
      await load(); // metrics must reflect backend state immediately
      showToast(`${updated.serviceName} ${nextStatus === "Paused" ? "paused" : "activated"}.`);
    } catch (err) {
      setSubscriptions(previous); // roll back on failure
      showToast(err.message || "Could not update subscription.", "error");
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="page">
      <header className="page__header">
        <div className="brand">
          <span className="brand__mark">⎘</span>
          <div>
            <h1>Ledger</h1>
            <p>Subscription &amp; renewal tracker</p>
          </div>
        </div>
      </header>

      <main className="page__main">
        <MetricCards
          monthlyBurnRate={metrics.monthlyBurnRate}
          upcomingRenewalCount={metrics.upcomingRenewalCount}
          loading={loading}
        />

        <SubscriptionForm onAdd={handleAdd} submitting={submitting} />

        {loadError && (
          <div className="page__error">
            {loadError}{" "}
            <button type="button" onClick={load} className="retry-link">
              Retry
            </button>
          </div>
        )}

        <SubscriptionTable
          subscriptions={subscriptions}
          onToggleStatus={handleToggleStatus}
          togglingId={togglingId}
          loading={loading}
        />
      </main>

      {toast && <div className={`toast toast--${toast.tone}`}>{toast.message}</div>}
    </div>
  );
}
