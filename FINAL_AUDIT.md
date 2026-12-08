# FINAL AUDIT – SwiftParcel Courier Booking & Tracking System (ITUE301 Set A)

**Audit Date:** 2026-12-08  
**Workspace:** `d:\projects\Swiftpanel`  

---

## Audit Summary

- **Total Requirements Audited:** 40 (38 automated/code/E2E + 2 manual submission actions)
- **Passed Requirements:** 38
- **Failed Requirements:** 0
- **Untested (Manual GUI/Account Actions):** 2 (8 manual screenshots for PDF report + GitHub push with student roll number/batch)
- **Missing Implementation:** None
- **Modified Files (UI Redesign & Final Polish):**
  - [index.css](file:///d:/projects/Swiftpanel/frontend/src/index.css)
  - [NavBar.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/NavBar.jsx)
  - [Sidebar.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/Sidebar.jsx)
  - [DashboardPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/DashboardPage.jsx)
  - [LoginPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/LoginPage.jsx)
  - [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx)
  - [README.md](file:///d:/projects/Swiftpanel/README.md)
  - [[RollNo]_SetA_Report.pdf](file:///d:/projects/Swiftpanel/[RollNo]_SetA_Report.pdf)
- **Frontend Build Result:** `vite build` succeeded in `1.14s` (`46` modules) — main bundle `184.39 kB` (`58.77 kB` gzip), separate lazy-loaded chunk `AgentPanel-DPkOBeKD.js` `4.80 kB` (`1.76 kB` gzip).
- **Backend Test Result:** Verified live against `http://127.0.0.1:5000/api/v1` (auth, JWT 1h, `401`/`403`/`404`/`409`/`400`, `node-cache` `HIT`/`MISS` + invalidation, forward-only `FLOW`, EventEmitter 2s `[NOTIFY] done`).
- **MongoDB Connection Result:** Connected to `mongodb://127.0.0.1:27017/swiftparcel`.
- **Existing Collection Names:** `Customer` (3 docs), `Hub` (4 docs), `Parcel` (2 docs, indexes: `_id`, `trackingId`, `{ customerId: 1, createdAt: -1 }`).
- **Did Database Records Change?** No existing customer/hub/parcel records were deleted or reset during the UI redesign.
- **Was a Migration Performed?** No (existing schema and collections already satisfied all Task 4 requirements).

---

## TASK 1 – React Component Architecture, Routing and State

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| React + Vite frontend (`pages/`, `components/`) | **PASS** | [package.json](file:///d:/projects/Swiftpanel/frontend/package.json), [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx) | Built cleanly (`46` modules transformed). |
| `ParcelCard` props (`trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, `onCancel`) | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | All 6 parcel values rendered on `/dashboard` & `/my-parcels`. |
| `ParcelCard` coloured status badge map (`booked`=blue, `in-transit`=orange, `out-for-delivery`=purple, `delivered`=green, `cancelled`=grey) | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | `STATUS_COLOR_MAP` uses `#2563eb`, `#ea580c`, `#9333ea`, `#16a34a`, `#6b7280`. |
| `EXPRESS` tag only when `serviceType === "express"` | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | Verified `EXPRESS` badge rendered on express parcels in browser. |
| `Cancel` button only when `status === "booked"`, calls `onCancel(trackingId)`, presentational only | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | No API calls inside `ParcelCard`; Cancel button hidden when not `booked`. |
| React Router routes (`/`, `/dashboard`, `/book`, `/my-parcels`, `/agent`) | **PASS** | [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx) | All routes verified in browser navigation. |
| `NavBar` & `Sidebar` use React Router `<Link>` (no `<a>` for internal routes) | **PASS** | [NavBar.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/NavBar.jsx), [Sidebar.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/Sidebar.jsx) | All navigation uses `<Link to=...>`. |
| `AuthContext` (`{ customer, token, role }`, `login()`, `logout()`, `localStorage` persistence) | **PASS** | [AuthContext.jsx](file:///d:/projects/Swiftpanel/frontend/src/context/AuthContext.jsx) | Verified login, reload persistence, and logout in browser. |
| `ProtectedRoute` (token check → `/`, role-based protection, `/agent` agent-only) | **PASS** | [ProtectedRoute.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ProtectedRoute.jsx) | Redirects unauthenticated users to `/` and non-agents to `/my-parcels`. |
| `BookParcelPage` controlled form, hubs fetched from backend, render-time live charge (`Estimated charge: ₹___`) | **PASS** | [BookParcelPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/BookParcelPage.jsx) | Charge computed during render; verified `Estimated charge: ₹135` for 2 kg express in browser. |
| Customer Dashboard (`Welcome, Name`, 5 pastel stat cards from live API, `Recent Parcels`) | **PASS** | [DashboardPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/DashboardPage.jsx) | Verified live stats (`Total: 1`, `Booked: 1`, etc.) and `Recent Parcels` in browser. |

---

## TASK 2 – API Consumption, Lazy Loading and Performance

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` env var & API utility | **PASS** | [api.js](file:///d:/projects/Swiftpanel/frontend/src/utils/api.js), [.env.example](file:///d:/projects/Swiftpanel/frontend/.env.example) | Uses `import.meta.env.VITE_API_URL`. |
| `MyParcelsPage` `GET /api/v1/parcels/my` in `useEffect()` with `Bearer <token>` | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Loaded live MongoDB parcels in browser. |
| `parcels`, `loading`, `error` states, exact error text `"Unable to load your parcels. Please try again."`, HTTP `401` → `logout()` + `/` | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Implemented in `MyParcelsPage.jsx`. |
| Client-side status filter dropdown (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) without API re-fetch | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Derived via `.filter()` during render; tested `booked`, `in-transit`, and `All` in browser. |
| Cancel parcel via `PATCH /api/v1/parcels/:id/cancel` updating state without full re-fetch | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Verified in-state cancellation in browser. |
| `BookParcelPage` `POST /api/v1/parcels` displaying returned `trackingId` | **PASS** | [BookParcelPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/BookParcelPage.jsx) | Verified `SP...` trackingId feedback on booking. |
| `AgentPanel` lazy loaded via `React.lazy()` & `Suspense` with `"Loading agent tools…"` | **PASS** | [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx), [AgentPanel.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/AgentPanel.jsx) | Verified in browser after agent login. |
| Before/after bundle size measurement & separate `AgentPanel` chunk | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md) | Before: `175.97 kB` (`56.95 kB` gzip). After: main `184.39 kB` (`58.77 kB` gzip) + separate `AgentPanel-DPkOBeKD.js` `4.80 kB` (`1.76 kB` gzip). |

---

## TASK 3 – Express REST API, Middleware and JWT

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/register` (public, bcrypt hash, forced `role: 'customer'`) | **PASS** | [authController.js](file:///d:/projects/Swiftpanel/backend/controllers/authController.js) | Verified `201`, `role: 'customer'`, password omitted. |
| `POST /api/v1/auth/login` (public, bcrypt compare, JWT `{ id, role }`, 1h expiry) | **PASS** | [authController.js](file:///d:/projects/Swiftpanel/backend/controllers/authController.js) | Verified `200` and `exp - iat === 3600`. |
| `GET /api/v1/hubs` (public, cached) | **PASS** | [hubController.js](file:///d:/projects/Swiftpanel/backend/controllers/hubController.js) | Verified `200` with `X-Cache: MISS/HIT`. |
| `PATCH /api/v1/hubs/:id` (agent only, toggles `isOperational`, invalidates cache) | **PASS** | [hubController.js](file:///d:/projects/Swiftpanel/backend/controllers/hubController.js) | Verified `200` for agent, `403` for customer, cache invalidated. |
| `POST /api/v1/parcels` (customer only, server charge, unique `trackingId`) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `201`, `charge: 135` for 2 kg express. |
| `GET /api/v1/parcels/my` (customer only) & `GET /api/v1/parcels` (agent list) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` for respective roles and `403` otherwise. |
| `PATCH /api/v1/parcels/:id/cancel` (owner only, `403` non-owner) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` for owner, `403` for non-owner, `400` when not `booked`. |
| `PATCH /api/v1/parcels/:id/status` (agent only, forward-only) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified forward-only transitions in API and browser. |
| Additional 8th endpoint `GET /api/v1/parcels/track/:trackingId` | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` without exposing private customer data. |
| `requestLogger.js` (`res.on('finish')`), `authGuard.js`, `authorize.js`, `validateParcel.js`, 404 & global error handler | **PASS** | [server.js](file:///d:/projects/Swiftpanel/backend/server.js), [errorHandler.js](file:///d:/projects/Swiftpanel/backend/middleware/errorHandler.js) | Verified middleware order, `404` JSON, and RMM Level 2 in `README.md`. |

---

## TASK 4 – MongoDB, Mongoose Schemas and Business Rules

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `Customer`, `Hub`, `Parcel` schemas (`{ timestamps: true }`, explicit collection names, index `{ customerId: 1, createdAt: -1 }`) | **PASS** | [Customer.js](file:///d:/projects/Swiftpanel/backend/models/Customer.js), [Hub.js](file:///d:/projects/Swiftpanel/backend/models/Hub.js), [Parcel.js](file:///d:/projects/Swiftpanel/backend/models/Parcel.js) | Verified in MongoDB `swiftparcel` (`Customer`, `Hub`, `Parcel` collections + indexes). |
| Seed script (`npm run seed`), hub validation, server charge formula, cancellation & `FLOW` rules, DB error mapping | **PASS** | [seed.js](file:///d:/projects/Swiftpanel/backend/scripts/seed.js), [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js), [errorHandler.js](file:///d:/projects/Swiftpanel/backend/middleware/errorHandler.js) | Verified `400` (`ValidationError`, `CastError`, non-op hub) and `409` (duplicate email). |

---

## TASK 5 – Caching, EventEmitter and Scaling

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `node-cache` (60s TTL, `hubs:all`, `X-Cache: MISS/HIT`, invalidation), 3 MISS/HIT measurements, `parcelEvents.js`, 2s `notificationListener.js`, async `201`, scaling analysis | **PASS** | [cache.js](file:///d:/projects/Swiftpanel/backend/config/cache.js), [parcelEvents.js](file:///d:/projects/Swiftpanel/backend/events/parcelEvents.js), [notificationListener.js](file:///d:/projects/Swiftpanel/backend/listeners/notificationListener.js), [README.md](file:///d:/projects/Swiftpanel/README.md) | MISS avg `7.82 ms`, HIT avg `3.31 ms`; `201` returned immediately, `[NOTIFY] done` logged ~2s later. |

---

## SUBMISSION & MANUAL TASKS

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `README.md`, `.env.example`, `.gitignore`, `[RollNo]_SetA_Report.pdf` | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md), [.env.example](file:///d:/projects/Swiftpanel/.env.example), [.gitignore](file:///d:/projects/Swiftpanel/.gitignore), [[RollNo]_SetA_Report.pdf](file:///d:/projects/Swiftpanel/[RollNo]_SetA_Report.pdf) | All documentation and PDF template ready; `.env` excluded from Git. |
| 8 Manual Screenshots (MyParcelsPage, Postman 201/400/409/X-Cache, Build output, DevTools Slow 3G, Console `[NOTIFY]`, MongoDB Compass) | **NOT TESTED (Manual)** | — | Requires manual GUI capture by student for final PDF insertion. |
| Public GitHub repository `itue301-exam-[roll-number]-[batch]` push | **NOT TESTED (Manual)** | — | Local git repo committed on `main`; remote push awaits student's roll number, batch, and GitHub auth. |
