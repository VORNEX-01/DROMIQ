# DROMIQ

**Global movement. Total visibility.**

[English](README.md) · [فارسی](README.fa.md)

DROMIQ is a logistics operations platform demo that brings shipment visibility, fleet coordination, route operations, and operational insights into one workspace.

## Live demo

**Frontend:** https://dromiq.pages.dev/

> This is a portfolio demo of the main platform. Some backend features may be limited while the hosted API is being stabilized. Do not enter real customer or shipment data.

## Product features

- Shipment creation, search, filtering, and tracking history
- Public shipment tracking experience
- Customer, driver, and vehicle management
- Route planning and shipment associations
- Operational analytics and status summaries
- Notifications and business inquiry intake
- Authenticated operations workspace with role-aware access

## Technology

- **Frontend:** React, TypeScript, Vite, React Router, Leaflet, Recharts, Framer Motion
- **Backend:** Python, Django, Django REST Framework, Simple JWT
- **Database:** PostgreSQL or SQLite for local development

## Repository structure

- frontend/ — React application
- backend/ — Django REST API and domain applications
- docs/ — product documentation, API schema, and deployment notes
- .github/workflows/ — automated backend and frontend checks

## Run locally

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

The frontend development server runs on port 5173; Django runs on port 8000 by default.

## API documentation

When the backend is running:

- Health check: /api/health/
- OpenAPI schema: /api/schema/
- API documentation: /api/docs/

## Security notes

- Never commit .env files, production credentials, API keys, or database URLs.
- Use a unique production DJANGO_SECRET_KEY supplied through the hosting provider's secret environment variables.
- The included demo dataset uses fictional records only.

## Project status

DROMIQ is an evolving portfolio project. The public demo showcases the product interface and selected workflows; backend hosting and integrations may change during development.

---

Built by **VORNEX**.
