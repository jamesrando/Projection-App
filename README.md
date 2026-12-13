# Projection App

Personal finance projection calculator — estimate how long it takes to reach a savings target, with UK take-home pay and budget guidance.

## Run it

Docker is the only dependency. From this folder:

```powershell
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The saved profile lives in the `projection-data` volume, so it survives restarts.

After a push to `main` publishes the image, the same app can be started without a local build:

```powershell
docker compose pull
docker compose up -d
```

Or with a single container:

```powershell
docker run -d --name projection-app -p 8080:8080 -v projection-data:/app/data ghcr.io/jamesrando/projection-app:latest
```

The published image is [ghcr.io/jamesrando/projection-app](https://github.com/jamesrando/Projection-App/pkgs/container/projection-app). The first workflow run creates that package; set its visibility to Public on the package page so other people can pull it. It then shows under Packages on this repository, next to the source download.

This build is one shared profile with no login. Run it on your own machine, or behind a private network. Do not publish port 8080 on the public internet as-is.

## Structure

```
ProjectionApp.Domain/          Core entities and business rules
ProjectionApp.Application/     Use cases, DTOs, service interfaces
ProjectionApp.Infrastructure/  Persistence and external integrations
ProjectionApp.Api/             ASP.NET Core API
ProjectionApp.Client/          React + TypeScript frontend (Vite)
ProjectionApp.Tests/           Unit tests
```

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 20+ (for the React client)

## Getting started

### Backend

```powershell
dotnet restore
dotnet build
dotnet test
dotnet run --project ProjectionApp.Api
```

The API runs at `http://localhost:5171`. User profile data is persisted to `ProjectionApp.Api/data/user-profile.json`.

### Frontend

In a second terminal:

```powershell
cd ProjectionApp.Client
npm install
npm run dev
```

The React app runs at `http://localhost:5173` and proxies API requests to the backend.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/profile` | Get saved user profile |
| PUT | `/api/profile` | Save user profile |
| POST | `/api/goals/analyze` | Analyze savings goal timeline (optional `targetAmount` in body) |
| POST | `/api/salary/take-home` | Calculate UK take-home pay and 50/30/20 budget split |

OpenAPI is available in Development at `/openapi/v1.json`.

## Features

- **Goal calculator** — compound monthly growth on investments and cash savings toward a target
- **Salary inference** — when monthly contributions are blank, estimates 20% of net income from salary
- **Take-home pay** — UK 2026/27 income tax and National Insurance with 50/30/20 budget split
- **Session history** — goal run results saved in the browser tab via sessionStorage

## Branching

- `main` — stable baseline
- `genesis` — initial project scaffolding

## License

Apache 2.0 — see [LICENSE](LICENSE).
