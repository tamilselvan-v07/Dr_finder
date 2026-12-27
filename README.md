# Dr_finder (MedPulse TN)

A full-stack healthcare outpatient finder, appointment queue, blood bank locator, and WebRTC teleconsultation platform.

## Live Deployment (Free Tier)

| Service | Host | Live URL / Details |
| :--- | :--- | :--- |
| Frontend (`frontend/`) | Netlify | https://dr-finder-tn.netlify.app/ |
| Backend REST API (`backend/`) | Render (Docker, Spring Boot 3.4.5, Java 21) | https://dr-finder-backend.onrender.com/api/v1 |
| Health Check | Render | https://dr-finder-backend.onrender.com/api/v1/health |
| Swagger UI / OpenAPI | Render | https://dr-finder-backend.onrender.com/swagger-ui.html (`302` → `/swagger-ui/index.html`; JSON at `/v3/api-docs`) |
| WebRTC Signaling (`signaling/`) | Render (Docker, Node.js 20) | https://dr-finder-signaling.onrender.com (`wss://dr-finder-signaling.onrender.com`) |
| Database | TiDB Cloud Starter (MySQL-compatible) | AWS Singapore (`ap-southeast-1`), database `medpulse_tn`, `sslMode=REQUIRED` |

> **Deployment Notes**
> - All credentials (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`) are stored only in Render environment variables — never in source control.
> - Render free-tier services spin down after inactivity; the first request after sleep may take 30–60 seconds.
> - `APP_SEED_ENABLED` is set to `false` in `render.yaml`, and `backend/src/main/resources/schema-seed.sql` has not yet been executed on the live TiDB Cloud database (public list endpoints currently return `[]`).

---

## Project Structure

```text
Dr_finder/
├── frontend/
│   ├── config.js               # Runtime API & signaling URL resolver (local vs prod)
│   ├── app.js                  # Shared frontend app logic & API integration
│   ├── styles.css
│   └── *.html                  # 20 portal pages (patient, doctor, nurse, admin, telemed)
├── backend/
│   ├── Dockerfile              # Multi-stage Maven + Eclipse Temurin 21 JRE Alpine image
│   ├── pom.xml                 # Spring Boot 3.4.5, Security, JPA, JWT, MySQL, Springdoc
│   ├── mvnw / mvnw.cmd
│   └── src/
│       ├── main/java/com/medpulse/drfinder/
│       └── main/resources/
│           ├── application.yml
│           └── schema-seed.sql # Optional sample hospitals, blood banks, and doctors
├── signaling/
│   ├── Dockerfile              # Node.js 20 Alpine image (non-root `node` user)
│   ├── package.json
│   └── telemed_signaling_server.js  # JWT-protected WebRTC WebSocket signaling server
├── netlify.toml                # Netlify publish dir (`frontend`) & security headers
├── render.yaml                 # Render Blueprint for backend & signaling services
├── .env.example                # Environment variable template (no real secrets)
├── .gitignore
└── README.md
```

## Service URLs & Ports

| Service | Folder | Local Default | Production |
| :--- | :--- | :--- | :--- |
| Backend REST API | `backend/` | `http://localhost:8080/api/v1` | `https://dr-finder-backend.onrender.com/api/v1` |
| WebRTC Signaling | `signaling/` | `ws://localhost:8081` | `wss://dr-finder-signaling.onrender.com` |
| Frontend Web App | `frontend/` | Static server (e.g. `http://localhost:5500`) | `https://dr-finder-tn.netlify.app/` |

---

## Quick Start (Local Development)

### 1. Database (MySQL 8+)

Ensure MySQL 8+ is running locally on `localhost:3306`. The backend creates tables automatically via Hibernate (`ddl-auto: update`).

Optionally load sample hospitals, blood bank stock, and doctors (run **once** against empty tables, as `schema-seed.sql` uses plain `INSERT INTO` statements; in bash or `cmd.exe`, not PowerShell `<` redirection, or paste into the TiDB Cloud SQL Editor):

```bash
mysql -u root -p < backend/src/main/resources/schema-seed.sql
```

### 2. Backend (Spring Boot REST API — Port `8080`)

Requires JDK 21+ (Maven Wrapper downloads Maven 3.9.9 automatically on first run).

**Windows PowerShell:**

```powershell
cd backend
$env:JWT_SECRET="REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_BYTES_LONG"
$env:DB_PASSWORD="YOUR_MYSQL_ROOT_PASSWORD"
$env:APP_SEED_ENABLED="true"
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
cd backend
chmod +x mvnw
export JWT_SECRET="REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_BYTES_LONG"
export DB_PASSWORD="YOUR_MYSQL_ROOT_PASSWORD"
export APP_SEED_ENABLED="true"
./mvnw spring-boot:run
```

### 3. Frontend (Static Web App)

Open `frontend/index.html` with VS Code **Live Server** (port `5500`), or serve with a static HTTP server:

```powershell
cd frontend
npx --yes serve -l 5500 .
```

Every HTML page loads `frontend/config.js` before `frontend/app.js`. On `localhost`, `127.0.0.1`, or `file:`, `config.js` automatically points to `http://localhost:8080/api/v1` and `ws://localhost:8081`. On any other host (such as Netlify), it targets the deployed Render HTTPS/WSS URLs. When the backend is unreachable, parts of the frontend fall back to local demo mode.

### 4. WebRTC Signaling Server (Node.js 20 — Port `8081`)

Required only when testing live peer-to-peer teleconsultation video rooms:

```powershell
cd signaling
npm ci
$env:JWT_SECRET="SAME_SECRET_AS_BACKEND_AT_LEAST_32_BYTES_LONG"
npm start
```

- HTTP health check: `http://localhost:8081/`
- WebSocket connections require a valid HS256 JWT (via `Authorization: Bearer <token>` or `?token=<jwt>`) signed with the **same** `JWT_SECRET` as the backend, and an origin listed in `ALLOWED_ORIGINS` (when an `Origin` header is present).

---

## Environment Variables

See `.env.example` for a copyable template.

### Backend (`backend/`)

| Variable | Default (`application.yml`) | Purpose |
| :--- | :--- | :--- |
| `SERVER_PORT` | `8080` | Spring Boot HTTP port (Docker entrypoint also honors Render's `PORT`) |
| `DB_URL` | `jdbc:mysql://localhost:3306/medpulse_tn?...` | MySQL/TiDB JDBC URL (use `sslMode=REQUIRED` in cloud) |
| `DB_USERNAME` | `root` | Database username |
| `DB_PASSWORD` | *(empty)* | Database password |
| `JPA_DDL_AUTO` | `update` | Hibernate schema strategy |
| `JWT_SECRET` | **Required** (no default) | HS256 signing secret (minimum 32 bytes; shared with `signaling/`) |
| `JWT_EXPIRATION_MS` | `86400000` | Token lifetime in milliseconds (24h default) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:*,http://127.0.0.1:*` | Comma-separated allowed origin patterns (`*` and `null` are stripped; exposes `X-Total-Count`, `X-Page`, `X-Page-Size` once local CORS fix is deployed) |
| `APP_SEED_ENABLED` | `false` | Set `true` only in local dev to seed demo accounts when `users` is empty |

### Signaling (`signaling/`)

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `8081` | HTTP health & WebSocket listen port |
| `JWT_SECRET` | **Required** (no default) | Same HS256 secret as backend (min 32 bytes); process exits if invalid |
| `ALLOWED_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080,http://127.0.0.1:8080` | Comma-separated exact browser origins allowed to upgrade to WebSocket |

### Default Local Dev Login Accounts (`APP_SEED_ENABLED=true` Only)

When `APP_SEED_ENABLED=true` and the `users` table is empty, `DataInitializer` creates:

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@medpulse.tn.gov.in` | `Admin@123` |
| Doctor (`D1001`) | `doctor@medpulse.tn.gov.in` | `Doctor@123` |
| Nurse | `nurse@medpulse.tn.gov.in` | `Nurse@123` |
| Patient | `patient@example.com` | `Patient@123` |

> Keep `APP_SEED_ENABLED=false` in public deployments and provision production accounts securely.

---

## REST API Overview (`/api/v1`)

Interactive docs: `/swagger-ui.html` (redirects `302` → `/swagger-ui/index.html`; OpenAPI 3.1 JSON at `/v3/api-docs`).

| Area | Endpoint | Auth / Role |
| :--- | :--- | :--- |
| Health | `GET /health` | Public |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` | Public (`logout` revokes active JWTs when authenticated) |
| Auth Profile | `GET /auth/me` | Authenticated |
| Doctors | `GET /doctors`, `GET /doctors/{docCode}` | Public (supports `district`, `department`, `status`, `page`, `size`; returns `X-Total-Count`, `X-Page`, `X-Page-Size`) |
| Doctor Applications | `POST /doctors/applications` | Public |
| Doctor Status | `PATCH /doctors/{docCode}/status` | `DOCTOR` (own `docCode`), `NURSE`, `ADMIN` |
| Facilities | `GET /facilities/hospitals`, `GET /facilities/blood-banks` | Public (`hospitals` supports `district`, `page`, `size` + pagination headers) |
| Blood Bank Stock | `PATCH /facilities/blood-banks/{id}/units` | `NURSE`, `ADMIN` |
| Appointments | `POST /appointments`, `GET /appointments/my`, `PATCH /appointments/{id}/reschedule` | `PATIENT`, `DOCTOR`, `NURSE`, `ADMIN` |
| OPD Queue | `GET /appointments/queue`, `PATCH /appointments/{id}/status` | `DOCTOR` (own `docCode`), `NURSE`, `ADMIN` |
| Telemedicine | `GET /telemedicine/health`, `GET /telemedicine/consultations` | Authenticated (consultations currently returns placeholder `[]`) |
| Telemedicine Rx | `POST /telemedicine/prescriptions` | `DOCTOR`, `ADMIN` (returns HTTP `501`, error `PRESCRIPTION_STORAGE_NOT_CONFIGURED`) |
| Phone OTP Recovery | `POST /appointments/recovery-otp`, `POST /appointments/lookup` | Authenticated (returns HTTP `501`, error `OTP_NOT_CONFIGURED` until SMS gateway is configured) |
| Admin | `GET /admin/applications`, `PATCH /admin/applications/{id}/review`, `GET /admin/users` (paginated), `GET /admin/summary`, `POST /admin/doctors`, `POST /admin/{role}/{identifier}/reset-password` | `ADMIN` (`{role}` accepts `admin(s)`, `doctor(s)`, `nurse(s)`, `patient(s)`) |

---

## Testing & Verification

### Backend Unit Tests

```powershell
cd backend
.\mvnw.cmd test
```

Runs 17 JUnit 5 unit tests covering JWT generation/revocation, secret validation, appointment creation/IDOR/status transitions, validation rules, exception handling, admin RBAC/account flows, pagination overflow protection, telemedicine prescription null validation, and CORS exposed headers (using mocked repositories).

### Browser JS & Signaling Syntax Checks

Use Node's `vm.Script` to validate browser scripts strictly as classic scripts (unlike `node --check`, which wraps code in CommonJS and permits top-level `return`):

```powershell
@'
const fs = require('fs');
const vm = require('vm');
for (const f of ['frontend/config.js', 'frontend/app.js', 'signaling/telemed_signaling_server.js']) {
  new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f });
  console.log('OK:', f);
}
'@ | node -
```

### Live Smoke Checks

```powershell
Invoke-RestMethod "https://dr-finder-backend.onrender.com/api/v1/health"
Invoke-RestMethod "https://dr-finder-signaling.onrender.com/"
Invoke-WebRequest "https://dr-finder-tn.netlify.app/config.js" -Method HEAD -UseBasicParsing | Select-Object -ExpandProperty Headers
```

---

## Cloud Deployment (Netlify + Render + TiDB Cloud)

1. **Database**: Provision a TiDB Cloud Starter (or Aiven Free MySQL) instance and note its JDBC URL with `sslMode=REQUIRED`, username, and password. Optionally run `backend/src/main/resources/schema-seed.sql` once against `medpulse_tn` to populate sample hospitals, blood banks, and doctors.
2. **Backend & Signaling**: Deploy `render.yaml` on Render as a **Blueprint** (Docker, Free plan). Supply `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, a shared random 32+ byte `JWT_SECRET`, `CORS_ALLOWED_ORIGINS` (e.g. `https://dr-finder-tn.netlify.app`), and `ALLOWED_ORIGINS` (exact Netlify origin).
3. **Frontend**: Connect the repo to Netlify (auto-reads `netlify.toml`, publishes `frontend/`, adds security headers and `Cache-Control: no-cache, must-revalidate` for `/config.js`). Confirm `frontend/config.js` points to your live Render HTTPS/WSS URLs.

## Known Limitations

- Free-tier Render services cold-start after inactivity.
- Live Render services remain on the last pushed commit (`cf40539`) until local fixes (pagination overflow fix, CORS `Access-Control-Expose-Headers`, `TelemedicineController` null `appointmentId` validation, `DataInitializer` default `:false`, and frontend label/error message cleanups) are committed, pushed, and redeployed.
- SMS OTP recovery (`/appointments/recovery-otp`, `/appointments/lookup` → `501 OTP_NOT_CONFIGURED`) and digital prescription persistence (`/telemedicine/prescriptions` → `501 PRESCRIPTION_STORAGE_NOT_CONFIGURED`) are intentionally disabled until external providers/storage are configured.
- `GET /api/v1/telemedicine/consultations` is currently a placeholder returning an empty list.
- `teleconsultationService` in `frontend/app.js` still issues legacy `?action=...` requests against `/api/v1/telemedicine` (not implemented on Spring Boot) and falls back to `localStorage`; `window.MEDPULSE_ENV` is also unset in `frontend/config.js`, causing `telemedWebRTCAdapter` to default to `'production'` while `teleconsultationService` checks `=== 'production'`.
- `signaling/telemed_signaling_server.js` validates HS256 JWTs statelessly and does **not** check `tokenVersion` (`tv`), so revoked/logged-out JWTs remain usable on the signaling server until `exp`.
- `backend/src/main/resources/schema-seed.sql` is not idempotent (plain `INSERT INTO`); run it only once on empty tables.

## Git History

- A pre-cleanup legacy snapshot is preserved on the local `backup/pre-cleanup` branch.
