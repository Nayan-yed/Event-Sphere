# EventSphere — Universal Event Management Platform

**One Platform. Every Event.**

Built for **WeMakeDevs Winter Hacks 2026**, EventSphere is a full-stack universal event management platform connecting event organizers and attendees across hackathons, technical conferences, workshops, developer meetups, educational events, corporate events, community gatherings, personal celebrations, and nonprofit events.

---

## Features

### Attendee Experience
- **Landing Page**: Hero search, live event stats, featured events, upcoming events, 9 event categories, and how-it-works lifecycle.
- **Event Discovery**: Real-time backend search by title/venue/organizer and category filtering with live seat availability.
- **Event Registration**: Persisted attendee registration with duplicate-email protection and capacity enforcement.
- **Digital QR Tickets**: Screenshot- and print-ready boarding-pass ticket with a QR code containing **only** the opaque unique Registration ID (no PII or secrets).
- **My Tickets Wallet**: View all persisted registrations by attendee email or open any ticket by Registration ID.

### Organizer Experience
- **Analytics Dashboard**: Live KPIs (total events, registrations, checked-in attendees, check-in rate) plus interactive Recharts bar and donut visualizations.
- **Event Management (CRUD)**: Create, edit, publish/draft, and delete events with real poster image upload (`POST /api/uploads/poster`) and capacity controls.
- **Attendee Roster**: Search registered attendees per event, track check-in timestamps, and trigger one-click check-in.
- **QR Ticket Check-In**: Live webcam QR scanner (`html5-qrcode`) plus a manual Registration ID fallback with instant backend validation, invalid-ticket rejection, and duplicate check-in prevention.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts, `qrcode`, `html5-qrcode`
- **Backend**: Node.js, Express, TypeScript, Zod, Multer
- **Local Storage**: Atomic JSON database (`LocalJsonStore`) + local poster file storage (`backend/uploads/`)
- **AWS Readiness (Prepared, Not Deployed)**: Repository & file-storage interfaces with DynamoDB/S3 adapter shells, Lambda entry point (`backend/src/lambda.ts`), and SAM template (`infrastructure/aws/template.yaml`).

---

## Quick Start (Windows 11 / PowerShell)

### Prerequisites
- Node.js 20+ and npm 10+

### 1. Install All Dependencies
```powershell
npm run install:all
```

### 2. Start Frontend & Backend Together (Recommended)
```powershell
npm run dev
```
This launches both services concurrently:
- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`

### Alternative: Run Services Separately
```powershell
# Terminal 1 — Backend API (port 4000)
npm run dev:backend

# Terminal 2 — Frontend Vite Dev Server (port 5173)
npm run dev:frontend
```

### Build for Production
```powershell
npm run build
```

---

## Demo Authentication (Non-Production)

EventSphere includes a clearly labeled **Demo Mode (Non-Production)** role switcher in the top navigation bar:
- **Attendee Demo Profile**: `Alex Rivera` (`alex.rivera@example.com`) — pre-seeded with tickets including `EVT-DEMO-1001` and `EVT-DEMO-2001`.
- **Organizer Demo Profile**: `EventSphere Host` (`organizer@eventsphere.demo`).
- Click the role pill in the navbar at any time to switch roles or customize the demo name/email.

### Quick Demo Flow for Judges
1. Open `http://localhost:5173` and explore Featured Events & Categories.
2. Open any event (e.g. **WeMakeDevs Winter Hacks 2026**), register with a new name & email, and click **View Digital QR Ticket**.
3. Copy the generated Registration ID (e.g. `EVT-XXXX-XXXX`).
4. Click **QR Check-in** in the navbar, scan the QR code or paste the Registration ID into the Manual Fallback field, and click **Validate & Check In**.
5. Submit the same ID a second time to verify duplicate check-in blocking.
6. Visit **Organizer** to see the updated registration counts, check-in rate, and charts.
7. Visit **Manage Events** → **Create New Event** to publish a new event with a poster upload.

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health & active storage provider |
| `GET` | `/api/events` | List events (`?search=`, `?category=`, `?featured=`, `?status=`) |
| `GET` | `/api/events/:id` | Get event details with live seat counts |
| `POST` | `/api/events` | Create event (JSON or multipart with poster) |
| `PUT` | `/api/events/:id` | Update event |
| `DELETE` | `/api/events/:id` | Delete event and associated registrations |
| `POST` | `/api/uploads/poster` | Upload event poster image |
| `POST` | `/api/events/:id/register` | Register attendee (prevents duplicates & overbooking) |
| `GET` | `/api/registrations?email=` | List registrations for an attendee email |
| `GET` | `/api/registrations/:id` | Fetch ticket details by Registration ID |
| `GET` | `/api/organizer/dashboard` | Organizer KPIs, charts, upcoming events, recent registrations |
| `GET` | `/api/organizer/events/:id/attendees` | List attendees for an event |
| `POST` | `/api/checkin` | Validate ticket ID and mark checked in |

---

## AWS Readiness Status

- **Local Mode (Active)**: Runs completely locally with zero AWS credentials (`STORAGE_PROVIDER=local`, `FILE_STORAGE_PROVIDER=local`).
- **AWS Adapters (Prepared, Not Deployed)**:
  - `backend/src/repositories/aws/DynamoDbEventRepository.ts`
  - `backend/src/repositories/aws/DynamoDbRegistrationRepository.ts`
  - `backend/src/repositories/aws/S3FileStorageAdapter.ts`
  - `backend/src/lambda.ts`
  - `infrastructure/aws/template.yaml`
  - Optional local DynamoDB Docker Compose: `infrastructure/local/docker-compose.yml`
- See [docs/architecture.md](docs/architecture.md) for the full architecture diagram and AWS migration guide.
