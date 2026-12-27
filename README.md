# Dr_finder (MedPulse TN)

A full-stack healthcare outpatient finder, appointment queue, blood bank locator, and teleconsultation platform.

## Project Structure

```text
Dr_finder/
├── frontend/     # HTML / CSS / JS web app (patient, doctor, nurse, admin portals)
├── backend/      # Java Spring Boot 3 REST API (JWT + Security + JPA + MySQL + Swagger)
├── signaling/    # Optional Node.js JWT-protected WebRTC signaling server
├── .env.example
├── .gitignore
└── README.md
```

## Service Ports

| Service | Folder | Default URL / Port |
| :--- | :--- | :--- |
| Backend REST API | `backend/` | `http://localhost:8080/api/v1` |
| WebRTC Signaling (optional) | `signaling/` | `ws://localhost:8081` |
| Frontend Web App | `frontend/` | Static server (e.g. `http://localhost:5500`) |

---

## Quick Start (Local Development)

### 1. Database (MySQL)

Ensure MySQL 8+ is running locally on `localhost:3306`. The backend creates the `medpulse_tn` database and tables automatically via Hibernate (`ddl-auto: update`).

Optionally load sample hospitals, blood bank stock, and doctors:

```bash
mysql -u root -p < backend/src/main/resources/schema-seed.sql
```

### 2. Backend (Spring Boot REST API — Port `8080`)

Requires JDK 21+ (Maven Wrapper downloads Maven 3.9.9 automatically on first run).

```powershell
cd backend
$env:JWT_SECRET="REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_BYTES_LONG"
$env:DB_PASSWORD="YOUR_MYSQL_ROOT_PASSWORD"
$env:APP_SEED_ENABLED="true"
.\mvnw.cmd spring-boot:run
```

On macOS/Linux:

```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

#### Environment Variables (Optional)

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `SERVER_PORT` | `8080` | Spring Boot HTTP port |
| `DB_URL` | `jdbc:mysql://localhost:3306/medpulse_tn?...` | MySQL JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `JWT_SECRET` | **Required** (no default) | HS256 signing secret (min 32 bytes; shared with `signaling/`) |
| `APP_SEED_ENABLED` | `false` | Set `true` in local dev to seed default accounts when `users` table is empty |

#### Default Dev Login Accounts (Seeded Automatically on Empty DB)

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@medpulse.tn.gov.in` | `Admin@123` |
| Doctor (`D1001`) | `doctor@medpulse.tn.gov.in` | `Doctor@123` |
| Nurse | `nurse@medpulse.tn.gov.in` | `Nurse@123` |
| Patient | `patient@example.com` | `Patient@123` |

> Change or disable default seeding (`APP_SEED_ENABLED=false`) before any public deployment.

#### Key REST Endpoints (`/api/v1`)

- **Interactive API Docs (Swagger UI):** `http://localhost:8080/swagger-ui.html` (OpenAPI JSON: `/v3/api-docs`)
- **Health:** `GET /health`
- **Auth & RBAC:** `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Doctors & Availability:** `GET /doctors`, `GET /doctors/{docCode}`, `PATCH /doctors/{docCode}/status`, `POST /doctors/applications`
- **Appointments & Queue:** `POST /appointments`, `GET /appointments/my`, `GET /appointments/queue`, `PATCH /appointments/{id}/status`, `PATCH /appointments/{id}/reschedule`
- **Blood Bank & Facilities:** `GET /facilities/hospitals`, `GET /facilities/blood-banks`, `PATCH /facilities/blood-banks/{id}/units`
- **Admin (`ADMIN` role):** `GET /admin/applications`, `PATCH /admin/applications/{id}/review`, `GET /admin/users`, `GET /admin/summary`, `POST /admin/doctors`, `POST /admin/{role}/{identifier}/reset-password`

### 3. Frontend (Static Web App)

Open `frontend/index.html` with VS Code **Live Server** (port `5500`), or serve with any static HTTP server:

```powershell
cd frontend
npx --yes serve -l 5500 .
```

The frontend targets `API_BASE = "http://localhost:8080/api/v1"` by default and falls back cleanly to `localStorage` demo mode when the backend is offline.

### 4. Optional WebRTC Signaling Server (Port `8081`)

Only needed when testing live peer-to-peer teleconsultation video rooms:

```powershell
cd signaling
$env:JWT_SECRET="SAME_SECRET_AS_BACKEND_AT_LEAST_32_BYTES_LONG"
npm start
```

Health check: `http://localhost:8081`

---

## Testing & Verification

```powershell
# Backend unit tests
cd backend
.\mvnw.cmd test

# Frontend & signaling JS syntax checks
node --check frontend/app.js
node --check signaling/telemed_signaling_server.js
```

## Free Cloud Deployment

| Service | Free Host | Config File |
| :--- | :--- | :--- |
| Frontend (`frontend/`) | Netlify (or Vercel / GitHub Pages) | `netlify.toml` + `frontend/config.js` |
| Backend (`backend/`) | Render (Docker, Free plan) | `backend/Dockerfile` + `render.yaml` |
| Signaling (`signaling/`, optional) | Render (Docker, Free plan) | `signaling/Dockerfile` + `render.yaml` |
| MySQL Database | Aiven Free MySQL (or TiDB Cloud Serverless) | Set `DB_URL` with `sslMode=REQUIRED` |

Steps:
1. Create a free MySQL database on Aiven/TiDB and copy its JDBC URL (`sslMode=REQUIRED`), user, and password.
2. Deploy `render.yaml` on Render as a **Blueprint**; supply `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, a random 32+ byte `JWT_SECRET` (same value for backend & signaling), `CORS_ALLOWED_ORIGINS`, and `ALLOWED_ORIGINS`.
3. Update the two live Render URLs inside `frontend/config.js` and commit.
4. Connect the repo to Netlify (auto-reads `netlify.toml`, publishes `frontend/`).

## Git History

- Pre-cleanup legacy snapshot (PHP, mock Laravel, Android wrappers, spreadsheet data) is preserved on branch `backup/pre-cleanup`.
