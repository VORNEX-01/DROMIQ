# DROMIQ Deployment Checklist

This project is prepared for a split deployment:

- Frontend: Cloudflare Pages
- Backend: a Python-compatible application host
- Database: Neon PostgreSQL

## 1. Create the GitHub repository

Create a **private** repository named `dromiq` under the VORNEX-01 account. Do not add a README, license, or .gitignore during creation because these files already exist locally.

After creating it, connect the local repository and push the initial branch:

```bash
git remote add origin https://github.com/VORNEX-01/dromiq.git
git branch -M main
git push -u origin main
```

Review the repository visibility and owner before pushing.

## 2. Backend service

Set the backend service root directory to `backend`.

Build/install command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
gunicorn parcel_api.wsgi:application --bind 0.0.0.0:$PORT
```

The repository includes a `backend/Procfile` with the same start command.

Configure these environment variables in the backend host:

| Variable | Value |
| --- | --- |
| `DJANGO_SECRET_KEY` | Generate a unique secret; never commit it |
| `DJANGO_DEBUG` | `false` |
| `DJANGO_ALLOWED_HOSTS` | Backend hostname, without scheme |
| `DJANGO_SECURE_SSL_REDIRECT` | `true` |
| `DJANGO_SECURE_HSTS_SECONDS` | `31536000` after HTTPS is confirmed |
| `DATABASE_URL` | Neon PostgreSQL connection URL |
| `CORS_ALLOWED_ORIGINS` | Exact Cloudflare Pages origin, including https |
| `CSRF_TRUSTED_ORIGINS` | Exact trusted HTTPS origins |

Release commands, executed once the service is configured:

```bash
python manage.py migrate
python manage.py collectstatic --noinput
```

Health endpoint: `/api/health/`

API documentation: `/api/docs/`

## 3. Neon database

Create a PostgreSQL database and copy its pooled or direct connection URL into the backend host's `DATABASE_URL` setting. Keep the credential private. Ensure SSL is enabled; the Django settings default PostgreSQL connections to `sslmode=require`.

## 4. Cloudflare Pages

Set the project root directory to `frontend`.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `VITE_API_URL=https://YOUR-BACKEND-HOST` |

Replace the API URL with the actual deployed backend origin. Do not include a trailing slash.

## 5. Final verification

- Confirm `/api/health/` returns HTTP 200 over HTTPS.
- Confirm the frontend loads over HTTPS.
- Confirm public tracking and inquiry submission reach the backend.
- Confirm login, shipment management, resources, notifications, and analytics work with a real authorized account.
- Confirm CORS permits only the deployed frontend origin.
- Confirm production has `DEBUG=false`, a unique secret, valid allowed hosts, and HTTPS.
- Check logs for failed migrations, database connection errors, and static asset errors.

Do not use demo seed data as production data. Do not place secrets in GitHub, frontend variables, source files, or this checklist.
