# Drone Mission Planner

Tactical 3D drone fleet and flight mission planning platform inspired by DJI FlightHub 2. Built for drone operators and commanders to plan altitude-aware flight paths on satellite imagery and track hardware checkouts.

[![Live Production](https://img.shields.io/badge/Live%20Demo-drone--planner--fly.khoacao.dev-2563eb?style=flat-square&logo=google-chrome&logoColor=white)](https://drone-planner-fly.khoacao.dev)
[![AWS Serverless](https://img.shields.io/badge/AWS-Lambda%20%7C%20CloudFront%20%7C%20S3-f97316?style=flat-square&logo=amazon-aws&logoColor=white)](https://aws.amazon.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-059669.svg?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/React-19.0-0284c7.svg?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Deck.gl](https://img.shields.io/badge/Deck.gl-9.4-4f46e5.svg?style=flat-square)](https://deck.gl)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL%2015-334155.svg?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech)

---

## Live Demo & Documentation

* **Web Application:** [https://drone-planner-fly.khoacao.dev](https://drone-planner-fly.khoacao.dev)
* **API Documentation:** [AWS Lambda Swagger UI](https://kw5exndjprl5kdbr5o4myzcduy0evvky.lambda-url.us-west-1.on.aws/docs)
* **Deployment Guide:** [FULLSTACK_AWS_DEPLOYMENT_GUIDE.md](./FULLSTACK_AWS_DEPLOYMENT_GUIDE.md)

---

## Features

### 3D Map Mission Planning
* **Deck.gl WebGL Layers over Mapbox Satellite:**
  * **Altitude Drop-Lines (`LineLayer`):** Vertical gold lines connecting ground zero `[lng, lat, 0]` to flight altitude `[lng, lat, alt]`.
  * **3D Flight Path (`PathLayer`):** Cyan vector trajectory connecting planned waypoints.
  * **Mission Perimeter (`PolygonLayer`):** Semi-transparent cyan fill enclosing the survey zone (rendered with $\ge$ 3 waypoints).
  * **Target Markers (`ScatterplotLayer`):** Elevated coordinate spheres for precision inspection.
* **3D Viewport Controls:** Pitch tilt up to 55° and 360° bearing rotation for terrain and elevation review.

### Fleet Management & Hardware Tracking
* **Hardware Checkout Workflow:** Operators pick up (`AVAILABLE` $\to$ `IN_MISSION`) and return drones with recorded timestamps.
* **Search & Filters:** Real-time search across drone name, model, and serial number, with tab filters (`All`, `Available`, `In Mission`, `Maintenance`) and pagination.
* **Inventory Seed:** 15 pre-seeded tactical drones across 5 airframe types (Tactical, Recon, Cargo, Interceptor, Thermal).

### Automated Flight Telemetry
* **Distance Calculation:** Spherical geodesic distance in meters and kilometers (`calculateDistanceMeters`).
* **Dynamic ETA:** Estimated flight time calculated from waypoint distance and cruising speed (`calculateETAduration`).
* **Surface Area:** Operational perimeter area calculated using the Shoelace formula in $m^2$ and $km^2$ (`calculatePolygonArea`).
* **Survey Grid Generator:** Automatic lawnmower sweep trajectory generation for perimeter scanning missions.

### Role-Based Access Control (RBAC) & Security
* **Commander (Admin):** Full permissions to create routes, assign drones and pilots, set flight parameters, and delete records.
* **Pilot (Operator):** Read-only interface restricted strictly to assigned missions (`assigned_to_id == current_user.id`).
* **IDOR Prevention:** Direct access to `/missions/{id}` verifies record ownership at the SQL query level, returning `403 Forbidden` for unauthorized requests.
* **Dual-Token Authentication:** 15-minute access tokens paired with 7-day secure `HttpOnly` SameSite refresh cookies for silent session recovery on page reload.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Deck.gl v9, Mapbox GL v3, Zustand, Axios |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy 2.0, Pydantic V2, Mangum (ASGI adapter) |
| **Database** | PostgreSQL 15 (JSONB waypoint storage, Neon serverless pooler) |
| **Cloud (AWS)** | CloudFront (CDN), S3 (Static Hosting), Lambda (Serverless Container), ECR, ACM (SSL) |

---

## Cloud Architecture

```
[ Browser Client ]
       │
       ├────────► Static Assets (HTML / JS / CSS)
       │          ▼
       │      [ Amazon CloudFront CDN ]
       │          │
       │          ▼
       │      [ Amazon S3 Bucket ]
       │
       └────────► REST API Calls (Bearer Token + HttpOnly Cookie)
                  ▼
              [ AWS Lambda Function URL ]
                  │
                  ▼
              [ Docker Container (FastAPI + Mangum) ]
                  │
                  ▼ (SSL Connection)
              [ Neon PostgreSQL 15 ]
```

* **Infrastructure Cost:** $0.00/month (Runs entirely within AWS Always-Free allowances and Neon free tier).

---

## Local Setup

### Prerequisites
* Docker and Docker Compose
* Node.js 18+ and npm
* Mapbox public token

### 1. Clone & Configure Environment

```bash
git clone https://github.com/khoacao0601/flyby-robotic-mission-planner.git
cd flyby-robotic-mission-planner
```

Frontend environment (`frontend/.env`):
```bash
VITE_MAPBOX_TOKEN=your_mapbox_public_token
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Root environment (`.env`, optional for local postgres overrides):
```bash
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password123
POSTGRES_DB=flyby_db
```

### 2. Start Backend & Database

```bash
docker compose up -d --build
```

* Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
* Health check: [http://localhost:8000/](http://localhost:8000/)

### 3. Seed Demo Data

Seeds demo accounts (Admin, Pilot 1, Pilot 2) and 15 drone airframes:
```bash
docker exec flyby_robotics_backend python seed.py
```

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@flyby.com` | `admin123` | Full access: Plan missions, delete records, manage fleet |
| **Pilot 1** | `pilot1@flyby.com` | `pilot123` | Read-only: Scoped strictly to Pilot 1 missions and checkouts |
| **Pilot 2** | `pilot2@flyby.com` | `pilot123` | Read-only: Scoped strictly to Pilot 2 missions and checkouts |

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Verification & Walkthrough

1. **3D Mission Planning (Admin):**
   * Select **Admin** on the header bar.
   * In the left panel, set Mission Name, Speed (`15 m/s`), and Altitude (`100 m`).
   * Assign to `Pilot 1 (pilot1@flyby.com)`.
   * Click 3+ points on the map: notice the gold vertical drop-lines, cyan perimeter, and real-time distance/area/ETA calculations.
   * Click **Save Mission**.

2. **Fleet Management:**
   * Open the **Fleet** tab in the header.
   * Search by serial number (`FB-AL-001`) or filter by status tabs.
   * Click **Pick Up** on an available drone to transition its state to `IN_MISSION`.
   * Click **Release** to return it to `AVAILABLE`.

3. **Multi-Tenant Isolation:**
   * Switch to **Pilot 1**: Notice the planning form is hidden (read-only mode), and only Pilot 1's missions appear in the catalog.
   * Switch to **Pilot 2**: Notice Pilot 1's mission is completely inaccessible at both UI and API levels.

---

## API Reference

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Public | Authenticates credentials, returns access token, sets HttpOnly refresh cookie |
| `POST` | `/api/v1/auth/refresh`| Public | Issues new access token via valid HttpOnly refresh cookie |
| `POST` | `/api/v1/auth/logout` | Authenticated | Clears refresh cookie and ends session |

### Missions (`/api/v1/missions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/missions` | Authenticated | Lists missions filtered by role (Admin sees all, Pilot sees assigned) |
| `POST` | `/api/v1/missions` | Admin | Creates a mission with waypoints, speed, altitude, and drone link |
| `GET` | `/api/v1/missions/{id}` | Authenticated | Retrieves single mission details with IDOR validation |
| `DELETE` | `/api/v1/missions/{id}` | Admin | Deletes a mission record |

### Drones (`/api/v1/drones`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/drones` | Authenticated | Lists all drones with status, model, and active operator metadata |
| `GET` | `/api/v1/drones/{id}` | Authenticated | Retrieves details for a specific drone |
| `POST` | `/api/v1/drones/{id}/pickup` | Authenticated | Checks out a drone (`AVAILABLE` $\to$ `IN_MISSION`) |
| `POST` | `/api/v1/drones/{id}/release`| Authenticated | Returns a drone (`IN_MISSION` $\to$ `AVAILABLE`) |
| `PATCH`| `/api/v1/drones/{id}/maintenance` | Admin | Toggles drone maintenance status |

---

## Architectural Decisions

* **Deck.gl over Game Engines:** Uses Deck.gl v9 WebGL overlay layers directly on top of Mapbox satellite tiles. This delivers 60 FPS 3D route rendering without the memory overhead and asset loading times of Unity, Unreal, or Three.js scene graphs.
* **JSONB for Waypoint Storage:** Storing flight waypoints as a PostgreSQL `JSONB` array allows variable-length coordinate sets `[{lat, lng, alt}]` in a single query, avoiding join complexity across thousands of coordinate rows.
* **Decoupled 3-Tier Backend:** Routers in `api/` handle HTTP validation, `services/` encapsulates business logic and authorization, and `crud/` executes SQLAlchemy 2.0 typed queries.
* **IDOR Prevention at the Query Level:** Instead of filtering records in memory after fetching, pilot queries include `assigned_to_id == current_user.id` directly in the SQL `WHERE` clause.

---

## License
Copyright (c) 2026 Khoa Cao. All rights reserved.
