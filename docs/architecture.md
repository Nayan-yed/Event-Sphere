# EventSphere Architecture

## Overview

EventSphere is designed with a **clean layered architecture** that runs 100% locally without AWS credentials while maintaining repository and storage abstractions ready for serverless AWS deployment.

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
        Routes["Express Routes & Zod Validation"]
        Services["Domain Services\n(Event, Registration, Organizer, CheckIn)"]
        RepoFactory["Repository Factory\n(env-driven)"]
    end

    subgraph LocalAdapters["Local Mode (Active Default)"]
        JsonDB["LocalJsonStore\n(backend/data/eventsphere-db.json)"]
        LocalFS["LocalFileStorageAdapter\n(backend/uploads/)"]
    end

    subgraph AwsAdapters["AWS-Ready Adapters (Prepared)"]
        Lambda["AWS Lambda + API Gateway\n(backend/src/lambda.ts)"]
        DDB["DynamoDB Repositories\n(Events & Registrations Tables)"]
        S3["Amazon S3 Storage Adapter\n(Event Posters Bucket)"]
    end

    UI --> Routes
    QRScan --> Routes
    Routes --> Services
    Services --> RepoFactory
    RepoFactory -->|"STORAGE_PROVIDER=local"| JsonDB
    RepoFactory -->|"FILE_STORAGE_PROVIDER=local"| LocalFS
    RepoFactory -.->|"STORAGE_PROVIDER=dynamodb"| DDB
    RepoFactory -.->|"FILE_STORAGE_PROVIDER=s3"| S3
    Lambda -.-> Routes
```

## Core Design Principles

1. **Separation of Concerns**:
   - `routes/` & `controllers/`: HTTP request parsing, Zod schema validation, status codes.
   - `services/`: Business rules (duplicate registration check, capacity enforcement, check-in state transitions, analytics aggregation).
   - `repositories/`: Storage interfaces (`IEventRepository`, `IRegistrationRepository`, `IFileStorageAdapter`) decoupled from persistence details.

2. **QR Ticket Security**:
   - Each registration receives an opaque, randomly generated identifier (e.g., `EVT-7K9M-4X2P`).
   - The QR code encodes **only** this registration identifier — never attendee emails, personal data, or organizer secrets.
   - All ticket validation and check-in state updates happen server-side via `POST /api/checkin`.

3. **Persistence & Overbooking Protection**:
   - Local mode persists atomically (write temp file + rename) to `backend/data/eventsphere-db.json`.
   - Duplicate registrations for the same `(eventId, attendeeEmail)` return HTTP `409 Conflict`.
   - Overbooking past `event.capacity` is blocked server-side with HTTP `409 Conflict`.
   - Duplicate check-ins return HTTP `409 Conflict` with the original check-in timestamp.

4. **AWS Deployment Path (Not Deployed in Local MVP)**:
   - `backend/src/repositories/aws/` provides typed adapter shells for DynamoDB and S3.
   - `backend/src/lambda.ts` provides the serverless entry point for AWS Lambda + API Gateway.
   - `infrastructure/aws/template.yaml` defines the AWS SAM CloudFormation blueprint.
