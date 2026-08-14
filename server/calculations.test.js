import test from "node:test";
import assert from "node:assert/strict";
import {
  monthlyEquivalent,
  daysUntil,
  getRenewalStatus,
  calculateMonthlyBurn,
  calculateUpcomingRenewalCount,
} from "./calculations.js";

test("monthly subscription contributes its full cost", () => {
  assert.equal(monthlyEquivalent(10, "Monthly"), 10);
});

test("yearly subscription contributes cost / 12", () => {
  assert.equal(monthlyEquivalent(120, "Yearly"), 10);
});

test("paused subscription contributes zero to monthly burn", () => {
  const subs = [
    { cost: 10, billingCycle: "Monthly", status: "Active" },
    { cost: 120, billingCycle: "Yearly", status: "Paused" },
  ];
  assert.equal(calculateMonthlyBurn(subs), 10);
});

test("monthly burn sums only active subscriptions correctly", () => {
  const subs = [
    { cost: 10, billingCycle: "Monthly", status: "Active" },
    { cost: 120, billingCycle: "Yearly", status: "Active" },
    { cost: 50, billingCycle: "Monthly", status: "Paused" },
  ];
  assert.equal(calculateMonthlyBurn(subs), 20); // 10 + 10
});

test("subscription renewing today has 0 days remaining and is Renewing Soon", () => {
  const today = new Date();
  const status = getRenewalStatus(today, today);
  assert.equal(status.days, 0);
  assert.equal(status.isSoon, true);
  assert.equal(status.label, "Renewing Soon");
});

test("subscription renewing within 7 days is Renewing Soon", () => {
  const today = new Date("2026-08-14T00:00:00Z");
  const renewal = new Date("2026-08-20T00:00:00Z"); // 6 days out
  const status = getRenewalStatus(renewal, today);
  assert.equal(status.days, 6);
  assert.equal(status.isSoon, true);
});

test("subscription exactly 7 days out is Renewing Soon (inclusive boundary)", () => {
  const today = new Date("2026-08-14T00:00:00Z");
  const renewal = new Date("2026-08-21T00:00:00Z"); // 7 days out
  const status = getRenewalStatus(renewal, today);
  assert.equal(status.days, 7);
  assert.equal(status.isSoon, true);
});

test("subscription beyond 7 days is NOT Renewing Soon", () => {
  const today = new Date("2026-08-14T00:00:00Z");
  const renewal = new Date("2026-08-22T00:00:00Z"); // 8 days out
  const status = getRenewalStatus(renewal, today);
  assert.equal(status.days, 8);
  assert.equal(status.isSoon, false);
});

test("overdue subscription is not marked Renewing Soon", () => {
  const today = new Date("2026-08-14T00:00:00Z");
  const renewal = new Date("2026-08-10T00:00:00Z");
  const status = getRenewalStatus(renewal, today);
  assert.equal(status.days, -4);
  assert.equal(status.isSoon, false);
  assert.equal(status.isOverdue, true);
});

test("timezone-safe day diff: date-only strings across DST-agnostic UTC math", () => {
  // Use date-only ISO strings, as would come from an <input type="date">.
  const today = new Date("2026-08-14T23:59:00-11:00"); // still Aug 15 UTC-ish edge case
  const days = daysUntil("2026-08-15", today);
  assert.ok(Number.isInteger(days));
});

test("upcoming renewal count matches subscriptions within window regardless of status", () => {
  const today = new Date("2026-08-14T00:00:00Z");
  const subs = [
    { nextRenewalDate: "2026-08-15", status: "Active" }, // 1 day - soon
    { nextRenewalDate: "2026-08-21", status: "Paused" }, // 7 days - soon
    { nextRenewalDate: "2026-08-22", status: "Active" }, // 8 days - not soon
    { nextRenewalDate: "2026-08-10", status: "Active" }, // overdue - not soon
  ];
  assert.equal(calculateUpcomingRenewalCount(subs, today), 2);
});
