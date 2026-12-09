<<<<<<< HEAD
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
- MongoDB Community Server or a MongoDB Atlas connection

## Setup

From this directory:

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, a random `JWT_SECRET` of at least 32 characters, and the frontend URL.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api`.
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

All routes are prefixed with `/api`. Authentication uses an HttpOnly cookie; requests are configured for credentialed CORS.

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
- This starter includes backend validation, bcrypt password hashing, JWT HttpOnly cookies, role authorization, Helmet, CORS allowlisting, API rate limiting and restricted image upload types/size. Deploy behind HTTPS and configure secrets and origin allowlists for your environment.
=======
# RecycleHub
>>>>>>> 0a5673034de5a331904b5c78d638db1499fb1b40
