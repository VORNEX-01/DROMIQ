# DROMIQ - Frontend Product and Experience Specification



## Product direction



DROMIQ is a logistics operations and shipment-visibility platform. The experience is designed as a substantial SaaS product rather than a single landing-page template. It combines a public product website, public shipment tracking, and an authenticated operations workspace.



## Visual system



The visual direction is **Industrial Luxury**: precise, architectural, operational, and editorial.



### Core palette



| Token | Value | Purpose |

|---|---|---|

| Deep graphite | #171B1B | Main dark canvas |

| Charcoal panel | #202626 | Navigation and operational panels |

| Mineral paper | #E9E3D7 | High-contrast content surfaces |

| Signal orange | #F26A43 | Primary actions, route emphasis, active states |

| Warm orange | #F2A078 | Secondary route and attention states |

| Muted green-grey | #A9AAA0 | Supporting information |



Typography uses Space Grotesk for display, DM Sans for interface copy, and DM Mono for operational labels, IDs, coordinates, and metadata. The design uses generous spacing, thin structural rules, grid overlays, technical labels, and deliberate contrast rather than generic rounded corporate cards.



## Public website routes



- / - Main product landing page with a large map hero, shipment tracking entry point, illustrative performance metrics, shipment preview, and product positioning.

- /solutions - Capability overview covering shipment control, route coordination, hub operations, customer visibility, operational intelligence, and partner network.

- /network - Network and movement-oriented product presentation.

- /company - Product principles and company positioning.

- /contact - Contact and enquiry entry point.

- /track/:trackingNumber - Public shipment tracking page.



The main hero uses a hybrid composition. The left side contains the product message and tracking form. The right side is dominated by a full-height interactive map. The map uses OpenStreetMap tiles through Leaflet. The highlighted route, pins, and route card are illustrative demonstration content, not a live GPS feed.



Secondary marketing routes share a consistent visual language and editorial layout: hero, positioning statement, capability grid, operational feature, process section, and conversion band.



## Interactions



- Responsive navigation with a mobile menu on marketing pages.

- Capability cards open a detail modal.

- Enquiry actions open a modal with required email and company fields and a request category.

- The current enquiry modal is a front-end demonstration only. It does not send or persist an enquiry until a backend contact endpoint is implemented.

- Public tracking resolves a tracking reference against the API.

- The tracking detail page displays the current status, origin, destination, estimated delivery, and recorded event history.

- The map and landing-page performance metrics are demonstration content until connected to verified operational data.



## Operations workspace



The dashboard is served under /dashboard/ and uses JWT authentication. It is intended for operations staff and administrators.



Current modules:

- Overview metrics and recent shipments.

- Shipment register, search, status filters, sorting, create/edit forms, and shipment detail view.

- Customer directory.

- Driver directory.

- Vehicle directory.

- Route directory.

- Link to Django Admin for full record creation and maintenance.



The shipment workspace supports create, edit, delete, status filtering, search, and event inspection through the API. Customer, driver, vehicle, and route resource screens support create, edit, search, filtering, and delete operations. Django Admin remains available for advanced administration and route-stop maintenance. Exact visibility and allowed actions are enforced by the API, not by hiding controls in the browser.



## Backend integration



Frontend API requests use VITE_API_URL. The backend provides JWT token endpoints, the current-user endpoint, shipment CRUD and filtering, public tracking, dashboard summary, and supporting customer, fleet, route, and notification endpoints. See PROJECT_GUIDE.md and openapi.yaml for the API and domain model.



## Deployment notes



- Frontend build output: frontend/dist.

- Frontend hosting target: Cloudflare Pages.

- Backend hosting target: a Python-compatible application host.

- Database target: Neon PostgreSQL.

- Set VITE_API_URL to the deployed backend origin.

- Configure Django allowed hosts, CORS origins, CSRF trusted origins, secret key, and DATABASE_URL in the backend host environment.

- Never commit production secrets or real customer information.



## Quality and release checklist



1. Run npm run build in frontend.

2. Run Django system checks, migrations, and automated tests in backend.

3. Verify public routes directly, including nested routes after refresh.

4. Verify tracking for a known reference and a missing reference.

5. Verify dashboard access for anonymous, customer, operations, and administrator roles.

6. Verify modal keyboard access, focus visibility, mobile navigation, and responsive layouts.

7. Replace demonstration metrics and map pins with API-backed data before describing them as live.

8. Connect the enquiry form to a real endpoint before accepting production enquiries.


## Shipment management workspace

The shipment register is connected to the authenticated shipment API. It supports text search, status filtering, sort order, refresh, record inspection, creation, and partial updates. The creation/edit drawer captures customer association, sender and recipient contacts, origin and destination addresses, weight, status, and estimated delivery. The detail view displays the tracking reference, route, shipment attributes, and recorded status events. Shipment creation and updates are restricted by the backend operations permission policy; the frontend does not treat UI visibility as authorization.

## Resource operations

The operations workspace includes API-backed resource directories for customers, drivers, vehicles, and routes. Each directory supports text search, status filtering where applicable, sorting, record inspection, create, partial update, and confirmed deletion. Route forms load driver and vehicle choices from their respective endpoints and support optional assignments. Route details include serialized stop information returned by the API.

## Notifications

The authenticated notification center reads only the current user's notifications from the notifications endpoint. Users can mark individual notifications as read or mark all currently loaded unread notifications as read. The frontend does not fabricate notification entries; an empty state is shown when the API returns no records.

## Public enquiries

The marketing enquiry modal submits to POST /api/inquiries/. Requests are validated and persisted for review in Django Admin under Inquiries. The public endpoint accepts a work email, company, selected operational need, and an optional message; it does not expose inquiry records publicly. A scoped anonymous rate limit is applied (8 submissions per hour per client IP).
