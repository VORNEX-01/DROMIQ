# DROMIQ

**Global movement. Total visibility.**

[English](README.md) · [فارسی](README.fa.md)

DROMIQ is a logistics operations platform concept connecting shipment visibility, fleet coordination, route operations and operational intelligence in one workspace.

## Product areas

- Shipment creation, editing, search, filtering and tracking history
- Customer, driver and vehicle records
- Route operations and shipment associations
- Operational analytics and shipment status summaries
- Notification center
- Public shipment tracking and business inquiry intake
- Authenticated operations workspace

## Technology

**Frontend:** React, TypeScript, Vite, React Router, Leaflet, Recharts and Framer Motion.

**Backend:** Python, Django, Django REST Framework and Simple JWT.

**Data:** PostgreSQL (Neon-compatible) or SQLite for local development.

## Repository structure

- frontend/ — React application
- backend/ — Django API and domain applications
- docs/ — product specification, project guide, API schema and deployment checklist
- .github/workflows/ — automated frontend and backend checks

## Local development

### Backend

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm ci
copy .env.example .env
npm run dev
```

The frontend development server runs on port 5173. Django defaults to port 8000.

## API

- Health: /api/health/
- OpenAPI documentation: /api/docs/

## Deployment

See docs/DEPLOYMENT_CHECKLIST.md for GitHub repository setup, backend hosting, Neon PostgreSQL and Cloudflare Pages configuration.

## Project status

DROMIQ is an active portfolio project. The interface and API are under development; production deployment and live third-party infrastructure are not yet configured.

---

Built by **VORNEX**.
