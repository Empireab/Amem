# Prepwise

Prepwise is a React/Vite exam-practice app with an Express API and MongoDB persistence for accounts and personal practice results.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to a local MongoDB connection string or a MongoDB Atlas URI. Keep credentials in `.env`; do not commit them.
4. Replace `JWT_SECRET` with a private random value of at least 32 characters. For example, run `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and paste the result into `.env`.
5. Set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` for the payment admin panel.
6. In one terminal, start the API with `npm run server`.
7. In another terminal, start the web app with `npm run dev`.

The API uses MongoDB's default connection-pool settings and creates unique indexes for account email and username. Passwords are hashed on the server, and login uses an HTTP-only session cookie. Practice scores are recalculated by the API and saved per account for personal progress. The leaderboard is sample data and does not display registered users' scores.

The AmeyConcept payment flow uses one automatic one-time trial. Users then choose a ₦1,000 daily or ₦5,000 monthly plan, pay to Opay account 707071985 (Amem), and wait for admin approval. Open `/?admin=true` to sign in and confirm or decline payments. Confirmed access starts immediately; declined payments can be submitted again. MongoDB stores payment and access records. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before starting the API.

## Checks

- `npm run lint`
- `npm test`
- `npm run build`
