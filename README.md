# Dwolla Sandbox Practice Dashboard

This is a full-stack learning project that walks through the Dwolla Sandbox flow end-to-end.
It keeps code clean, readable, and intentionally simple.

## Stack

- Backend: Node.js + Express + `dwolla-v2`
- Frontend: React (Vite) + TailwindCSS
- Storage: in-memory only (no database)

## What You Can Do

- Enter Dwolla API key + secret and connect
- Create personal + business customers
- Submit KYC verification data
- Add funding sources (sandbox instant verification)
- Create payouts/transfers
- Track transfer statuses (polling + webhooks)
- View webhook events
- Visualize the overall flow

## Running Locally

1. Install backend dependencies:

```
cd /Users/noor/Dwolla_Sandbox_Practice_Dashboard/backend
npm install
npm run dev
```

2. Install frontend dependencies:

```
cd /Users/noor/Dwolla_Sandbox_Practice_Dashboard/frontend
npm install
npm run dev
```

3. Open the app:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Learning Flow Walkthrough

1. **Settings Page**
   - Enter your Dwolla sandbox API key + secret.
   - The browser saves them in `localStorage`.
   - The backend stores them in memory and immediately requests an OAuth access token.
   - The frontend never sees the access token.

2. **Customers Page**
   - Create personal or business customers.
   - The backend rejects duplicate emails or phones using an in-memory list.
   - Each customer shows a verification status badge.
   - Run KYC by supplying address, DOB, and SSN4.
   - Add funding sources (sandbox instant verification).

3. **Payments Page**
   - Only verified customers appear.
   - Only verified funding sources are shown for payout.
   - Select a master funding source, enter amount, and submit.
   - Backend validates all statuses and returns human-friendly errors.

4. **Transfers Page**
   - Transfers poll every 2–3 seconds.
   - Webhook updates are merged in when they arrive.

5. **Webhooks Page**
   - Exposes `POST /api/webhooks` for Dwolla.
   - Validates webhook signatures using the API secret.
   - Events are stored in memory and auto-refresh in the UI.

6. **My Account Page**
   - Shows master account funding sources and balance.

7. **Visualizer Page**
   - Displays simple diagrams to understand the full flow.

## Backend Endpoints

- `POST /api/config`
- `POST /api/customers`
- `GET /api/customers`
- `GET /api/customers/:id`
- `POST /api/customers/:id/verify`
- `POST /api/customers/:id/funding-sources`
- `GET /api/customers/:id/funding-sources`
- `POST /api/transfers`
- `GET /api/transfers`
- `GET /api/me`
- `GET /api/me/funding-sources`
- `GET /api/me/balance`
- `POST /api/webhooks`
- `GET /api/webhooks`

## Notes

- Everything is stored in memory. Restarting the backend clears data.
- Business customers are created with sandbox placeholder controller data so you can practice.
- Funding sources use Dwolla sandbox routing/account numbers for instant verification.
- Webhook signature verification uses the API secret for learning purposes.
- To test webhooks locally, expose `http://localhost:4000/api/webhooks` with a tunnel (ngrok, Cloudflare).

## Folder Structure

```
/backend
  package.json
  server.js
/frontend
  package.json
  vite.config.js
  tailwind.config.js
  postcss.config.js
  index.html
  /src
    App.jsx
    api.js
    index.css
    main.jsx
    /components
    /pages
README.md
```

