// Thin fetch wrapper around the Subscription Tracker API.
// Centralizes endpoint URLs and error handling so components stay presentational.

const API_BASE = "/api";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0, []);
  }

  if (response.status === 204) return null;

  let body = null;
  try {
    body = await response.json();
  } catch {
    // No JSON body (e.g. some error responses) - fine to ignore.
  }

  if (!response.ok) {
    const errors = body?.errors || [];
    const message = errors.length > 0 ? errors.join(" ") : "Something went wrong. Please try again.";
    throw new ApiError(message, response.status, errors);
  }

  return body;
}

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function fetchSubscriptions() {
  return request("/subscriptions");
}

export function createSubscription(payload) {
  return request("/subscriptions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSubscriptionStatus(id, status) {
  return request(`/subscriptions/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteSubscription(id) {
  return request(`/subscriptions/${id}`, {
    method: "DELETE",
  });
}
