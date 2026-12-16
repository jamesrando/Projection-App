# Projection App

Personal finance projection calculator — estimate how long it takes to reach a savings target, with UK take-home pay and budget guidance.

## Run the published app

Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and leave it running. A clone of this repository is only needed if you are building the image yourself.

1. Open a terminal (PowerShell on Windows).
2. Download the package:

```powershell
docker pull ghcr.io/jamesrando/projection-app:latest
```

3. Start the container:

```powershell
docker run -d --name projection-app -p 8080:8080 -v projection-data:/app/data ghcr.io/jamesrando/projection-app:latest
```

4. Open [http://localhost:8080](http://localhost:8080).

The saved profile is stored in the `projection-data` volume, so it is still there after a restart. This build is one shared profile with no login. Keep it on your own machine or a private network.

Stop it with `docker stop projection-app`. Start the same container again with `docker start projection-app`.

## Update to a newer version

`docker start` keeps the image the container was created with. After a new package is published, replace the container and keep the same volume:

```powershell
docker pull ghcr.io/jamesrando/projection-app:latest
docker rm -f projection-app
docker run -d --name projection-app -p 8080:8080 -v projection-data:/app/data ghcr.io/jamesrando/projection-app:latest
```

`docker rm -f` removes the old container. The `projection-data` volume, and the saved profile in it, stay in place.

## Build it yourself

From a clone of this repository:

```powershell
docker compose up --build
```

Then open [http://localhost:8080](http://localhost:8080).

Publishing `main` builds [ghcr.io/jamesrando/projection-app](https://github.com/jamesrando/Projection-App/pkgs/container/projection-app). After the first workflow run, set that package to Public so the `docker pull` above works for other people.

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
