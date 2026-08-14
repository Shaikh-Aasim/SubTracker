# Ledger — Subscription Tracker & Renewal Dashboard

A personal finance dashboard for tracking recurring SaaS and streaming subscriptions:
monthly burn rate, upcoming renewal alerts, and Active/Paused management.

## Stack
- **Backend:** Node.js + Express, JSON-file persistence (`server/data.json`, auto-seeded on first run)
- **Frontend:** React + Vite

## Project structure
```
subtracker/
├── server/              Express API
│   ├── index.js          routes
│   ├── calculations.js   centralized business logic (burn rate, renewal status)
│   ├── storage.js        JSON-file persistence
│   ├── validation.js     input validation
│   └── calculations.test.js   unit tests (node:test)
└── client/              React app (Vite)
    └── src/
        ├── App.jsx
        ├── api.js                    fetch wrapper
        └── components/
            ├── MetricCards.jsx
            ├── SubscriptionForm.jsx
            └── SubscriptionTable.jsx
```

## Running it

**1. Start the API server** (port 4000):
```
cd server
npm install
npm start
```

**2. Start the frontend** (port 5173, proxies /api to the server):
```
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Running tests
```
cd server
node --test
```

## API
| Method | Path                           | Description                            |
|--------|---------------------------------|-----------------------------------------|
| GET    | /api/subscriptions              | List subscriptions + dashboard metrics  |
| POST   | /api/subscriptions              | Create a subscription                   |
| PATCH  | /api/subscriptions/:id/status   | Update status (Active/Paused)           |
| DELETE | /api/subscriptions/:id          | Remove a subscription                   |

## Key business rules
- `monthlyEquivalent` = cost (Monthly) or cost / 12 (Yearly)
- `monthlyBurnRate` = sum of `monthlyEquivalent` for **Active** subscriptions only
- "Renewing Soon" = renewal date is 0–7 days from today (inclusive), computed with UTC-normalized dates to avoid timezone off-by-one errors
- Pausing never deletes data — it just flips `status` and is immediately excluded from the burn rate
