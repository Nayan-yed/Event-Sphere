# EventSphere

**One Platform. Every Event.**

*A unified event management platform for discovering, organizing, and managing events — built for WeMakeDevs Winter Hacks 2026.*

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3.24-3E67B1)
![Status](https://img.shields.io/badge/Status-Local_MVP_(AWS_Planned)-10B981)

---

## Table of Contents

1. [Overview](#overview)
2. [Problem Statement](#problem-statement)
3. [Our Solution](#our-solution)
4. [Target Users & Use Cases](#target-users--use-cases)
5. [Attendee Features](#attendee-features)
6. [Organizer Features](#organizer-features)
7. [Complete Feature Breakdown](#complete-feature-breakdown)
8. [Technology Stack](#technology-stack)
9. [System Architecture](#system-architecture)
10. [Frontend Architecture](#frontend-architecture)
11. [Backend Layered Architecture](#backend-layered-architecture)
12. [Event Creation Workflow](#event-creation-workflow)
13. [Event Registration & Ticket Generation Workflow](#event-registration--ticket-generation-workflow)
14. [QR-Based Check-In Workflow](#qr-based-check-in-workflow)
15. [API Documentation](#api-documentation)
16. [Data Persistence & Storage Design](#data-persistence--storage-design)
17. [Security Considerations & Current Limitations](#security-considerations--current-limitations)
18. [Current AWS Readiness](#current-aws-readiness)
19. [Proposed Future AWS Architecture](#proposed-future-aws-architecture)
20. [Installation & Setup](#installation--setup)
21. [Environment Variable Configuration](#environment-variable-configuration)
22. [Running Frontend & Backend](#running-frontend--backend)
23. [Build & Verification Commands](#build--verification-commands)
24. [Repository Folder Structure](#repository-folder-structure)
25. [Testing Information](#testing-information)
26. [Future Improvements](#future-improvements)
27. [Project Screenshots](#project-screenshots)
28. [License](#license)

---

## Overview

**EventSphere** is a local-first, full-stack event management platform that unifies event publishing, public discovery, capacity-guarded attendee registration, digital QR ticketing, live check-in validation, and organizer analytics in a single web application.

It is structured with a modular React + TypeScript frontend and a layered Node.js + Express + TypeScript REST API backed by repository and file-storage interfaces. Today, the application runs completely locally without cloud credentials, while keeping storage and serverless boundaries cleanly separated for future cloud migration.

---

## Problem Statement

Event organizers routinely stitch together disconnected tools across the event lifecycle:

- One platform or static site to publish event details and posters.
- A separate form tool to collect registrations (often lacking real-time capacity or duplicate enforcement).
- Spreadsheets to manage attendee lists and manually verify entry at the door.
- No unified view connecting registrations, check-ins, and event performance.

This fragmentation creates overbooking risks, slow venue check-ins, inconsistent attendee records, and unnecessary operational overhead.

---

## Our Solution

EventSphere consolidates the full event lifecycle into one centralized application:

- **Single source of truth** for event metadata, seat capacity, registrations, and check-in state.
- **Server-side enforcement** of duplicate registration prevention, capacity limits, draft-event privacy, and duplicate check-in blocking.
- **Privacy-conscious digital QR tickets** whose QR payload encodes only an opaque registration ID (never attendee PII or organizer secrets).
- **Live gate check-in** via webcam QR scanning (`html5-qrcode`) with a manual Registration ID fallback.
- **Real-time organizer analytics** powered by backend aggregation and interactive Recharts visualizations.

---

## Target Users & Use Cases

EventSphere supports 9 built-in event categories:

| Category | Example Use Cases |
| --- | --- |
| **Hackathon** | 48-hour coding competitions, judge demos, team check-ins |
| **Technical Conference** | Multi-track developer summits, keynote capacity management |
| **Workshop** | Hands-on labs with strict seat limits |
| **Developer Meetup** | Monthly community talks and networking nights |
| **Educational** | University symposia, lectures, and student seminars |
| **Corporate** | Internal town halls, product launches, and offsites |
| **Community Gathering** | Local clubs, maker faires, and neighborhood events |
| **Personal Celebration** | Private RSVP tracking and guest check-in |
| **Nonprofit** | Civic tech days, fundraisers, and volunteer coordination |

---

## Attendee Features

- **Landing Page (`/`)**: Hero search bar, live event/ticket/capacity counters, featured events spotlight, 9 category shortcuts, upcoming schedule, and lifecycle overview.
- **Event Discovery (`/events`)**: Live backend search (by title, description, organizer, venue, or location), category filter pills, and real-time seat availability indicators.
- **Event Details & Registration (`/events/:id`)**: Full poster hero, schedule, venue, capacity progress bar, organizer contact, and instant registration form with duplicate and sold-out protection.
- **My Tickets Wallet (`/tickets`)**: Lookup persisted registrations by attendee email or jump directly to any ticket by Registration ID.
- **Digital QR Ticket (`/tickets/:id`)**: Boarding-pass layout suitable for screenshots or printing, featuring a QR code (`qrcode`) encoding only the opaque Registration ID, copy-ID button, QR PNG download, and live check-in status badge.

---

## Organizer Features

- **Organizer Access Modal**: Clean access-key dialog backed by server-side `x-organizer-key` validation with loading, incorrect-key, and success states.
- **Analytics Dashboard (`/organizer`)**: Live KPI cards (Total Events, Total Registrations, Checked-In Attendees, Check-In Rate), Recharts BarChart (Registrations vs. Check-Ins per event), Recharts PieChart (Registrations by Category), upcoming events summary, and recent registrations feed.
- **Event Management (`/organizer/events`)**: View all published and draft events, filter by keyword, inspect attendee counts, edit, or delete events with confirmation.
- **Create & Edit Events (`/organizer/events/new`, `/organizer/events/:id/edit`)**: Configure title, category, description, date, time, venue, location, capacity, organizer details, tags, featured flag, published/draft status, and upload poster images with live preview.
- **Attendee Roster (`/organizer/events/:id/attendees`)**: Search registered attendees by name, email, or Ticket ID, view check-in timestamps, open tickets, or trigger one-click check-in.
- **QR Ticket Check-In (`/organizer/checkin`)**: Live webcam QR scanner (`html5-qrcode`) plus manual Registration ID fallback, optional event scoping, instant visual verdict (Access Granted / Duplicate Blocked / Invalid Ticket), and session scan log.

---

## Complete Feature Breakdown

| Area | Capability | Implementation Status |
| --- | --- | --- |
| Public Discovery | Search, category filter, live seat counts, featured events | Implemented & working |
| Event CRUD | Create, edit, publish/draft, delete events | Implemented & working |
| Poster Uploads | Multipart upload with magic-byte validation (PNG, JPEG, GIF, WEBP) | Implemented & working |
| Registrations | Duplicate email blocking (`409`), capacity enforcement (`409`), unique ID generation | Implemented & working |
| Digital QR Tickets | Opaque ID QR generation, PNG download, print view | Implemented & working |
| QR Check-In | Webcam scanner + manual ID fallback, duplicate & invalid ticket handling | Implemented & working |
| Organizer Analytics | Dashboard KPIs, Recharts bar & donut charts, attendee rosters | Implemented & working |
| Organizer Protection | Temporary `x-organizer-key` header middleware (fail-closed `401`) | Implemented (non-production) |
| Local Persistence | Atomic JSON store with corrupt-file protection + local filesystem uploads | Implemented & working |
| AWS Adapters & Lambda | DynamoDB/S3 repository stubs, `lambda.ts` (`501`), SAM template | Planned / unimplemented |

---

## Technology Stack

### Frontend (`frontend/`)
- **React 19 & TypeScript**: Component-based UI with strict static typing.
- **Vite 6**: Fast dev server with `/api` and `/uploads` proxy to the local Express backend and optimized production bundling.
- **Tailwind CSS 3.4**: Dark navy/indigo design system with responsive layouts and utility styling.
- **React Router 7**: Client-side routing across attendee and organizer views.
- **Lucide React**: Consistent icon set.
- **Recharts**: Responsive bar and donut charts for organizer analytics.
- **qrcode**: Client-side QR code rendering encoding only the opaque Registration ID.
- **html5-qrcode**: Browser webcam QR scanning for organizer check-in.

### Backend (`backend/`)
- **Node.js & Express 4**: Modular REST API server with CORS and static poster serving.
- **TypeScript 5.7 & tsx**: Strongly typed ESM backend with fast local watch mode.
- **Zod**: Runtime schema validation for event creation/updates, registrations, and check-in payloads.
- **Multer**: In-memory multipart file handling with 5 MB upload limits before magic-byte verification.
- **dotenv**: Environment variable loading from `.env` / `backend/.env`.

---

## System Architecture

![EventSphere Architecture](docs/architecture.png)

*Figure 1: Actual current local architecture of EventSphere. The React SPA communicates over REST/HTTP with the layered Express API, which persists events, registrations, and poster images locally through repository and storage interfaces. Editable Mermaid source: [docs/architecture.mmd](docs/architecture.mmd).*

### High-Level System Architecture (Mermaid)

```mermaid
flowchart LR
    Attendee["Attendee"] --> Frontend["React Frontend\n(Vite + TypeScript)"]
    Organizer["Organizer"] --> Frontend
    Frontend --> API["Express REST API\n(Node.js + TypeScript)"]
    API --> Auth["Organizer Authorization Middleware\n(requireOrganizer / x-organizer-key)"]
    Auth --> Routes["Routes & Controllers"]
    API -->|"Public Routes"| Routes
    Routes --> Services["Business Services\n(Event, Registration, Organizer, CheckIn)"]
    Services --> Repos["Repository & Storage Interfaces"]
    Repos --> LocalDB["Local JSON Database\n(LocalJsonStore)"]
    Repos --> LocalFS["Local File Storage\n(LocalFileStorageAdapter)"]
```

---

## Frontend Architecture

- **`layouts/MainLayout.tsx`**: Shared navigation bar, mobile drawer, demo role switcher trigger, organizer access trigger, and `OrganizerKeyModal` orchestration. Preserves form state on `/organizer/events/new` when unlocking organizer access.
- **`context/AuthContext.tsx`**: Manages the UI-only demo role switcher (`attendee` / `organizer`) and demo profile in `localStorage`.
- **`context/ToastContext.tsx`**: Global notification toasts for success, warning, error, and info feedback.
- **`services/api.ts`**: Centralized typed Fetch client that attaches `x-organizer-key` from `sessionStorage`, clears it automatically on HTTP `401`, and dispatches an unauthorized event to prompt re-entry.
- **`components/`**: Reusable UI pieces including `EventCard`, `EventPoster` (with category gradient fallback), `RoleSwitcherModal`, and `OrganizerKeyModal`.
- **`pages/`**: Dedicated views for `LandingPage`, `EventDiscoveryPage`, `EventDetailsPage`, `MyTicketsPage`, `TicketPage`, `OrganizerDashboardPage`, `ManageEventsPage`, `EventFormPage`, `EventAttendeesPage`, and `QrCheckInPage`.

---

## Backend Layered Architecture

```mermaid
flowchart TD
    Req["HTTP Request"] --> Express["Express App\n(CORS, JSON Parser, /uploads Static)"]
    Express --> Routes["API Router\n(backend/src/routes/index.ts)"]
    Routes -->|"Organizer Endpoints"| AuthMW["requireOrganizer Middleware\n(x-organizer-key vs ORGANIZER_KEY)"]
    AuthMW --> UploadMW["Multer Upload Middleware\n(Memory Storage, 5MB Limit)"]
    Routes -->|"Public Endpoints"| Controllers["Controllers\n(Event, Registration, Organizer, CheckIn, Upload)"]
    UploadMW --> Controllers
    Controllers --> Validation["Zod Schema Validation\n(backend/src/utils/validation.ts)"]
    Validation --> Services["Business Services\n(EventService, RegistrationService,\nOrganizerService, CheckInService)"]
    Services --> Interfaces["Repository & Storage Interfaces\n(IEventRepository, IRegistrationRepository,\nIFileStorageAdapter)"]
    Interfaces --> LocalImpl["Local Implementations\n(LocalEventRepository, LocalRegistrationRepository,\nLocalFileStorageAdapter + Magic-Byte Check)"]
    LocalImpl --> Disk["Atomic JSON DB & Local Uploads Dir"]
    Express --> ErrMW["Centralized Error Handler\n(AppError, ZodError, MulterError, Malformed JSON -> 400)"]
```

---

## Event Creation Workflow

1. Organizer opens `/organizer/events/new` and unlocks access via the `Organizer Access` modal (storing the key in `sessionStorage` after server verification).
2. If uploading a poster, the frontend sends `POST /api/uploads/poster` with `x-organizer-key`. `requireOrganizer` runs **before** Multer; `LocalFileStorageAdapter` validates image magic bytes (PNG, JPEG, GIF, WEBP) before writing to `backend/uploads/`.
3. On form submission, `POST /api/events` validates fields via Zod (`createEventSchema`), generates a unique event ID (`evt_...`), and persists the event atomically in `LocalJsonStore`.
4. Published events immediately appear in public discovery (`/events`); draft events remain hidden from public endpoints and accessible only with a valid organizer key.

---

## Event Registration & Ticket Generation Workflow

```mermaid
sequenceDiagram
    actor Attendee
    participant UI as React Frontend
    participant API as Express API
    participant Svc as RegistrationService
    participant DB as LocalJsonStore

    Attendee->>UI: Submit name & email on Event Details page
    UI->>API: POST /api/events/:id/register
    API->>Svc: Validate payload (Zod) & registerForEvent()
    Svc->>DB: Lookup event by ID
    alt Event not found or not published
        Svc-->>API: 404 / 400 error
        API-->>UI: Error response
    else Event is published
        Svc->>DB: Check existing registration for (eventId, email)
        alt Duplicate email found
            Svc-->>API: 409 Conflict (no existing ticket ID disclosed)
            API-->>UI: Duplicate registration error
        else Not duplicate
            Svc->>DB: Count registrations for eventId
            alt Count >= event.capacity
                Svc-->>API: 409 Conflict (EVENT_FULL)
                API-->>UI: Sold-out error
            else Seats available
                Svc->>DB: Persist new registration (opaque ID: EVT-XXXX-XXXX)
                DB-->>Svc: Atomic write committed
                Svc-->>API: 201 Created + RegistrationWithEvent
                API-->>UI: Confirmation + Registration ID
                UI->>UI: Render QR code encoding ONLY Registration ID (qrcode)
                UI-->>Attendee: Display Digital QR Ticket
            end
        end
    end
```

---

## QR-Based Check-In Workflow

```mermaid
sequenceDiagram
    actor Organizer
    participant UI as QR Check-In UI
    participant MW as requireOrganizer Middleware
    participant Svc as CheckInService
    participant DB as LocalJsonStore

    Organizer->>UI: Scan QR code (html5-qrcode) or enter Registration ID manually
    UI->>MW: POST /api/checkin (header: x-organizer-key)
    MW->>MW: Timing-safe compare against ORGANIZER_KEY
    alt Key missing, invalid, or unset on server
        MW-->>UI: 401 Unauthorized (clears sessionStorage & prompts key)
    else Authorized organizer
        MW->>Svc: checkInTicket(registrationId, optional eventId)
        Svc->>DB: Lookup registration by ID
        alt Ticket not found or wrong event
            Svc-->>UI: 404 Invalid Ticket
        else Already checked in
            Svc-->>UI: 409 Already Checked In (with original timestamp)
        else Valid & unchecked
            Svc->>DB: Mark checkedIn=true, checkedInAt=now (atomic write)
            DB-->>Svc: Updated registration
            Svc-->>UI: 200 Checked In + attendee & event details
        end
    end
```

---

## API Documentation

Base URL (local): `http://localhost:4000/api`

| Method | Endpoint | Authorization | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns service health and active storage/file providers |
| `GET` | `/api/events` | Public (`published`); Organizer (`status=draft` or `status=all`) | List events with optional `?search=`, `?category=`, `?featured=`, `?status=` |
| `GET` | `/api/events/:id` | Public (`published`); Organizer (`draft`) | Fetch single event with live `registeredCount`, `checkedInCount`, `availableSeats` |
| `POST` | `/api/events` | Organizer (`x-organizer-key`) | Create a new event (JSON or `multipart/form-data` with `poster`) |
| `PUT` | `/api/events/:id` | Organizer (`x-organizer-key`) | Update event details (prevents reducing capacity below current registrations) |
| `DELETE` | `/api/events/:id` | Organizer (`x-organizer-key`) | Delete an event and its associated registrations |
| `POST` | `/api/uploads/poster` | Organizer (`x-organizer-key`) | Upload an event poster image (`poster` field; magic-byte validated PNG/JPEG/GIF/WEBP, max 5 MB) |
| `POST` | `/api/events/:id/register` | Public | Register attendee (`attendeeName`, `attendeeEmail`); blocks duplicates (`409`) and overbooking (`409`) |
| `GET` | `/api/registrations?email=` | Public (MVP) | List all registrations for a given attendee email |
| `GET` | `/api/registrations/:id` | Public (MVP) | Fetch a single registration ticket and event metadata by Registration ID |
| `GET` | `/api/organizer/dashboard` | Organizer (`x-organizer-key`) | Aggregated KPIs, event/category chart series, upcoming events, recent registrations |
| `GET` | `/api/organizer/events/:id/attendees` | Organizer (`x-organizer-key`) | List all registered attendees and check-in statuses for an event |
| `POST` | `/api/checkin` | Organizer (`x-organizer-key`) | Validate `registrationId` (and optional `eventId`) and mark attendance (`200`, `409`, or `404`) |

---

## Data Persistence & Storage Design

- **Database (`LocalJsonStore`)**:
  - Persists to `backend/data/eventsphere-db.json` (configurable via `LOCAL_DB_PATH`).
  - **First-run initialization**: Seeds 6 sample events and 7 sample registrations only when the database file does not exist.
  - **Corrupt-file protection**: If an existing database file cannot be read, contains malformed JSON, or fails schema validation, `LocalJsonStore` throws a descriptive error and **never overwrites** the existing file.
  - **Atomic writes**: Commits write to a `.tmp` file first and rename atomically.
- **Poster File Storage (`LocalFileStorageAdapter`)**:
  - Validates raw file bytes against PNG, JPEG, GIF (`87a`/`89a`), and WEBP magic-byte signatures (`backend/src/utils/imageValidation.ts`).
  - Derives the saved file extension from the verified signature rather than trusting the uploaded filename.
  - Saves files to `backend/uploads/` and serves them at `/uploads/:filename`.

---

## Security Considerations & Current Limitations

- **Temporary Shared-Key Authorization (Not Production Auth)**:
  - Organizer endpoints are protected by `requireOrganizer` validating `x-organizer-key` against `ORGANIZER_KEY` using `crypto.timingSafeEqual`.
  - Fails closed (`HTTP 401`) whenever `ORGANIZER_KEY` is unset or empty.
  - The frontend never uses a `VITE_` environment variable for this secret; it prompts the organizer at runtime, stores the key in `sessionStorage`, and clears it automatically on `HTTP 401`.
  - Production deployment requires full user authentication (e.g., Amazon Cognito / OAuth2 / OIDC) and per-user RBAC.
- **Demo Role Switcher**: The navbar role switcher toggles the UI perspective and demo profile in `localStorage`. It does **not** grant backend authorization.
- **QR Ticket Privacy**: QR codes contain only the opaque Registration ID (`EVT-XXXX-XXXX`). Duplicate-registration errors never disclose an existing ticket ID.
- **Public Attendee Lookup**: `GET /api/registrations?email=` and `GET /api/registrations/:id` are currently unauthenticated for local demo convenience.
- **Upload & JSON Hardening**: Multer errors, spoofed image signatures, and malformed JSON bodies (`entity.parse.failed`) are consistently mapped to `HTTP 400`.

---

## Current AWS Readiness

EventSphere is **not deployed on AWS** and **does not include AWS SDK runtime dependencies**. Status by component:

| Component | Status | Actual Implementation |
| --- | --- | --- |
| Local JSON DB & Local Poster Storage | **Implemented & Working** | Active default (`STORAGE_PROVIDER=local`, `FILE_STORAGE_PROVIDER=local`) |
| Repository & Storage Interfaces | **Architecturally Prepared** | `IEventRepository`, `IRegistrationRepository`, `IFileStorageAdapter`, env-driven `factory.ts` |
| DynamoDB & S3 Adapters | **Unimplemented Stubs** | `backend/src/repositories/aws/*` throw errors if enabled; `@aws-sdk/*` is not installed |
| AWS Lambda Entry Point | **Unimplemented Placeholder** | `backend/src/lambda.ts` returns **HTTP 501** |
| SAM Template & Local DynamoDB Compose | **Reference Blueprints** | `infrastructure/aws/template.yaml` and `infrastructure/local/docker-compose.yml` |
| Cognito, SNS, EventBridge, CloudWatch | **Planned Future Enhancements** | Not implemented in the current codebase |

---

## Proposed Future AWS Architecture

> **PROPOSED FUTURE ARCHITECTURE:** The diagram below illustrates the planned serverless AWS migration target. None of these AWS services are currently deployed, connected, or operational in this repository.

![Proposed AWS Architecture](docs/aws-future-architecture.png)

*Figure 2: Proposed future AWS serverless architecture for EventSphere. Editable Mermaid source: [docs/aws-future-architecture.mmd](docs/aws-future-architecture.mmd).*

### Proposed Future AWS Architecture (Mermaid)

```mermaid
flowchart LR
    subgraph Clients["Clients"]
        SPA["EventSphere React SPA"]
    end

    subgraph Edge["Identity & API Edge (Proposed)"]
        Cognito["Amazon Cognito\n(Auth & RBAC)"]
        APIGW["Amazon API Gateway\n(HTTP API)"]
    end

    subgraph Compute["Serverless Compute (Proposed)"]
        Lambda["AWS Lambda\n(API Handlers)"]
    end

    subgraph Storage["Managed Storage (Proposed)"]
        DDB["Amazon DynamoDB\n(Events & Registrations)"]
        S3["Amazon S3\n(Event Posters)"]
    end

    subgraph Async["Events, Notifications & Monitoring (Proposed)"]
        EB["Amazon EventBridge\n(Domain Events)"]
        SNS["Amazon SNS\n(Email / SMS Notifications)"]
        CW["Amazon CloudWatch\n(Logs, Metrics & Alarms)"]
    end

    SPA --> Cognito
    SPA --> APIGW
    Cognito -.->|"JWT Authorizer"| APIGW
    APIGW --> Lambda
    Lambda --> DDB
    Lambda --> S3
    Lambda --> EB
    EB --> SNS
    Lambda -.-> CW
    APIGW -.-> CW
```

---

## Installation & Setup

### Prerequisites
- **Node.js 20+** and **npm 10+**

### Clone & Install Dependencies

**Windows (PowerShell):**
```powershell
git clone https://github.com/Nayan-yed/Event-Sphere.git
cd Event-Sphere
npm run install:all
```

**macOS / Linux (Bash / Zsh):**
```bash
git clone https://github.com/Nayan-yed/Event-Sphere.git
cd Event-Sphere
npm run install:all
```

---

## Environment Variable Configuration

Copy `.env.example` to `backend/.env` (never commit `.env` files):

**Windows (PowerShell):**
```powershell
Copy-Item .env.example backend/.env
```

**macOS / Linux:**
```bash
cp .env.example backend/.env
```

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Backend HTTP port |
| `NODE_ENV` | `development` | Runtime environment |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `PUBLIC_BASE_URL` | `http://localhost:4000` | Public base URL for the API |
| `ORGANIZER_KEY` | *(empty — fails closed)* | Required shared key for `x-organizer-key` header on organizer endpoints (set a local secret such as `your-local-organizer-key`) |
| `STORAGE_PROVIDER` | `local` | Active persistence provider (`local`; `dynamodb` is an unimplemented stub) |
| `LOCAL_DB_PATH` | `./data/eventsphere-db.json` | Path to local JSON database file |
| `FILE_STORAGE_PROVIDER` | `local` | Active file storage provider (`local`; `s3` is an unimplemented stub) |
| `LOCAL_UPLOAD_DIR` | `./uploads` | Local directory for uploaded event posters |

> **Security Note:** Never expose `ORGANIZER_KEY` via any `VITE_` frontend environment variable and never commit real keys or credentials to Git.

---

## Running Frontend & Backend

### Start Both Together (Recommended)

**Windows (PowerShell):**
```powershell
$env:ORGANIZER_KEY="your-local-organizer-key"
npm run dev
```

**macOS / Linux:**
```bash
export ORGANIZER_KEY="your-local-organizer-key"
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`
- **Health Check**: `http://localhost:4000/api/health`

### Run Separately

```bash
# Terminal 1 — Backend API (port 4000)
npm run dev:backend

# Terminal 2 — Frontend Vite Dev Server (port 5173)
npm run dev:frontend
```

---

## Build & Verification Commands

```bash
# Type-check and build both backend (tsc) and frontend (tsc -b && vite build)
npm run build

# Run the automated 17-check API & reliability verification suite
npm run verify:api
```

---

## Repository Folder Structure

```text
Event-Sphere/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── docs/
│   ├── architecture.md
│   ├── architecture.mmd
│   ├── architecture.png
│   ├── aws-future-architecture.mmd
│   └── aws-future-architecture.png
├── infrastructure/
│   ├── aws/
│   │   └── template.yaml
│   └── local/
│       └── docker-compose.yml
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── scripts/
│   │   └── verify-api.mjs
│   ├── uploads/
│   │   └── .gitkeep
│   └── src/
│       ├── app.ts
│       ├── lambda.ts
│       ├── server.ts
│       ├── config/
│       │   └── env.ts
│       ├── controllers/
│       │   ├── checkinController.ts
│       │   ├── eventController.ts
│       │   ├── organizerController.ts
│       │   ├── registrationController.ts
│       │   └── uploadController.ts
│       ├── middleware/
│       │   ├── errorHandler.ts
│       │   ├── requireOrganizer.ts
│       │   └── upload.ts
│       ├── repositories/
│       │   ├── factory.ts
│       │   ├── interfaces.ts
│       │   ├── aws/
│       │   │   ├── DynamoDbEventRepository.ts
│       │   │   ├── DynamoDbRegistrationRepository.ts
│       │   │   └── S3FileStorageAdapter.ts
│       │   └── local/
│       │       ├── LocalEventRepository.ts
│       │       ├── LocalFileStorageAdapter.ts
│       │       ├── LocalJsonStore.ts
│       │       ├── LocalRegistrationRepository.ts
│       │       └── seedData.ts
│       ├── routes/
│       │   └── index.ts
│       ├── services/
│       │   ├── checkinService.ts
│       │   ├── eventService.ts
│       │   ├── organizerService.ts
│       │   └── registrationService.ts
│       ├── types/
│       │   └── models.ts
│       └── utils/
│           ├── idGenerator.ts
│           ├── imageValidation.ts
│           └── validation.ts
└── frontend/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── index.css
        ├── main.tsx
        ├── vite-env.d.ts
        ├── components/
        │   ├── EventCard.tsx
        │   ├── EventPoster.tsx
        │   ├── OrganizerKeyModal.tsx
        │   └── RoleSwitcherModal.tsx
        ├── context/
        │   ├── AuthContext.tsx
        │   └── ToastContext.tsx
        ├── layouts/
        │   └── MainLayout.tsx
        ├── pages/
        │   ├── EventAttendeesPage.tsx
        │   ├── EventDetailsPage.tsx
        │   ├── EventDiscoveryPage.tsx
        │   ├── EventFormPage.tsx
        │   ├── LandingPage.tsx
        │   ├── ManageEventsPage.tsx
        │   ├── MyTicketsPage.tsx
        │   ├── OrganizerDashboardPage.tsx
        │   ├── QrCheckInPage.tsx
        │   └── TicketPage.tsx
        ├── services/
        │   └── api.ts
        ├── types/
        │   └── index.ts
        └── utils/
            └── format.ts
```

---

## Testing Information

Run `npm run build` followed by `npm run verify:api` to execute [backend/scripts/verify-api.mjs](backend/scripts/verify-api.mjs).

The script launches isolated backend instances backed by temporary directories in `os.tmpdir()` (leaving your local database and uploads untouched) and verifies 17 end-to-end checks:

1. Health endpoint (`200`).
2. Public event listing (`200`, published events only).
3. Unauthorized organizer operations return `401` across all protected routes.
4. Authorized organizer event creation, update, and valid PNG poster upload.
5. Attendee registration (`201`) and opaque Registration ID generation.
6. Duplicate registration rejection (`409`) without disclosing existing ticket IDs.
7. Capacity / overbooking protection (`409`).
8. Registration ticket lookup (`200`).
9. Valid QR ticket check-in (`200`).
10. Duplicate check-in blocking (`409`).
11. Invalid ticket rejection (`404`).
12. Organizer dashboard live metrics (`200`).
13. Draft-event privacy (`404` unauthenticated direct lookup, hidden from public list, `200` with organizer key).
14. Malformed JSON (`400`, `INVALID_JSON`) and spoofed PNG upload (`400`, `INVALID_IMAGE_FILE`).
15. Authorized event deletion (`200`).
16. Fail-closed verification when `ORGANIZER_KEY` is empty (`401`).
17. `LocalJsonStore` refuses to overwrite a corrupt existing database file and throws a clear error.

---

## Future Improvements

- Replace temporary shared-key organizer protection and demo role switcher with production authentication and RBAC (e.g., Amazon Cognito or OIDC/JWT).
- Protect attendee ticket retrieval endpoints with authenticated sessions or signed ticket links.
- Implement the DynamoDB repository adapters, S3 poster upload adapter (with presigned URLs), and AWS Lambda handler (`serverless-http`).
- Add automated email/SMS confirmations and reminders via EventBridge + SNS.
- Add waitlists, multi-tier ticketing, CSV attendee export, and frontend E2E tests (Playwright).

---

## Project Screenshots

Live UI screenshots were not captured in this headless documentation environment because local browser loopback rendering was restricted; no placeholder screenshots are included.

When running locally (`npm run dev`), the primary screens to showcase in demos are:

- **Landing Page** (`/`) — Hero search, live stats, featured events, and 9 categories.
- **Event Discovery** (`/events`) — Search bar, category filters, and seat availability cards.
- **Event Details & Registration** (`/events/evt_winter26`) — Poster hero, capacity meter, and registration form.
- **Digital QR Ticket** (`/tickets/EVT-DEMO-1001`) — Boarding-pass ticket with opaque ID QR code.
- **Organizer Access & Dashboard** (`/organizer`) — Access key modal, KPI cards, and Recharts visualizations.
- **Event Creation** (`/organizer/events/new`) — Event form with poster image upload preview.
- **QR Check-In** (`/organizer/checkin`) — Live webcam scanner, manual ID fallback, and scan history.

---

## License

This project is open-source and available under the **MIT License**.
