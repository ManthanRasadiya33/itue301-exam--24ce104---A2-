# FINAL AUDIT – SwiftParcel Courier Booking & Tracking System (ITUE301 Set A)

**Audit Date:** 2026-12-08  
**Workspace:** `d:\projects\Swiftpanel`  
**Git Branch / Latest Verified Commit:** `main` (pre-audit commit `c0aa18d`; updated with `validateParcel.js` hardening & this `FINAL_AUDIT.md`)

---

## TASK 1 – React Component Architecture, Routing and State

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| React + Vite frontend (`pages/`, `components/`) | **PASS** | [package.json](file:///d:/projects/Swiftpanel/frontend/package.json), [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx) | Built cleanly with `vite build` (44 modules transformed). |
| `ParcelCard` props (`trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status`, `charge`, `onCancel`) | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | All 6 parcel values rendered; verified in live browser on `/my-parcels`. |
| `ParcelCard` coloured status badge map (`booked`=blue, `in-transit`=orange, `out-for-delivery`=purple, `delivered`=green, `cancelled`=grey) | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | `STATUS_COLOR_MAP` uses `#2563eb`, `#ea580c`, `#9333ea`, `#16a34a`, `#6b7280`. |
| `EXPRESS` tag only when `serviceType === "express"` | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | Verified `EXPRESS` badge rendered on express parcels in browser. |
| `Cancel` button only when `status === "booked"`, calls `onCancel(trackingId)`, no API calls inside `ParcelCard` | **PASS** | [ParcelCard.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ParcelCard.jsx) | Presentational only; Cancel button disappeared after status changed to `cancelled` in browser. |
| React Router routes (`/`, `/book`, `/my-parcels`, `/agent`) | **PASS** | [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx) | All 4 routes verified in browser navigation. |
| `NavBar` uses React Router `<Link>` (no `<a>` for internal routes) | **PASS** | [NavBar.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/NavBar.jsx) | All internal navigation links use `<Link to=...>`. |
| `AuthContext` (`{ customer, token, role }`, `login()`, `logout()`, `localStorage` persistence) | **PASS** | [AuthContext.jsx](file:///d:/projects/Swiftpanel/frontend/src/context/AuthContext.jsx) | Verified login, reload persistence (`swiftparcel_auth`), and logout in browser. |
| `ProtectedRoute` (token check → `/`, role-based protection, `/agent` agent-only) | **PASS** | [ProtectedRoute.jsx](file:///d:/projects/Swiftpanel/frontend/src/components/ProtectedRoute.jsx) | Redirects unauthenticated users to `/` and non-agents to `/my-parcels`. |
| `BookParcelPage` controlled form, hubs fetched from backend, render-time live charge (`Estimated charge: ₹___`) | **PASS** | [BookParcelPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/BookParcelPage.jsx) | Charge computed during render (no separate `useState`); verified `Estimated charge: ₹135` for 2 kg express in browser. |

---

## TASK 2 – API Consumption, Lazy Loading and Performance

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` env var & API utility | **PASS** | [api.js](file:///d:/projects/Swiftpanel/frontend/src/utils/api.js), [.env.example](file:///d:/projects/Swiftpanel/frontend/.env.example) | Uses `import.meta.env.VITE_API_URL`. |
| `MyParcelsPage` `GET /api/v1/parcels/my` in `useEffect()` with `Bearer <token>` | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Loaded live MongoDB parcels in browser. |
| `parcels`, `loading`, `error` states, exact error text `"Unable to load your parcels. Please try again."`, HTTP `401` → `logout()` + `/` | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Implemented in `MyParcelsPage.jsx` (`err.status === 401` triggers `logout()` + `navigate('/')`). |
| Client-side status filter dropdown (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) without API re-fetch | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Derived via `.filter()` during render; tested in browser. |
| Cancel parcel via `PATCH /api/v1/parcels/:id/cancel` updating state without full re-fetch | **PASS** | [MyParcelsPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/MyParcelsPage.jsx) | Clicked Cancel in browser; `SP17967192094223315` updated to `cancelled` in state. |
| `BookParcelPage` `POST /api/v1/parcels` displaying returned `trackingId` | **PASS** | [BookParcelPage.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/BookParcelPage.jsx) | Browser displayed `Parcel booked successfully! Your Tracking ID: SP17967192094223315`. |
| `AgentPanel` lazy loaded via `React.lazy()` & `Suspense` with `"Loading agent tools…"` | **PASS** | [App.jsx](file:///d:/projects/Swiftpanel/frontend/src/App.jsx), [AgentPanel.jsx](file:///d:/projects/Swiftpanel/frontend/src/pages/AgentPanel.jsx) | Verified in browser after agent login (`Agent Panel` heading + placeholder). |
| Before/after bundle size measurement & separate `AgentPanel` chunk | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md) | Before: `175.97 kB` (`56.95 kB` gzip). After: main `176.87 kB` (`57.44 kB` gzip) + separate `AgentPanel-CDWvYWt1.js` `0.38 kB` (`0.27 kB` gzip). |

---

## TASK 3 – Express REST API, Middleware and JWT

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/register` (public, bcrypt hash, forced `role: 'customer'`) | **PASS** | [authController.js](file:///d:/projects/Swiftpanel/backend/controllers/authController.js) | Verified `201`, `role: 'customer'` even when `role: 'admin'` sent, password omitted. |
| `POST /api/v1/auth/login` (public, bcrypt compare, JWT `{ id, role }`, 1h expiry) | **PASS** | [authController.js](file:///d:/projects/Swiftpanel/backend/controllers/authController.js) | Verified `200` and `exp - iat === 3600`. |
| `GET /api/v1/hubs` (public, cached) | **PASS** | [hubController.js](file:///d:/projects/Swiftpanel/backend/controllers/hubController.js) | Verified `200` with `X-Cache: MISS` then `HIT`. |
| `PATCH /api/v1/hubs/:id` (agent only, toggles `isOperational`, invalidates cache) | **PASS** | [hubController.js](file:///d:/projects/Swiftpanel/backend/controllers/hubController.js), [hubRoutes.js](file:///d:/projects/Swiftpanel/backend/routes/hubRoutes.js) | Verified `200` for agent, `403` for customer, and subsequent `GET /hubs` returned `MISS`. |
| `POST /api/v1/parcels` (customer only, server charge, unique `trackingId`) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js), [parcelRoutes.js](file:///d:/projects/Swiftpanel/backend/routes/parcelRoutes.js) | Verified `201`, `charge: 135` for 2 kg express (client `charge: 1` ignored). |
| `GET /api/v1/parcels/my` (customer only) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200`, sorted newest first, `originHubId` populated with `name` and `city` only. |
| `PATCH /api/v1/parcels/:id/cancel` (owner only, `403` non-owner) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` for owner when `booked`, `403` for non-owner, `400` when not `booked`. |
| `PATCH /api/v1/parcels/:id/status` (agent only, forward-only) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` along `FLOW`, `403` for customer, `400` for skipped/backward/cancelled. |
| Additional 8th endpoint `GET /api/v1/parcels/track/:trackingId` | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `200` without exposing `customerId`, email, or password. |
| `requestLogger.js` using `res.on('finish')` (`[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`) | **PASS** | [requestLogger.js](file:///d:/projects/Swiftpanel/backend/middleware/requestLogger.js) | Verified exact log format in server stdout (`[POST] [/api/v1/parcels] [201] [16 ms]`). |
| `authGuard.js` (`401` on missing/invalid/expired JWT, attaches `req.user`) | **PASS** | [authGuard.js](file:///d:/projects/Swiftpanel/backend/middleware/authGuard.js) | Verified `401` for missing and malformed tokens. |
| `authorize.js` (`authorize(...roles)`, `403` when unauthorized) | **PASS** | [authorize.js](file:///d:/projects/Swiftpanel/backend/middleware/authorize.js) | Verified `403` when customer calls agent endpoints. |
| `validateParcel.js` (`400` before DB ops if invalid `destinationCity`, `weightKg`, `serviceType`) | **PASS** | [validateParcel.js](file:///d:/projects/Swiftpanel/backend/middleware/validateParcel.js) | Verified `400` on invalid request body. |
| Middleware order, 404 handler, global error handler (no stack traces), RMM Level 2 | **PASS** | [server.js](file:///d:/projects/Swiftpanel/backend/server.js), [errorHandler.js](file:///d:/projects/Swiftpanel/backend/middleware/errorHandler.js) | Verified `404` JSON `{ success: false, message }` and RMM Level 2 in `README.md`. |

---

## TASK 4 – MongoDB, Mongoose Schemas and Business Rules

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `Customer`, `Hub`, `Parcel` schemas with `{ timestamps: true }` & explicit collection names | **PASS** | [Customer.js](file:///d:/projects/Swiftpanel/backend/models/Customer.js), [Hub.js](file:///d:/projects/Swiftpanel/backend/models/Hub.js), [Parcel.js](file:///d:/projects/Swiftpanel/backend/models/Parcel.js) | Verified in MongoDB `swiftparcel`: collections `Customer`, `Hub`, `Parcel` exist. |
| Compound index `{ customerId: 1, createdAt: -1 }` on `Parcel` | **PASS** | [Parcel.js](file:///d:/projects/Swiftpanel/backend/models/Parcel.js) | Verified in MongoDB `Parcel` indexes: `[{"_id":1},{"trackingId":1},{"customerId":1,"createdAt":-1}]`. |
| Seed script (≥3 hubs, ≥1 `isOperational: false`, `npm run seed`) | **PASS** | [seed.js](file:///d:/projects/Swiftpanel/backend/scripts/seed.js), [package.json](file:///d:/projects/Swiftpanel/backend/package.json) | Seeded 4 hubs (Surat South Hub `isOperational: false`), 2 users, 1 sample parcel. |
| Hub validation (`400` missing/non-operational), server charge formula, unique `trackingId` | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | Verified `400` on non-operational hub and `₹135` for 2 kg express. |
| Owner-only `booked` cancellation & `FLOW` forward-only transitions (`newIndex === currentIndex + 1`) | **PASS** | [parcelController.js](file:///d:/projects/Swiftpanel/backend/controllers/parcelController.js) | All valid/invalid/cancelled transitions verified via `verify_backend.js`. |
| `ValidationError` (`400`), Duplicate Key `11000` (`409`), `CastError` (`400`) mapping | **PASS** | [errorHandler.js](file:///d:/projects/Swiftpanel/backend/middleware/errorHandler.js) | Verified `400` (`weightKg: 50`), `409` (duplicate email), `400` (`CastError` on invalid ID). |

---

## TASK 5 – Caching, EventEmitter and Scaling

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| `node-cache` (TTL `60`s, key `hubs:all`, `X-Cache: MISS/HIT`, invalidation on `PATCH /hubs/:id`) | **PASS** | [cache.js](file:///d:/projects/Swiftpanel/backend/config/cache.js), [hubController.js](file:///d:/projects/Swiftpanel/backend/controllers/hubController.js) | Verified `MISS` → `HIT` → `PATCH` invalidation → `MISS`. |
| 3 MISS & 3 HIT measurements + interpretation in `README.md` | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md) | Recorded actual timings: MISS avg `7.82 ms` (`10.46`, `6.41`, `6.59`), HIT avg `3.31 ms` (`3.88`, `2.69`, `3.35`). |
| Custom `EventEmitter` (`parcelEvents.js`) & `notificationListener.js` (2s delay, `[NOTIFY] start/done`, error-safe, registered once) | **PASS** | [parcelEvents.js](file:///d:/projects/Swiftpanel/backend/events/parcelEvents.js), [notificationListener.js](file:///d:/projects/Swiftpanel/backend/listeners/notificationListener.js), [server.js](file:///d:/projects/Swiftpanel/backend/server.js) | Verified `POST /parcels` returned `201` in `16 ms` while `[NOTIFY] done` logged ~2.01s later. |
| Scaling analysis (3–5 lines on `node-cache`, `EventEmitter`, Redis, RabbitMQ/Kafka, stateless design) | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md) | Included in `README.md`. |

---

## SUBMISSION & DOCUMENTATION

| Requirement | Status | Source File | Observed Test / Verification Result |
| :--- | :--- | :--- | :--- |
| Complete `README.md`, `.env.example`, `.gitignore` (`.env` excluded from Git) | **PASS** | [README.md](file:///d:/projects/Swiftpanel/README.md), [.env.example](file:///d:/projects/Swiftpanel/.env.example), [.gitignore](file:///d:/projects/Swiftpanel/.gitignore) | All 21 README sections present; `git status` confirms `backend/.env` & `frontend/.env` ignored. |
| PDF Report `[RollNo]_SetA_Report.pdf` | **PASS (Template Ready)** | [[RollNo]_SetA_Report.pdf](file:///d:/projects/Swiftpanel/[RollNo]_SetA_Report.pdf) | Generated (`290,927` bytes) with actual measurements and 8 screenshot slots. |
| 8 Manual Screenshots (MyParcelsPage, Postman 201/400/409/X-Cache, Build output, DevTools Slow 3G, Console `[NOTIFY]`, MongoDB Compass) | **NOT TESTED (Manual)** | — | Requires manual GUI capture by student for final PDF insertion. |
| Public GitHub repository `itue301-exam-[roll-number]-[batch]` push | **NOT TESTED (Manual)** | — | Local git repo committed on `main`; remote URL/push awaits student's roll number, batch, and GitHub auth. |

---

## Exact Manual Steps Remaining for You

1. **Capture the 8 Screenshots** (with backend `npm.cmd start` and frontend `npm.cmd run dev` running):
   - **Screenshot 1:** Log in at `http://localhost:5173` (`customer@swiftparcel.com` / `customer123`), open `/my-parcels`, capture `ParcelCard`s with coloured status badges and the status filter dropdown.
   - **Screenshot 2:** In Postman, send `POST http://localhost:5000/api/v1/parcels` with customer Bearer token and capture the `201` JSON response.
   - **Screenshot 3:** In Postman, send a duplicate `POST /api/v1/auth/register` (`409`) or `weightKg: 50` booking (`400`) and capture the error JSON.
   - **Screenshot 4:** Run `npm.cmd run build` in `frontend/` and capture the terminal output showing `AgentPanel-*.js`.
   - **Screenshot 5:** In Chrome DevTools → Network tab, enable **Slow 3G**, log in as `agent@swiftparcel.com` / `agent123`, navigate to `/agent`, and capture `AgentPanel-*.js` downloading only when `/agent` opens.
   - **Screenshot 6:** In Postman, send `GET http://localhost:5000/api/v1/hubs` twice and capture the `X-Cache: MISS` and `X-Cache: HIT` response headers.
   - **Screenshot 7:** Capture the backend terminal after `POST /api/v1/parcels` showing `[POST] [/api/v1/parcels] [201]` followed ~2s later by `[NOTIFY] done`.
   - **Screenshot 8:** Open MongoDB Compass (`mongodb://127.0.0.1:27017`), open `swiftparcel` → `Parcel`, and capture a saved document.
2. **Finalize PDF Report:** Rename `[RollNo]_SetA_Report.pdf` with your actual roll number, fill in Roll Number and Batch, and insert the 8 screenshots.
3. **Push to GitHub:**
   ```powershell
   git remote add origin https://github.com/<your-username>/itue301-exam-<roll-number>-<batch>.git
   git push -u origin main
   ```
