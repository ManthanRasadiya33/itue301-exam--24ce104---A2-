# SwiftParcel – Courier Booking & Tracking System

**Subject:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**University:** CHARUSAT  

SwiftParcel is a full-stack courier booking, tracking, and hub management web application built with React (Vite), Node.js, Express.js, and MongoDB (Mongoose). It implements role-based authentication (`customer`, `agent`, `admin`), server-side charge calculation, in-memory caching with `node-cache`, asynchronous event-driven notifications with Node.js `EventEmitter`, and route-level code splitting with `React.lazy()`.

---

## Technology Stack

- **Frontend:** React 18, Vite 5, React Router DOM v6, Fetch API
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Auth & Security:** JWT (`jsonwebtoken`), `bcrypt`, `dotenv`, `cors`
- **Performance & Events:** `node-cache`, Node.js `EventEmitter`

---

## Project Folder Structure

```text
Swiftpanel/
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Setup & Installation

### 1. MongoDB Setup
Ensure MongoDB is installed and running locally on `mongodb://127.0.0.1:27017` (or configure a MongoDB Atlas URI in `backend/.env`).

### 2. Environment Variables
Copy the example environment files and update values as needed:
- `backend/.env` (from `backend/.env.example`):
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
  JWT_SECRET=replace_with_a_secure_random_secret
  PORT=5000
  ```
- `frontend/.env` (from `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5000
  ```

### 3. Backend Installation & Run
```bash
cd backend
npm install
npm run seed
npm start
```
*(You can also start the backend directly with `node server.js`.)*

### 4. Seed Script
Running `npm run seed` (or `node scripts/seed.js`) inside `backend/` seeds 4 hubs into MongoDB, including 3 operational hubs (`Ahmedabad Central Hub`, `Anand CHARUSAT Hub`, `Vadodara Express Hub`) and 1 non-operational hub (`Surat South Hub`, `isOperational: false`).

### 5. Frontend Installation & Run
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs at `http://localhost:5173`.

### 6. Test Customer & Agent Account Instructions
- **Customer Account:** Register via the UI on `/` (`Register here`) or `POST /api/v1/auth/register`. Registration always assigns `role: "customer"`.
- **Agent Account:** Register a user first (or insert directly), then update their role to `"agent"` in MongoDB (`customers` collection):
  ```js
  db.customers.updateOne(
    { email: "agent@swiftparcel.com" },
    { $set: { role: "agent" } }
  )
  ```

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`role` forced to `customer`, password hashed with bcrypt). |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue a 1-hour JWT (`{ id, role }`). |
| `GET` | `/api/v1/hubs` | Public | Fetch all hubs (`node-cache` 60s TTL, sets `X-Cache: MISS/HIT`). |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` status and invalidate `hubs:all` cache. |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (validates hub, calculates charge server-side, emits `parcel-booked`). |
| `GET` | `/api/v1/parcels/my` | Customer | Fetch logged-in customer's parcels sorted newest first (`originHubId` populated). |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel own parcel if `status === "booked"` (returns `403` for non-owners). |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status one step forward along `booked → in-transit → out-for-delivery → delivered`. |
| `GET` | `/api/v1/parcels/track/:trackingId` | Public *(Additional)* | Supplemental public endpoint to track a parcel by `trackingId` without exposing private customer data. |

### Richardson Maturity Model
**Level Achieved: Level 2 (HTTP Verbs & Status Codes)**  
The API organizes endpoints around distinct resource URIs (`/hubs`, `/parcels`, `/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links required for Level 3.

---

## Performance Measurements

### Bundle Size Comparison (Lazy Loading `AgentPanel`)

| Build Configuration | Main JS Bundle | AgentPanel Chunk |
| :--- | :--- | :--- |
| Before Lazy Loading | `175.97 kB` (gzip: `56.95 kB`) | Bundled into main chunk (none) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `176.87 kB` (gzip: `57.44 kB`) | `0.38 kB` (gzip: `0.27 kB`) (`AgentPanel-CDWvYWt1.js`) |

### Cache Response-Time Measurement (`GET /api/v1/hubs`)

| Request | Test 1 | Test 2 | Test 3 | Average |
| :--- | :--- | :--- | :--- | :--- |
| **MISS** | 10.46 ms | 6.41 ms | 6.59 ms | **7.82 ms** |
| **HIT** | 3.88 ms | 2.69 ms | 3.35 ms | **3.31 ms** |

**Interpretation:** Cache HIT requests are over twice as fast as MISS requests because `node-cache` serves hub data directly from Node.js memory without querying MongoDB.

---

## EventEmitter Asynchronous Processing

When a parcel is booked via `POST /api/v1/parcels`, `parcelController` emits `parcel-booked` on the shared `parcelEvents` emitter (`backend/events/parcelEvents.js`) and immediately returns HTTP `201`. The `notificationListener` (`backend/listeners/notificationListener.js`) handles `parcel-booked` asynchronously with a 2-second `setTimeout`, logging `[NOTIFY] start` immediately and `[NOTIFY] done` ~2 seconds after `requestLogger` has already logged the completed `201` response.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

When running three backend instances behind a load balancer, `node-cache` creates isolated per-process caches where an agent invalidating `hubs:all` on Instance A leaves stale data on Instances B and C. Similarly, an in-process `EventEmitter` only notifies listeners within the same Node.js process and is not shared across instances. To preserve stateless service design, `node-cache` should be replaced with a shared distributed cache like **Redis**, and the in-process `EventEmitter` should be replaced with a distributed message broker such as **RabbitMQ** or **Apache Kafka**.

---

## Screenshot & Evidence Checklist

- [ ] `MyParcelsPage` showing `ParcelCard`s, coloured status badges, and status filter
- [ ] Postman `POST /api/v1/parcels` returning HTTP `201`
- [ ] Postman actual HTTP `400` or `409` error response from Task 4
- [ ] Vite build output showing separate `AgentPanel` chunk
- [ ] Browser DevTools Network tab (Slow 3G) showing `AgentPanel` chunk downloading only when `/agent` is opened
- [ ] Postman response headers showing `X-Cache: MISS` and `X-Cache: HIT`
- [ ] Backend console showing `requestLogger` `201` entry followed 2s later by `[NOTIFY] done`
- [ ] MongoDB Compass / Atlas showing saved `Parcel` document
