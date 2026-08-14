import express from "express";
import cors from "cors";
import {
  initStorage,
  getAllSubscriptions,
  addSubscription,
  updateSubscriptionStatus,
  deleteSubscription,
} from "./storage.js";
import { validateNewSubscription, validateStatusUpdate } from "./validation.js";
import {
  calculateMonthlyBurn,
  calculateUpcomingRenewalCount,
  monthlyEquivalent,
  getRenewalStatus,
} from "./calculations.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

initStorage();

// Enriches a raw subscription record with derived, read-only fields.
function enrich(sub) {
  const status = getRenewalStatus(sub.nextRenewalDate);
  return {
    ...sub,
    monthlyEquivalent: Math.round(monthlyEquivalent(sub.cost, sub.billingCycle) * 100) / 100,
    daysRemaining: status.days,
    renewalLabel: status.label,
    isRenewingSoon: status.isSoon,
    isOverdue: status.isOverdue,
  };
}

// GET /api/subscriptions - list all subscriptions plus dashboard metrics
app.get("/api/subscriptions", (req, res) => {
  const subscriptions = getAllSubscriptions();
  const enriched = subscriptions.map(enrich);
  res.json({
    subscriptions: enriched,
    metrics: {
      monthlyBurnRate: calculateMonthlyBurn(subscriptions),
      upcomingRenewalCount: calculateUpcomingRenewalCount(subscriptions),
    },
  });
});

// POST /api/subscriptions - create a new subscription
app.post("/api/subscriptions", (req, res) => {
  const errors = validateNewSubscription(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  const created = addSubscription(req.body);
  res.status(201).json(enrich(created));
});

// PATCH /api/subscriptions/:id/status - toggle Active/Paused
app.patch("/api/subscriptions/:id/status", (req, res) => {
  const errors = validateStatusUpdate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  const updated = updateSubscriptionStatus(req.params.id, req.body.status);
  if (!updated) {
    return res.status(404).json({ errors: ["Subscription not found."] });
  }
  res.json(enrich(updated));
});

// DELETE /api/subscriptions/:id - remove a subscription
app.delete("/api/subscriptions/:id", (req, res) => {
  const deleted = deleteSubscription(req.params.id);
  if (!deleted) {
    return res.status(404).json({ errors: ["Subscription not found."] });
  }
  res.status(204).send();
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Subscription Tracker API listening on port ${PORT}`);
});
