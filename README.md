# MineSentinel

**Satellite Intelligence for Mining Compliance**

MineSentinel is a geospatial intelligence and inspection-support platform for monitoring opencast mining leases. It combines multi-band satellite imagery, digital elevation model (DEM) terrain profiling, and dual-detector change analysis (machine learning + rule-based thresholds) to surface potential mining activity outside approved lease boundaries.

> **Note:** MineSentinel does not automatically declare a legal violation. It identifies potential encroachment and generates prioritized inspection leads for human verification.

![MineSentinel Command Center](docs/screenshots/command-center.png)

---

## Screenshots

<table>
  <tr>
    <td width="50%"><b>Lease Registry</b><br><img src="docs/screenshots/leases.png" alt="Lease Registry"></td>
    <td width="50%"><b>Dual-Detector Workbench</b><br><img src="docs/screenshots/detections.png" alt="Detection Workbench"></td>
  </tr>
  <tr>
    <td><b>3D Terrain Analysis</b><br><img src="docs/screenshots/terrain.png" alt="3D Terrain Analysis"></td>
    <td><b>Imagery Archive</b><br><img src="docs/screenshots/imagery.png" alt="Imagery Archive"></td>
  </tr>
  <tr>
    <td><b>Inspection Lead Tracker</b><br><img src="docs/screenshots/inspections.png" alt="Inspection Lead Tracker"></td>
    <td><b>Monitoring History</b><br><img src="docs/screenshots/history.png" alt="Monitoring History"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Compliance Reports</b><br><img src="docs/screenshots/reports.png" alt="Compliance Reports" width="50%"></td>
  </tr>
</table>

---

## Features

- **Command Center (`/`)** — Portfolio KPI strip, interactive lease map panel, prioritized lead queue, lead inspection details, and detection pipeline status.
- **Lease Registry (`/leases`, `/leases/:leaseId`)** — Filterable directory of monitored mining leases with sanctioned vs. detected area metrics and per-lease drilldowns.
- **Dual-Detector Analysis (`/detections`)** — Compares ML segmentation and rule-based NDVI/boundary detectors with confidence gauges, fusion agreement scores, and pass trends.
- **Satellite Imagery (`/imagery`)** — Browse Sentinel-2 L2A, high-resolution optical, and DEM scenes with cloud cover tracking and spectral band metadata.
- **3D Terrain Viewer (`/terrain`)** — Interactive Three.js 3D pit elevation, depth color-mapping, cross-section profiling, and DEM volume estimation.
- **Inspection Workflow (`/inspections`)** — Kanban board and audit log for triaging leads from pending review through field verification.
- **Pass History (`/history`)** — Multi-pass time-series charts and chronological monitoring event feed.
- **Compliance Reports (`/reports`)** — Configurable report generator combining detection summaries, terrain profiles, pass history, and audit trails.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, TanStack Start, TanStack Router, TanStack Query, Tailwind CSS v4, Radix UI, Recharts, Three.js (`@react-three/fiber`, `@react-three/drei`)
- **Backend:** Python, Flask, Flask-CORS, SQLAlchemy, SQLite

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.10+

### 1. Frontend Setup

```bash
npm install
npm run dev
```

The frontend dev server runs on `http://localhost:8080`.

To create a production build:

```bash
npm run build
```

### 2. Backend Setup

```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r backend/requirements.txt
```

Seed the local SQLite database (`minesentinel.db`) and start the API server:

```bash
python -m backend.seed
python -m backend.app
```

The API server runs on `http://localhost:8000`.

---

## Project Structure

```text
earth-watch-miner/
├── backend/
│   ├── engine/          # Satellite scene ingestion & dual-model inference simulation
│   ├── app.py           # Flask REST API (/api/kpis, /api/leases, /api/scan, ...)
│   ├── database.py      # SQLAlchemy engine & session setup
│   ├── models.py        # ORM models (Lease, Detection, TerrainProfile, Inspection, ...)
│   └── seed.py          # Initial database seed script
├── public/              # Static assets
├── src/
│   ├── assets/          # Satellite & inspection imagery assets
│   ├── components/      # Layout shell, sentinel command widgets, and UI primitives
│   ├── data/            # Shared TypeScript types and fallback data
│   ├── lib/             # Terrain grid math, error handling, and utilities
│   ├── routes/          # TanStack Router file-based routes
│   └── services/        # Frontend API client (src/services/api.ts)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite + TanStack Start development server |
| `npm run build` | Build client and SSR production bundles |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |
| `npm run format` | Format files with Prettier |
