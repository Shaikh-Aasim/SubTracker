// Simple, reliable JSON-file-backed persistence.
// No external database needed for this challenge; data survives server restarts.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data.json");

function readAll() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    // Corrupt file - don't crash the server, start fresh but log it.
    console.error("Failed to parse data.json, starting with empty data:", err.message);
    return [];
  }
}

function writeAll(subscriptions) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(subscriptions, null, 2), "utf-8");
}

function todayPlusDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const SEED_DATA = [
  {
    id: randomUUID(),
    serviceName: "Netflix",
    cost: 15.49,
    billingCycle: "Monthly",
    nextRenewalDate: todayPlusDays(3),
    status: "Active",
  },
  {
    id: randomUUID(),
    serviceName: "Adobe Creative Cloud",
    cost: 599.88,
    billingCycle: "Yearly",
    nextRenewalDate: todayPlusDays(45),
    status: "Active",
  },
  {
    id: randomUUID(),
    serviceName: "Spotify",
    cost: 11.99,
    billingCycle: "Monthly",
    nextRenewalDate: todayPlusDays(0),
    status: "Active",
  },
  {
    id: randomUUID(),
    serviceName: "Gym Plus (Old)",
    cost: 29.99,
    billingCycle: "Monthly",
    nextRenewalDate: todayPlusDays(20),
    status: "Paused",
  },
];

export function initStorage() {
  if (!fs.existsSync(DATA_FILE)) {
    writeAll(SEED_DATA);
  }
}

export function getAllSubscriptions() {
  return readAll();
}

export function addSubscription({ serviceName, cost, billingCycle, nextRenewalDate }) {
  const subscriptions = readAll();
  const newSub = {
    id: randomUUID(),
    serviceName,
    cost: Number(cost),
    billingCycle,
    nextRenewalDate,
    status: "Active",
  };
  subscriptions.push(newSub);
  writeAll(subscriptions);
  return newSub;
}

export function updateSubscriptionStatus(id, status) {
  const subscriptions = readAll();
  const idx = subscriptions.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  subscriptions[idx].status = status;
  writeAll(subscriptions);
  return subscriptions[idx];
}

export function deleteSubscription(id) {
  const subscriptions = readAll();
  const filtered = subscriptions.filter((s) => s.id !== id);
  if (filtered.length === subscriptions.length) return false;
  writeAll(filtered);
  return true;
}
