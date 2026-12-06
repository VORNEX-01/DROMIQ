# DROMIQ - Project Guide











**Product:** Logistics Intelligence Platform





**Document type:** Product and technical reference





**Status:** Living document





**Last verified:** 2026-12-06











[English README](../README.md) | [Persian README](../README.fa.md)











---











## 1. Product overview











DROMIQ is a web-based logistics operations platform for businesses that need a unified view of shipments, customers, fleet resources, delivery routes, and operational performance.











The product is designed around operational records and traceable shipment progress. It combines a public shipment tracking experience with a protected operations workspace and a Django administration interface.











### Product goals











1. Centralize shipment and delivery operations.





2. Make shipment status and exceptions easy to inspect.





3. Organize customers, drivers, vehicles, and route assignments.





4. Provide a public tracking reference for each shipment.





5. Give authorized staff a consolidated view of operational performance.





6. Keep important shipment status changes in a recorded event history.











### Product boundaries











DROMIQ is a software platform. It is not a shipping carrier, payment processor, GPS hardware provider, map-data provider, or dispatch network.











External capabilities must not be presented as active unless their integration is implemented and verified. In particular, the current map route and performance figures are illustrative showcase data. They are not live GPS positions, carrier telemetry, or verified network statistics.











---











## 2. User roles and access model











The initial role model contains three roles.











| Role | Intended responsibilities |





| --- | --- |





| admin | Manage workspace records, users, roles, and administrative settings. |





| operations | Manage shipments, customers, drivers, vehicles, routes, and operational reporting. |





| customer | View shipment records associated with the customer's own account. |











The custom Django user model is defined in `apps.accounts.User`. The role is stored in the `role` field.











Authorization is enforced by backend permissions and querysets. Hiding a frontend control is not a security boundary.











Current access rules:











- Anonymous visitors can use public shipment tracking and the health endpoint.





- Authenticated customers can list only shipments linked to their customer profile.





- Operations users and administrators can access operational records and the dashboard summary.





- Shipment create, update, and delete operations are restricted to operations roles.





- Customer, driver, vehicle, and route management endpoints require operations permissions.





- Notifications are scoped to the authenticated user.











The exact permission behavior is implemented in the Django API and should be checked there when changing a workflow.











---











## 3. Main product modules











### 3.1 Public landing page











The landing page introduces the DROMIQ product and includes:











- Industrial visual direction: graphite surfaces, signal-lime accents, technical typography, and compact metadata.





- A hybrid hero layout with the main message and tracking form on the left.





- A large map visualization on the right.





- Product metrics and operational showcase sections.





- Navigation to the public tracking flow and operations sign-in.




- Dedicated solutions, network, company, and contact pages.




- Extended editorial sections covering product capabilities, shipment workflow, frequently asked questions, and a local-only inquiry modal.











The map uses Leaflet and OpenStreetMap tiles. The route line, route card, map markers, and location labels are illustrative demo data. They are not a live fleet feed.











The headline metrics are showcase figures and must remain identified as illustrative data.











### 3.2 Public shipment tracking











A visitor enters a tracking reference on the landing page. The frontend requests the public tracking endpoint and navigates to the dedicated tracking page when the reference exists.











The tracking page presents:











- Tracking reference.





- Current shipment status.





- Origin and destination.





- Delivery progress indicator.





- Estimated delivery or delivered timestamp.





- Shipment creation date.





- Recorded shipment event history.











The public serializer intentionally omits private sender and recipient contact details.











### 3.3 Operations workspace











The protected operations workspace includes:











- Overview metrics and recent shipments.





- Shipment register with search, status filtering, sorting, create and edit forms, shipment detail view, and event history.





- Customer directory.





- Driver directory.





- Vehicle directory.





- Route directory.





- Navigation to Django Admin for administrative record creation and maintenance.











The shipment workspace supports create, edit, delete, status filtering, search, and event inspection through the API. Customer, driver, vehicle, and route resource screens support create, edit, search, filtering, and delete operations. Django Admin remains available for advanced administration and route-stop maintenance. Business rules and authorization remain in the backend.











### 3.4 Shipments











A shipment contains a unique tracking reference, customer relationship, sender and recipient names, origin and destination addresses, current status, optional delivery estimate, optional driver, optional vehicle, optional route, and timestamps.











A shipment status change should create a corresponding event record. Events preserve the new status, previous status where applicable, a note, optional location information, the responsible user when available, and a timestamp.











### 3.5 Customers











A customer record can be associated with a user account. This relationship is used to scope shipment visibility for customer accounts.











Customer records include company name, contact name, email, phone, address, active state, and timestamps.











### 3.6 Fleet











Fleet records are separated into:











- Drivers: name, contact information, license reference, and availability status.





- Vehicles: vehicle code, plate, type, model, capacity, and operational status.











### 3.7 Routes











A route includes a unique route code, name, status, optional driver, optional vehicle, schedule date, and ordered route stops.











Each route stop can include an address, city, optional coordinates, status, optional shipment association, and estimated arrival.











### 3.8 Analytics











The operations summary endpoint calculates shipment totals, active shipments, delivered shipments, delayed shipments, available drivers, available vehicles, delivery rate, status distribution, and recent shipment records.











Metrics are derived from database records. The landing page's static marketing metrics are separate illustrative figures.











### 3.9 Notifications











The notification model stores a user, title, message, category, read state, and creation timestamp. The API scopes notification records to the current user and permits read-state updates.











---











## 4. Shipment status lifecycle











The current status vocabulary is:











| Value | Meaning |





| --- | --- |





| pending | Shipment record exists and is awaiting the next operation. |





| confirmed | Shipment has been confirmed for processing. |





| picked_up | Shipment has been collected. |





| in_transit | Shipment is moving through the delivery network. |





| out_for_delivery | Shipment is in the final delivery stage. |





| delivered | Shipment has been delivered. |





| delayed | Shipment has an operational delay. |





| cancelled | Shipment has been cancelled. |











The backend stores the current status on the shipment and the status history in ShipmentEvent records.











When the status changes through the shipment update endpoint, the backend creates an event containing the previous status and the new status. A delivered timestamp is recorded when a shipment first transitions to delivered.











---











## 5. Technical architecture











### 5.1 Frontend











The frontend lives in `frontend/`.











| Technology | Purpose |





| --- | --- |





| React | Component-based user interface |





| TypeScript | Static typing |





| Vite | Development server and production bundler |





| Tailwind CSS | Utility CSS foundation |





| Framer Motion | Motion and reveal effects |





| Lucide React | Interface icon set |





| React Router | Client-side navigation |





| Leaflet and React Leaflet | Interactive map rendering |





| Recharts | Operations chart components |











The frontend is separated into the public landing page, tracking page, and protected operations workspace.











API base URL:











- Environment variable: `VITE_API_URL`





- Local default: `http://127.0.0.1:8000`











### 5.2 Backend











The backend lives in `backend/`.











| Technology | Purpose |





| --- | --- |





| Python | Backend language |





| Django | Application framework |





| Django REST Framework | REST API |





| Simple JWT | Access and refresh token authentication |





| django-cors-headers | Cross-origin configuration |





| django-filter | API filtering |





| drf-spectacular | OpenAPI schema and Swagger UI |





| WhiteNoise | Static asset serving |





| Gunicorn | WSGI application server |





| psycopg | PostgreSQL driver |











The Django project package is `parcel_api`.











### 5.3 Database











The project supports:











- SQLite for local development when DATABASE_URL is empty.





- PostgreSQL for hosted environments.





- Neon as the intended hosted PostgreSQL provider.











When DATABASE_URL is configured, Django parses the PostgreSQL connection URL and defaults to SSL mode `require` unless another sslmode query parameter is supplied.











### 5.4 Backend application layout











~~~text





backend/





  parcel_api/





    settings.py





    urls.py





    asgi.py





    wsgi.py





  apps/





    accounts/





    customers/





    fleet/





    routes/





    shipments/





    analytics/





    notifications/





  manage.py





  requirements.txt





  .env.example





~~~











---











## 6. Django domain model











### User











Custom user model extending Django AbstractUser.











Important fields:





- username and standard Django authentication fields.





- role: admin, operations, or customer.











### Customer











Important fields:





- optional one-to-one user account.





- company_name.





- contact_name.





- email.





- phone.





- address.





- is_active.





- created_at and updated_at.











### Driver











Important fields:





- full_name.





- email.





- phone.





- license_number.





- status: available, on_route, or off_duty.











### Vehicle











Important fields:





- vehicle_code.





- plate_number.





- vehicle_type.





- make_model.





- capacity_kg.





- status: available, in_transit, or maintenance.











### Route











Important fields:





- route_code.





- name.





- status: planned, in_progress, completed, or cancelled.





- optional driver and vehicle.





- scheduled_date.





- optional created_by user.











### RouteStop











Important fields:





- route.





- optional shipment.





- sequence.





- address and city.





- optional latitude and longitude.





- status.





- optional estimated_arrival.











### Shipment











Important fields:





- unique tracking_number.





- customer.





- sender and recipient names and phone numbers.





- origin and destination addresses, cities, and countries.





- weight_kg.





- status.





- estimated_delivery and delivered_at.





- optional driver, vehicle, and route.





- created_at and updated_at.











### ShipmentEvent











Important fields:





- shipment.





- previous_status.





- new_status.





- note.





- location_label.





- optional latitude and longitude.





- optional created_by user.





- created_at.











### Notification











Important fields:





- user.





- title.





- message.





- category.





- is_read.





- created_at.











---











## 7. API reference











The API is rooted at `/api/`.











| Endpoint | Access | Purpose |





| --- | --- | --- |





| GET /api/health/ | Public | Service health check |





| POST /api/auth/token/ | Credentials required | Obtain JWT access and refresh tokens |





| POST /api/auth/token/refresh/ | Refresh token required | Refresh or rotate a token |





| GET /api/auth/me/ | Authenticated | Current user profile |





| GET /api/track/{tracking_number}/ | Public | Public shipment status and event history |





| /api/shipments/ | Authenticated; writes require operations role | Shipment list and detail operations |





| /api/customers/ | Operations role | Customer records |





| /api/drivers/ | Operations role | Driver records |





| /api/vehicles/ | Operations role | Vehicle records |





| /api/routes/ | Operations role | Route records |





| /api/notifications/ | Authenticated, user-scoped | Notification records and read state |





| GET /api/dashboard/summary/ | Operations role | Operational metrics and recent shipments |





| GET /api/schema/ | API schema | OpenAPI document |





| GET /api/docs/ | API documentation | Swagger UI |











The API uses page-number pagination with a default page size of 20. Search, ordering, and filtering are configured through Django REST Framework filter backends.











Common shipment query filters include status, customer, driver, vehicle, route, and destination_city. Search fields include tracking number, recipient name, sender name, destination city, and origin city.











---











## 8. Authentication and security











### Authentication flow











1. The user submits a username and password to `/api/auth/token/`.





2. The backend returns an access token and a refresh token.





3. The frontend stores the tokens for the authenticated session.





4. Protected API requests send the access token using the Bearer authorization scheme.





5. The refresh endpoint supports token rotation.











Current token settings:





- Access token lifetime: 20 minutes.





- Refresh token lifetime: 7 days.





- Refresh token rotation: enabled.





- Blacklisting after rotation: enabled through the Simple JWT token blacklist app.











### Security controls











- Backend permissions protect operational endpoints.





- Customer shipment querysets are scoped to the authenticated customer's profile.





- Public tracking uses a restricted serializer that excludes sender and recipient contact details.





- CORS origins are configurable through environment variables.





- Production DEBUG should be false.





- Production SECRET_KEY must be unique and secret.





- Production ALLOWED_HOSTS must contain only the backend hostnames.





- HTTPS should be enabled at the hosting layer.





- Environment files and credentials must never be committed.











The frontend is not a security boundary. All sensitive permissions must be checked by Django.











---











## 9. Visual design system











### Direction











Industrial logistics interface. The design is intentionally distinct from generic SaaS dashboards and uses strong typographic hierarchy, restrained motion, technical labels, and high-contrast operational states.











### Core palette











| Token | Use |





| --- | --- |





| Graphite / near-black | Main backgrounds |





| Dark charcoal | Cards and operational panels |





| Signal lime | Primary action, route lines, active states |





| Warm orange | In-transit or attention state |





| Muted grey-green | Secondary information and completed states |











### Typography











- Space Grotesk for display headings.





- DM Sans for interface and body copy.





- DM Mono for technical labels, IDs, status metadata, and small operational readouts.











### Hero composition











The hero uses a hybrid composition:





- Left side: product statement, description, tracking form, and supporting proof points.





- Right side: dominant full-height map visualization.





- The map is a key visual anchor, not a decorative thumbnail.











### Responsive behavior











The map moves below the hero copy on smaller screens. Navigation, cards, shipment rows, and operational tables adapt to tablet and mobile widths.











---











## 10. Demo dataset











Create the fictional showcase dataset from the backend directory:











~~~bash





python manage.py seed_demo





~~~











The command creates or refreshes:





- One fictional customer.





- One fictional driver.





- One fictional vehicle.





- One route with two route stops.





- Three shipment records with event history.











Stable public tracking references:











| Tracking reference | Origin | Destination | Example status |





| --- | --- | --- | --- |





| PRC-8F2A91C4D0 | Amsterdam | Rotterdam | in_transit |





| PRC-4D7B20A61E | Eindhoven | Antwerp | out_for_delivery |





| PRC-1C9E53B802 | Utrecht | Hamburg | delivered |











All names, addresses, contact details, route positions, and shipment records created by this command are fictional. They are intended only for product demonstrations and automated testing.











---











## 11. Local development











### Requirements











- Python 3.12 or a compatible supported Python release.





- Node.js compatible with the installed Vite release.





- npm.





- Git.











### Backend setup











Open a terminal:











~~~powershell





cd F:\Projects\parcel\backend





py -3.12 -m venv .venv





.venv\Scripts\Activate.ps1





python -m pip install --upgrade pip





python -m pip install -r requirements.txt





Copy-Item .env.example .env





python manage.py migrate





python manage.py seed_demo





python manage.py createsuperuser





python manage.py runserver





~~~











The backend is available at:











- API health: http://127.0.0.1:8000/api/health/





- Swagger UI: http://127.0.0.1:8000/api/docs/





- Django Admin: http://127.0.0.1:8000/admin/











### Frontend setup











Open a second terminal:











~~~powershell





cd F:\Projects\parcel\frontend





npm install





npm run dev





~~~











The Vite development server is available at http://127.0.0.1:5173/.











### Production build











~~~bash





npm run build





~~~











The production output is written to `frontend/dist/`.











---











## 12. Environment variables











### Backend











| Variable | Purpose |





| --- | --- |





| DJANGO_SECRET_KEY | Django signing secret |





| DJANGO_DEBUG | Debug mode; false in production |





| DJANGO_ALLOWED_HOSTS | Comma-separated backend hostnames |





| DJANGO_TIME_ZONE | Application time zone |





| DATABASE_URL | PostgreSQL connection URL; leave empty for local SQLite |





| CORS_ALLOWED_ORIGINS | Comma-separated allowed frontend origins |





| CSRF_TRUSTED_ORIGINS | Comma-separated trusted origins |











### Frontend











| Variable | Purpose |





| --- | --- |





| VITE_API_URL | Public base URL of the Django API |











The example environment files contain placeholders and local defaults only. Replace production values in the hosting dashboard or secure environment manager. Do not commit populated .env files.











---











## 13. Deployment model











### Frontend: Cloudflare Pages











Intended configuration:





- Root directory: `frontend`.





- Build command: `npm run build`.





- Build output directory: `dist`.





- Environment variable: `VITE_API_URL` set to the deployed Django API base URL.











### Database: Neon











Intended configuration:





- Create a PostgreSQL database.





- Store its connection URL in the backend DATABASE_URL variable.





- Preserve SSL requirements.





- Run Django migrations against the production database before serving traffic.











### Backend











Django must be deployed to a Python-compatible application host. The final backend provider and URL have not been configured yet.











Production configuration must include:





- DJANGO_DEBUG=false.





- A unique DJANGO_SECRET_KEY.





- Correct DJANGO_ALLOWED_HOSTS.





- Correct CORS_ALLOWED_ORIGINS for the Cloudflare Pages domain.





- Correct CSRF_TRUSTED_ORIGINS where required.





- DATABASE_URL for Neon.





- Static asset collection and a WSGI server such as Gunicorn.











Create the production administrator through the host's secure shell or management command. Do not hard-code credentials in source code or documentation.











---











## 14. Testing and quality checks











### Automated backend tests











Run:











~~~bash





python manage.py test apps.shipments





~~~











The current shipment API test suite covers:





- Public tracking without authentication.





- Exclusion of private sender and recipient fields from public tracking.





- Customer shipment data isolation.





- Customer restrictions on shipment creation.





- Operations user shipment creation and initial event creation.





- Authentication requirement for the dashboard summary.











### Project checks











~~~bash





python manage.py check





python manage.py makemigrations --check --dry-run





python manage.py migrate --noinput





npm run build





~~~











A successful local build does not verify production hosting, external database connectivity, or live GPS integrations.











---











## 15. Repository structure











~~~text





parcel/





  backend/





    apps/





      accounts/





      analytics/





      customers/





      fleet/





      notifications/





      routes/





      shipments/





    parcel_api/





    manage.py





    requirements.txt





    .env.example





  frontend/





    public/





    src/





      App.tsx





      Dashboard.tsx





      DashboardRouter.tsx





      TrackingPage.tsx





      main.tsx





    package.json





    .env.example





  docs/





    PROJECT_GUIDE.md





  README.md





  README.fa.md





  .gitignore





~~~











---











## 16. Verified implementation snapshot











**Verification date:** 2026-12-06











The following behavior has been implemented and checked locally:











- Django system check passes.





- Migration consistency check reports no pending model changes.





- Database migrations complete.





- The demo dataset command completes successfully.





- Public tracking returns seeded shipment records.





- CORS allows the local Vite origin.





- Protected dashboard endpoints reject unauthenticated requests.





- Six shipment and customer API tests pass.





- Frontend TypeScript compilation passes.





- Frontend production build passes.











The frontend includes the landing page, map hero, tracking form, tracking detail page, JWT login page, and operations workspace. The operations workspace provides overview and directory views; Django Admin is used for full record editing at this stage.











The current map routes and landing metrics are sample presentation data. Live GPS ingestion, real carrier connections, automated dispatch, customer notifications delivery, production hosting, and production database connectivity are not yet verified.
















## Frontend experience map (December 2026)









The public experience is structured as a multi-page product website:




- `/` — editorial homepage with the large regional network map, shipment lookup, network metrics and extended product-story sections.




- `/solutions` — capabilities and operational workflow overview.




- `/network` — network and connected-operations overview.




- `/company` — product positioning and operating principles.




- `/contact` — inquiry page with an interactive contact modal.




- `/track/:trackingNumber` — public shipment tracking and movement history.




- `/dashboard/login` — operations sign-in.




- `/dashboard` — operational overview and shipment metrics.




- `/dashboard/shipments`, `/dashboard/routes`, `/dashboard/customers`, `/dashboard/drivers`, `/dashboard/vehicles` — resource workspaces.









Interactive capability cards open detail modals and FAQ items expand inline. The visual system uses charcoal/petroleum surfaces, warm mineral-paper panels, signal-orange accents, Space Grotesk display typography and DM Mono operational labels. The homepage map remains the dominant full-height hero visual.









The public map uses illustrative demonstration data and must not be described as a live GPS feed. Live shipment status comes from the API tracking endpoint when a configured backend and database are connected.

## Handling website enquiries

Public contact requests are stored in the inquiries app and reviewed in Django Admin. The API accepts POST /api/inquiries/ with email, company, need (tracking, fleet, integration, or other), and optional message. Public submissions are rate-limited to 8 per hour per client IP. Inquiry records are never exposed through a public list endpoint.
