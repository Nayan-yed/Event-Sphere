# EventSphere Architecture

## Overview

EventSphere uses a layered TypeScript architecture that runs locally via Express, `LocalJsonStore`, and `LocalFileStorageAdapter`. Repository and file-storage interfaces are defined to allow future cloud adapters, while keeping all current runtime functionality strictly local.

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + TypeScript + Vite + Tailwind)"]
        UI["Attendee & Organizer UI"]
        QRGen["QR Ticket Generator (qrcode)"]
        QRScan["QR Check-In Scanner (html5-qrcode)"]
        Charts["Analytics Charts (Recharts)"]
    end

    subgraph API["Backend REST API (Node.js + Express + TypeScript)"]
        Auth["requireOrganizer Middleware\n(Temporary x-organizer-key)"]
        Routes["Express Routes & Zod Validation"]
        Services["Domain Services\n(Event, Registration, Organizer, CheckIn)"]
        RepoFactory["Repository Factory\n(env-driven)"]
    end

    subgraph LocalAdapters["Implemented Local Storage (Active)"]
        JsonDB["LocalJsonStore\n(backend/data/eventsphere-db.json)"]
        LocalFS["LocalFileStorageAdapter\n(Magic-byte validated, backend/uploads/)"]
    end

    subgraph PlannedAws["Planned AWS Adapters (Unimplemented Stubs)"]
        Lambda["backend/src/lambda.ts\n(Placeholder — returns HTTP 501)"]
        DDB["DynamoDb*Repository\n(Unimplemented — throws error)"]
        S3["S3FileStorageAdapter\n(Unimplemented — throws error)"]
    end

    UI --> Auth
    QRScan --> Auth
    Auth --> Routes
    Routes --> Services
    Services --> RepoFactory
    RepoFactory -->|"STORAGE_PROVIDER=local"| JsonDB
    RepoFactory -->|"FILE_STORAGE_PROVIDER=local"| LocalFS
    RepoFactory -.->|"Planned (unimplemented)"| DDB
    RepoFactory -.->|"Planned (unimplemented)"| S3
    Lambda -.-> Routes
```

## Security & Reliability Design

1. **Organizer API Protection (Temporary Shared Key)**:
   - `backend/src/middleware/requireOrganizer.ts` checks the `x-organizer-key` header against `ORGANIZER_KEY` using `crypto.timingSafeEqual`.
   - Fails closed: if `ORGANIZER_KEY` is unset or empty, all protected organizer routes return HTTP `401`.
   - Applied before upload middleware on `POST/PUT /api/events` and `POST /api/uploads/poster`, as well as `DELETE /api/events/:id`, `GET /api/organizer/*`, `POST /api/checkin`, and draft/`status=all` event queries.
   - **Not production authentication**: the frontend stores the entered key in `sessionStorage` and clears it on `401`; production requires full user authentication and RBAC.

2. **QR Ticket Privacy**:
   - Each registration receives an opaque random ID (e.g., `EVT-7K9M-4X2P`).
   - QR codes encode **only** the registration ID — never attendee PII or organizer secrets.
   - Duplicate registration errors do not disclose existing registration IDs.

3. **Local Database Integrity**:
   - `LocalJsonStore` initializes seed data only when the database file does not exist (first run).
   - If an existing database file is unreadable, contains malformed JSON, or fails schema validation, `LocalJsonStore` throws an error and **never overwrites** the file.
   - Writes use a temporary file + atomic rename.

4. **Upload & Input Validation**:
   - `LocalFileStorageAdapter` validates raw image file signatures (magic bytes) for PNG, JPEG, GIF, and WEBP only, deriving the saved extension from the verified signature and rejecting invalid files with HTTP `400`.
   - `errorHandler.ts` maps Multer upload errors and malformed JSON (`entity.parse.failed`) to HTTP `400`.

## Planned AWS Architecture (Not Yet Implemented)

- The current codebase is **not** AWS-integrated or AWS-deployable as-is.
- `backend/src/repositories/aws/DynamoDbEventRepository.ts`, `DynamoDbRegistrationRepository.ts`, and `S3FileStorageAdapter.ts` are **unimplemented stubs** that throw errors if invoked.
- `backend/src/lambda.ts` is a **placeholder handler that returns HTTP 501**.
- `infrastructure/aws/template.yaml` is a planned AWS SAM blueprint for future implementation.
