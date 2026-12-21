# EventSphere Architecture

## 1. Overview

EventSphere is a local-first, full-stack event management platform built with a **React + TypeScript + Vite** frontend and a layered **Node.js + Express + TypeScript** REST API.

All currently operational persistence runs locally using an atomic JSON file store (`LocalJsonStore`) and local filesystem poster storage (`LocalFileStorageAdapter`). Repository and storage interfaces are abstracted so cloud implementations can be added in the future without rewriting domain services.

---

## 2. Actual Current Architecture

![EventSphere Architecture](architecture.png)

*Editable Mermaid source: [docs/architecture.mmd](architecture.mmd).*

```mermaid
flowchart LR
    Attendee["Attendee"] --> Frontend["React Frontend\n(Vite + TypeScript + React Router)"]
    Organizer["Organizer"] --> Frontend
    Frontend --> API["Express REST API"]
    API --> Auth["requireOrganizer Middleware\n(x-organizer-key)"]
    Auth --> Controllers["Routes & Controllers"]
    API -->|"Public Routes"| Controllers
    Controllers --> Validation["Zod Validation"]
    Validation --> Services["Business Services"]
    Services --> Interfaces["Repository & Storage Interfaces"]
    Interfaces --> LocalDB["LocalJsonStore\n(backend/data/eventsphere-db.json)"]
    Interfaces --> LocalFS["LocalFileStorageAdapter\n(backend/uploads/)"]
```

---

## 3. Component Responsibilities

### Frontend (`frontend/src/`)
- **`layouts/MainLayout.tsx`**: Shared navigation bar, mobile drawer, demo role switcher trigger, and `OrganizerKeyModal` orchestration. Preserves form inputs on `/organizer/events/new` when unlocking organizer access.
- **`services/api.ts`**: Typed HTTP client attaching `x-organizer-key` from `sessionStorage` to both `request()` and `checkInTicket()`, clearing the key on `HTTP 401`, and broadcasting an unauthorized event to prompt re-entry.
- **`components/OrganizerKeyModal.tsx`**: User-facing organizer access dialog that verifies keys against `GET /api/organizer/dashboard` and handles loading, incorrect-key, and success states.
- **`pages/`**: Attendee flows (`LandingPage`, `EventDiscoveryPage`, `EventDetailsPage`, `MyTicketsPage`, `TicketPage`) and organizer flows (`OrganizerDashboardPage`, `ManageEventsPage`, `EventFormPage`, `EventAttendeesPage`, `QrCheckInPage`).

### Backend (`backend/src/`)
- **`routes/index.ts`**: Maps REST endpoints and enforces middleware order (`requireOrganizer` always runs before `posterUpload.single('poster')` on upload routes).
- **`middleware/requireOrganizer.ts`**: Validates `x-organizer-key` against `ORGANIZER_KEY` using `crypto.timingSafeEqual`. Fails closed (`HTTP 401`) when `ORGANIZER_KEY` is unset or empty.
- **`middleware/upload.ts`**: Multer memory storage with 5 MB file limit and MIME pre-check.
- **`middleware/errorHandler.ts`**: Maps `AppError`, `ZodError`, `multer.MulterError`, and malformed JSON (`entity.parse.failed`) to structured `4xx` responses.
- **`controllers/`**: HTTP request parsing, Zod schema validation (`utils/validation.ts`), draft-event access checks, and HTTP response formatting.
- **`services/`**: Pure domain logic:
  - `EventService`: Event CRUD, seat count enrichment, capacity floor checks.
  - `RegistrationService`: Duplicate email blocking (without disclosing existing ticket IDs), capacity enforcement, opaque Registration ID generation (`EVT-XXXX-XXXX`).
  - `OrganizerService`: Dashboard KPI aggregation, chart series generation, attendee roster lookup.
  - `CheckInService`: Ticket lookup, optional event scoping, duplicate check-in prevention, attendance timestamping.
- **`repositories/`**: Storage interfaces (`IEventRepository`, `IRegistrationRepository`, `IFileStorageAdapter`), env-driven `factory.ts`, implemented local adapters (`repositories/local/`), and unimplemented AWS stubs (`repositories/aws/`).

---

## 4. Core Data Flows

### Registration Workflow

```mermaid
sequenceDiagram
    actor Attendee
    participant UI as EventDetailsPage
    participant API as POST /api/events/:id/register
    participant Svc as RegistrationService
    participant DB as LocalJsonStore

    Attendee->>UI: Enter name & email
    UI->>API: JSON payload
    API->>Svc: Validate (Zod) & registerForEvent()
    Svc->>DB: Verify event exists & is published
    Svc->>DB: Check duplicate (eventId, email)
    Svc->>DB: Check registeredCount < event.capacity
    Svc->>DB: Persist opaque Registration ID (EVT-XXXX-XXXX)
    Svc-->>UI: 201 Created
    UI->>UI: Generate QR code encoding only Registration ID
```

### QR Check-In Workflow

```mermaid
sequenceDiagram
    actor Organizer
    participant UI as QrCheckInPage
    participant Auth as requireOrganizer
    participant Svc as CheckInService
    participant DB as LocalJsonStore

    Organizer->>UI: Scan QR or enter Registration ID
    UI->>Auth: POST /api/checkin + x-organizer-key
    Auth->>Auth: Timing-safe check vs ORGANIZER_KEY
    Auth->>Svc: checkInTicket(registrationId, eventId?)
    Svc->>DB: Find registration by ID
    alt Not found or event mismatch
        Svc-->>UI: 404 invalid
    else Already checked in
        Svc-->>UI: 409 already_checked_in
    else Valid ticket
        Svc->>DB: Mark checkedIn=true + checkedInAt
        Svc-->>UI: 200 checked_in
    end
```

---

## 5. Local Storage Architecture

- **JSON Database (`LocalJsonStore.ts`)**:
  - Initializes seed data **only** when the database file does not exist.
  - If an existing file is corrupt, unreadable, or fails schema validation (`events` and `registrations` arrays), `LocalJsonStore` throws an error and **never overwrites** the file.
  - Persists updates atomically by writing `<db>.tmp` and renaming over the target file.
- **Poster Storage (`LocalFileStorageAdapter.ts` + `utils/imageValidation.ts`)**:
  - Verifies raw image magic bytes for PNG (`89 50 4E 47 0D 0A 1A 0A`), JPEG (`FF D8 FF`), GIF (`GIF87a`/`GIF89a`), and WEBP (`RIFF....WEBP`).
  - Rejects non-matching bytes with `HTTP 400` (`INVALID_IMAGE_FILE`) and derives the stored filename extension from the verified signature.

---

## 6. Security Boundaries

- **Organizer Endpoints**: Guarded by `requireOrganizer` (fail-closed `401` when `ORGANIZER_KEY` is unset). Draft events return `404` on unauthenticated `GET /api/events/:id` and `401` on unauthenticated `GET /api/events?status=draft` or `status=all`.
- **Non-Production Auth Disclaimer**: Shared-key authorization and the UI demo role switcher are intended for local MVP demonstration only, not production multi-tenant security.
- **QR & Registration Privacy**: QR codes contain only the opaque Registration ID. Duplicate registration responses (`409`) never reveal an existing attendee's ticket ID.
- **Public Attendee Endpoints**: Event discovery (`published`), event registration, and ticket lookup by email/ID remain public in the local MVP.

---

## 7. Proposed Future AWS Migration

> **PROPOSED FUTURE ARCHITECTURE:** EventSphere is **not** currently deployed on AWS or AWS-integrated.

![Proposed AWS Architecture](aws-future-architecture.png)

*Editable Mermaid source: [docs/aws-future-architecture.mmd](aws-future-architecture.mmd).*

### Current Placeholder Status
- `backend/src/repositories/aws/DynamoDbEventRepository.ts`, `DynamoDbRegistrationRepository.ts`, and `S3FileStorageAdapter.ts` are **unimplemented stubs** that throw errors if enabled.
- `backend/src/lambda.ts` is a **placeholder handler returning HTTP 501**.
- `infrastructure/aws/template.yaml` is a planned AWS SAM blueprint defining API Gateway, Lambda, DynamoDB tables (`EventIdIndex` and `AttendeeEmailIndex` GSIs), and an S3 bucket.
- **Amazon Cognito**, **Amazon EventBridge**, **Amazon SNS**, and **Amazon CloudWatch** are proposed future integrations not yet implemented in code.
