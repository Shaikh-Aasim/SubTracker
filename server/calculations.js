// Centralized business logic for subscription calculations.
// Kept dependency-free and pure so it can be unit tested easily.

const RENEWAL_SOON_THRESHOLD_DAYS = 7;

/**
 * Normalize a date (Date object or ISO string) to a UTC midnight timestamp,
 * stripping time-of-day and timezone effects so day-difference math is exact.
 */
export function toUtcMidnight(dateInput) {
  const d = new Date(dateInput);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Number of whole calendar days from "today" to the given renewal date.
 * Negative values mean the renewal date is in the past.
 */
export function daysUntil(renewalDate, today = new Date()) {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const todayUtc = toUtcMidnight(today);
  const renewalUtc = toUtcMidnight(renewalDate);
  return Math.round((renewalUtc - todayUtc) / MS_PER_DAY);
}

/**
 * monthlyEquivalent = cost                if billingCycle === "Monthly"
 *                    = cost / 12           if billingCycle === "Yearly"
 */
export function monthlyEquivalent(cost, billingCycle) {
  const numericCost = Number(cost);
  if (billingCycle === "Yearly") return numericCost / 12;
  return numericCost;
}

/**
 * A subscription is "Renewing Soon" when its next renewal is between
 * today (inclusive, day 0) and RENEWAL_SOON_THRESHOLD_DAYS days from now (inclusive).
 * Subscriptions already overdue (negative days) are not flagged "soon" - they are "Overdue".
 */
export function getRenewalStatus(renewalDate, today = new Date()) {
  const days = daysUntil(renewalDate, today);
  if (days < 0) return { label: "Overdue", days, isSoon: false, isOverdue: true };
  if (days <= RENEWAL_SOON_THRESHOLD_DAYS) {
    return { label: "Renewing Soon", days, isSoon: true, isOverdue: false };
  }
  return { label: "Upcoming", days, isSoon: false, isOverdue: false };
}

/**
 * Total monthly burn rate = sum of monthlyEquivalent for ACTIVE subscriptions only.
 */
export function calculateMonthlyBurn(subscriptions) {
  const total = subscriptions
    .filter((s) => s.status === "Active")
    .reduce((sum, s) => sum + monthlyEquivalent(s.cost, s.billingCycle), 0);
  return Math.round(total * 100) / 100;
}

/**
 * Count of subscriptions (regardless of Active/Paused) whose renewal falls
 * within the "Renewing Soon" window (0-7 days from today).
 */
export function calculateUpcomingRenewalCount(subscriptions, today = new Date()) {
  return subscriptions.filter((s) => getRenewalStatus(s.nextRenewalDate, today).isSoon).length;
}

export const RENEWAL_SOON_DAYS = RENEWAL_SOON_THRESHOLD_DAYS;
