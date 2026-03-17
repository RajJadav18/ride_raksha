# 🚗 Ride Raksha — Full-Stack On-Demand Vehicle Service Platform

> AI-powered mechanic matching · Real-time tracking · Blockchain records · Gamification

---

## 📁 Project Structure

```
RideRaksha/
├── frontend/                  ← React + Vite + TailwindCSS + Three.js + GSAP
│   ├── index.html             ← HTML entry point
│   ├── tailwind.config.js     ← TailwindCSS full custom config
│   ├── postcss.config.js      ← PostCSS
│   ├── vite.config.js         ← Vite build config
│   ├── package.json
│   └── src/
│       ├── main.jsx           ← React DOM entry
│       ├── App.jsx            ← Root component + React Router
│       ├── index.css          ← TailwindCSS + all custom styles
│       ├── three/
│       │   └── HeroScene.js   ← Three.js particle network
│       ├── animations/
│       │   ├── gsap.js        ← GSAP scroll + hero animations
│       │   ├── cursor.js      ← Custom cursor logic
│       │   └── splash.js      ← Splash screen animation
│       ├── context/
│       │   └── AuthContext.jsx ← Zustand store + React context
│       ├── hooks/
│       │   ├── useSocket.js   ← Socket.IO React hook
│       │   └── useScrollReveal.js ← GSAP scroll reveal hook
│       ├── utils/
│       │   ├── api.js         ← Axios instance + all API helpers
│       │   └── constants.js   ← All app data & constants
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── AuthModal.jsx  ← Login / Register modal
│       │   ├── BookingModal.jsx ← 4-step booking flow
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── LandingPage.jsx  ← Full landing (Hero, Features, Services, Pricing…)
│           ├── DashboardPage.jsx ← User dashboard with sidebar
│           └── MechanicPage.jsx
│
└── backend/                   ← Node.js + Express + MongoDB
    ├── server.js              ← Express entry + Socket.IO
    ├── package.json
    ├── .env.example
    ├── config/
    │   └── database.js        ← Mongoose connection
    ├── models/
    │   ├── User.js            ← MongoDB User schema
    │   ├── Mechanic.js        ← MongoDB Mechanic schema
    │   ├── Booking.js         ← MongoDB Booking schema
    │   ├── Review.js          ← MongoDB Review schema
    │   └── Notification.js    ← MongoDB Notification schema
    ├── controllers/
    │   ├── authController.js
    │   ├── bookingController.js
    │   ├── mechanicController.js
    │   ├── userController.js
    │   └── paymentController.js
    ├── routes/
    │   ├── auth.js
    │   ├── users.js
    │   ├── mechanics.js
    │   ├── bookings.js
    │   ├── services.js
    │   ├── payments.js
    │   ├── reviews.js
    │   ├── rewards.js
    │   ├── notifications.js
    │   ├── tracking.js
    │   ├── vehicles.js
    │   ├── subscriptions.js
    │   └── admin.js
    ├── middleware/
    │   ├── auth.js            ← JWT protect + authorize
    │   └── errorHandler.js    ← Global error handler + AppError
    ├── sockets/
    │   └── socketManager.js   ← Socket.IO real-time events
    └── utils/
        ├── logger.js          ← Winston logger
        ├── email.js           ← Nodemailer + templates
        ├── geoUtils.js        ← Geospatial mechanic finder
        └── seeder.js          ← MongoDB seed data
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in your values (MongoDB URI, JWT secret, etc.)
npm install
npm run dev           # starts on :5000

# Seed demo data
npm run seed
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev           # starts on :5173
```

### 3. Open Browser
```
http://localhost:5173
```

**Demo Login:** `9876543210` / `demo1234`

---

## 🛠️ Tech Stack

| Layer       | Technology                                           |
|-------------|------------------------------------------------------|
| Frontend    | React 18, React Router, Vite                         |
| Styling     | TailwindCSS 3 (custom config), CSS Variables         |
| 3D / WebGL  | Three.js r160 (particle network + connection lines)  |
| Animations  | GSAP 3 + ScrollTrigger                               |
| State       | Zustand (persist) + React Context                    |
| HTTP Client | Axios (auto refresh interceptor)                     |
| Real-time   | Socket.IO (bidirectional)                            |
| Backend     | Node.js, Express.js                                  |
| Database    | MongoDB + Mongoose                                   |
| Auth        | JWT (access + refresh tokens) + HttpOnly cookies     |
| Payments    | Razorpay                                             |
| Email       | Nodemailer (SMTP)                                    |
| Logging     | Winston                                              |
| Security    | Helmet, CORS, Rate Limiting, HPP, Mongo Sanitize     |

---

## 🔑 API Endpoints

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me

GET    /api/v1/bookings
POST   /api/v1/bookings
GET    /api/v1/bookings/:id
DELETE /api/v1/bookings/:id
PATCH  /api/v1/bookings/:id/status
PATCH  /api/v1/bookings/:id/accept

GET    /api/v1/mechanics?lat=&lng=&radius=
GET    /api/v1/mechanics/:id
POST   /api/v1/mechanics/register
PATCH  /api/v1/mechanics/availability

GET    /api/v1/services
GET    /api/v1/services/:slug

POST   /api/v1/payments/create-order
POST   /api/v1/payments/verify

GET    /api/v1/rewards/my
POST   /api/v1/rewards/redeem

GET    /api/v1/notifications
PATCH  /api/v1/notifications/read-all

GET    /api/v1/subscriptions/plans
POST   /api/v1/subscriptions/subscribe

GET    /api/v1/admin/stats          (admin only)
GET    /api/v1/admin/mechanics/pending
PATCH  /api/v1/admin/mechanics/:id/approve
```

---

## 🔌 Socket.IO Events

| Event                        | Direction        | Description                  |
|------------------------------|------------------|------------------------------|
| `booking:newRequest`         | Server → Mechanic| New booking nearby            |
| `booking:accepted`           | Server → User    | Mechanic accepted             |
| `booking:statusChanged`      | Server → Room    | Status update                 |
| `mechanic:locationUpdated`   | Server → User    | Live mechanic location        |
| `chat:newMessage`            | Server → Room    | In-booking chat               |
| `sos:newAlert`               | Server → Mechanics| Emergency SOS broadcast      |

---

## 📝 Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — Min 32 character random string
- `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` — Razorpay dashboard
- `SMTP_*` — Any SMTP provider (Gmail app password works)

---

*Made with ♥ in India 🇮🇳*
