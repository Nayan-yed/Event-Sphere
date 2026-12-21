# EventSphere — Universal Event Management Platform

**One Platform. Every Event.**

Built for **WeMakeDevs Winter Hacks 2026**, EventSphere is a local-first full-stack event management MVP connecting event organizers and attendees across hackathons, technical conferences, workshops, developer meetups, educational events, corporate events, community gatherings, personal celebrations, and nonprofit events.

---

## Working Local Features

### Attendee Experience
- **Landing Page**: Hero search, live event stats, featured events, upcoming events, 9 event categories, and how-it-works lifecycle.
- **Event Discovery**: Real-time backend search by title/venue/organizer and category filtering with live seat availability (published events only).
- **Event Registration**: Persisted attendee registration with duplicate-email protection and capacity enforcement.
- **Digital QR Tickets**: Screenshot- and print-ready boarding-pass ticket with a QR code containing **only** the opaque unique Registration ID (no PII or secrets).
- **My Tickets Wallet**: View persisted registrations by attendee email or open any ticket by Registration ID.

### Organizer Experience
- **Analytics Dashboard**: Live KPIs (total events, registrations, checked-in attendees, check-in rate) plus interactive Recharts bar and donut visualizations.
- **Event Management (CRUD)**: Create, edit, publish/draft, and delete events with poster image upload (`POST /api/uploads/poster`, validated by magic bytes for PNG, JPEG, GIF, and WEBP) and capacity controls.
- **Attendee Roster**: Search registered attendees per event, track check-in timestamps, and trigger one-click check-in.
- **QR Ticket Check-In**: Live webcam QR scanner (`html5-qrcode`) plus a manual Registration ID fallback with backend validation, invalid-ticket rejection, and duplicate check-in prevention.

---

## Security & Authentication Limitations

- **Demo Role Switcher (UI-Only, Not Authorization)**: The navbar role switcher toggles the UI view and prefilled demo attendee/organizer profile in `localStorage`. It is **not** authentication or authorization.
- **Temporary Shared Organizer Key (Not Production Authentication)**: Organizer-only API endpoints require the `x-organizer-key` HTTP header matching the server-side `ORGANIZER_KEY` environment variable.
  - The server **fails closed**: if `ORGANIZER_KEY` is unset or empty, all organizer-protected endpoints return HTTP `401`.
  - The frontend never embeds `ORGANIZER_KEY` in a `VITE_` environment variable. Instead, it prompts the organizer at runtime, stores the key in browser `sessionStorage`, and clears it automatically on HTTP `401`.
  - **Limitation**: Shared-key authorization is intended only for local MVP demonstration. Production deployments require proper user authentication (e.g., JWT/OAuth2/OIDC or Amazon Cognito) and per-user RBAC.
- **Public Attendee Endpoints**: Attendee registration lookup (`GET /api/registrations?email=` and `GET /api/registrations/:id`) is currently unauthenticated for local demo convenience.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts, `qrcode`, `html5-qrcode`
- **Backend**: Node.js, Express, TypeScript, Zod, Multer
- **Local Storage (Active)**: Atomic JSON file store (`LocalJsonStore`) + local poster file storage (`backend/uploads/`)

---

## Quick Start (Windows 11 / PowerShell)

### Prerequisites
- Node.js 20+ and npm 10+

### 1. Install All Dependencies
```powershell
npm run install:all
```

### 2. Configure `ORGANIZER_KEY`
Set `ORGANIZER_KEY` in your PowerShell session (or copy `.env.example` to `backend/.env` and set `ORGANIZER_KEY` there):
```powershell
$env:ORGANIZER_KEY="my-local-organizer-secret"
```

### 3. Start Frontend & Backend Together
```powershell
npm run dev
```
This launches both services concurrently:
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`

### Alternative: Run Services Separately
```powershell
# Terminal 1 — Backend API (port 4000)
$env:ORGANIZER_KEY="my-local-organizer-secret"
npm run dev:backend

# Terminal 2 — Frontend Vite Dev Server (port 5173)
npm run dev:frontend
```

### Build & Verify
```powershell
# Build backend and frontend
npm run build

# Run automated API verification suite (uses isolated temp DB & uploads)
npm run verify:api
```

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health & active storage provider |
| `GET` | `/api/events` | Public (`published`); Organizer (`draft`/`all`) | List events (`?search=`, `?category=`, `?featured=`, `?status=`) |
| `GET` | `/api/events/:id` | Public (`published`); Organizer (`draft`) | Get event details with live seat counts |
| `POST` | `/api/events` | Organizer (`x-organizer-key`) | Create event (JSON or multipart with poster) |
| `PUT` | `/api/events/:id` | Organizer (`x-organizer-key`) | Update event |
| `DELETE` | `/api/events/:id` | Organizer (`x-organizer-key`) | Delete event and associated registrations |
| `POST` | `/api/uploads/poster` | Organizer (`x-organizer-key`) | Upload event poster image (magic-byte validated) |
| `POST` | `/api/events/:id/register` | Public | Register attendee (prevents duplicates & overbooking) |
| `GET` | `/api/registrations?email=` | Public (MVP) | List registrations for an attendee email |
| `GET` | `/api/registrations/:id` | Public (MVP) | Fetch ticket details by Registration ID |
| `GET` | `/api/organizer/dashboard` | Organizer (`x-organizer-key`) | Organizer KPIs, charts, upcoming events, recent registrations |
| `GET` | `/api/organizer/events/:id/attendees` | Organizer (`x-organizer-key`) | List attendees for an event |
| `POST` | `/api/checkin` | Organizer (`x-organizer-key`) | Validate ticket ID and mark checked in |

---

## Local Functionality vs. Planned AWS Architecture

- **Working Local Implementation**: Runs 100% locally using `LocalJsonStore` (`backend/data/eventsphere-db.json`) and `LocalFileStorageAdapter` (`backend/uploads/`). No AWS credentials are required.
- **Planned AWS Architecture (Not Implemented / Not Deployable Yet)**:
  - The AWS repository and storage classes (`DynamoDbEventRepository.ts`, `DynamoDbRegistrationRepository.ts`, `S3FileStorageAdapter.ts`) are **currently unimplemented stubs** that throw an error if selected.
  - The AWS Lambda entry point (`backend/src/lambda.ts`) is a **placeholder handler that returns HTTP 501**.
  - `infrastructure/aws/template.yaml` and `infrastructure/local/docker-compose.yml` are reference blueprints for future AWS work; the application is **not** currently AWS-integrated or AWS-deployable without implementing those adapters and wiring a Lambda adapter.
- See [docs/architecture.md](docs/architecture.md) for details.
