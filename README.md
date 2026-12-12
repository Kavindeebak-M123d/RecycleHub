# ReCycleHub

ReCycleHub is a responsive waste exchange platform connecting people with recyclable materials to local collectors. Confirmed collections award **10 points per kilogram** to both the provider and collector.

## Project structure

```text
ReCycleHub/
├── frontend/   React, Vite, React Router, Axios, CSS
└── backend/    Node.js, Express, MongoDB, Mongoose
```

## Requirements

- Node.js 20.19 or newer and npm
- A MongoDB Atlas cluster

## Setup

From this directory:

1. Copy `backend/.env.example` to `backend/.env`. Replace the `MONGODB_URI` placeholder with your Atlas connection string and keep the database name `recyclehub` in its path. Also set a random `JWT_SECRET` of at least 32 characters and the frontend URL.
2. For local development, set `VITE_API_URL` in `frontend/.env` to `http://localhost:5000/api`.
3. Install and start:

```bash
npm run install-all
npm run dev
```

The web app is at `http://localhost:5173`; the API is at `http://localhost:5000`. Check `http://localhost:5000/api/health` for API health.

Alternatively, run `npm install` at the root and install each app with `npm install --prefix backend` and `npm install --prefix frontend`.

## Admin setup

Admin registration is not exposed publicly. Set `ADMIN_NAME`, `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (at least 12 characters) in `backend/.env`, then run:

```bash
npm run create-admin --prefix backend
```

The setup command refuses to overwrite an existing email.

## Main workflows

- Register as a waste provider or collector. Admin accounts must be provisioned by the setup command.
- Providers can publish, edit and manage listings. JPG, PNG and WebP uploads are limited to 5 MB.
- Collectors request a pickup. Providers accept or decline; collectors mark pickup and submit for confirmation; providers confirm the handoff.
- Only a provider confirmation completes a collection and awards rewards. The backend creates one unique reward transaction per participant and updates each account's points and recycled kilograms.
- Either participant can cancel before pickup. Participants can raise a dispute during active pickup states; admins can review reports.
- Admins can view live platform analytics and manage community accounts and marketplace listings.

## API overview

All routes are prefixed with `/api`. Authentication uses a JWT Bearer token with an HttpOnly cookie fallback; requests are configured for credentialed CORS.

| Area | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Users | `GET /users/dashboard`, `PATCH /users/profile` |
| Listings | `GET /listings`, `GET /listings/:id`, `GET /listings/mine`, `GET /listings/mine/:id` (owner-only edit data), `POST /listings`, `PATCH /listings/:id`, `DELETE /listings/:id` |
| Collections | `GET /collections`, `POST /collections/request/:listingId`, `PATCH /collections/:id` |
| Rewards | `GET /rewards` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read` |
| Reports | `POST /reports`; admin: `GET /reports`, `PATCH /reports/:id` |
| Admin | `GET /users/admin/overview`, `GET /users/admin/users`, `PATCH /users/admin/users/:id/toggle`, `GET /listings/admin/all` |

Collection action values are `accept`, `reject`, `pickup`, `submit`, `confirm`, `cancel`, and `dispute`. Role and current-state rules are enforced server-side.

## Build

```bash
npm run build
```

The frontend build is written to `frontend/dist`.

## Notes

- MongoDB must be available; the API exits with an explicit startup error if it cannot connect.
- Uploaded images are stored locally under `backend/uploads` and are excluded from Git. For a multi-instance production deployment, replace local storage with an authenticated object-storage provider.
- This starter includes backend validation, bcrypt password hashing, JWT Bearer authentication with an HttpOnly cookie fallback, role authorization, Helmet, CORS allowlisting, API rate limiting and restricted image upload types/size. Deploy behind HTTPS and configure secrets and origin allowlists for your environment.

## Render deployment

### Render API

- Root directory: `backend`
- Runtime: Node
- Build command: `npm ci`
- Start command: `npm start`
- Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (at least 32 characters), and `CLIENT_URL` (the frontend site origin, without a trailing slash).
- Render supplies `PORT`; do not set a fixed production port.

### Render frontend

- Root directory: `frontend`
- Service type: Static Site
- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Set `VITE_API_URL` to the Render backend URL ending in `/api` (for example, `https://recyclehub-1.onrender.com/api`).
- Set `VITE_CONTACT_EMAIL` to the real address that should receive messages from the Contact page.
- Add a rewrite rule from `/*` to `/index.html` with status `200` so client-side routes work on refresh.

The backend requires `CLIENT_URL` to exactly match the deployed frontend origin. Render's local filesystem is ephemeral, so configure persistent storage at the backend's `uploads` directory or use object storage if uploaded images must survive restarts and deploys.
