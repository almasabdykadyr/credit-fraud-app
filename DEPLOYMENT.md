# Railway Deployment

This repository is an isolated monorepo. Deploy it as two Railway services.

## Backend service

- Root Directory: `/backend`
- Config File Path: `/backend/railway.toml`
- Public domain: generate one after the first deploy
- Required variables:

```env
CORS_ORIGINS=https://your-frontend.up.railway.app
```

The backend start command is:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Healthcheck path: `/health`

Python is pinned to `3.12` with `backend/.python-version` to match the local ML environment.

## Frontend service

- Root Directory: `/frontend`
- Config File Path: `/frontend/railway.toml`
- Public domain: generate one after the first deploy
- Required variables:

```env
VITE_API_BASE_URL=https://your-backend.up.railway.app
```

The frontend build command is:

```bash
npm run build
```

The frontend start command is:

```bash
npm run start
```

## Order

1. Deploy the backend service and generate its public domain.
2. Set `VITE_API_BASE_URL` on the frontend service to the backend domain.
3. Deploy the frontend service and generate its public domain.
4. Set `CORS_ORIGINS` on the backend service to the frontend domain.
5. Redeploy the backend service.

Railway docs note that when using Root Directory in a monorepo, config file paths are still absolute from the repository root, so use `/backend/railway.toml` and `/frontend/railway.toml`.
