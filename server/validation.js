const VALID_BILLING_CYCLES = ["Monthly", "Yearly"];
const VALID_STATUSES = ["Active", "Paused"];

export function validateNewSubscription(body) {
  const errors = [];
  const { serviceName, cost, billingCycle, nextRenewalDate } = body || {};

  if (!serviceName || typeof serviceName !== "string" || !serviceName.trim()) {
    errors.push("Service name is required.");
  }

  const numericCost = Number(cost);
  if (cost === undefined || cost === null || cost === "" || Number.isNaN(numericCost)) {
    errors.push("Cost is required and must be a number.");
  } else if (numericCost <= 0) {
    errors.push("Cost must be a positive number.");
  }

  if (!VALID_BILLING_CYCLES.includes(billingCycle)) {
    errors.push("Billing cycle must be either Monthly or Yearly.");
  }

  if (!nextRenewalDate || Number.isNaN(new Date(nextRenewalDate).getTime())) {
    errors.push("A valid next renewal date is required.");
  }

  return errors;
}

export function validateStatusUpdate(body) {
  const errors = [];
  if (!body || !VALID_STATUSES.includes(body.status)) {
    errors.push("Status must be either Active or Paused.");
  }
  return errors;
}
