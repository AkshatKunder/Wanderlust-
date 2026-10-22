# Wanderlust

A vacation-rental marketplace similar to Airbnb. The Express, MongoDB, Cloudinary, and Passport Local session stack is unchanged. The primary UI is now a React app in `client/` that talks to JSON APIs under `/api`.

## Architecture

- **Backend:** Node.js, Express, MongoDB, Passport sessions, Cloudinary uploads
- **Frontend:** Vite + React + React Router + Tailwind CSS in `client/`
- **Auth:** Existing Passport Local sessions with `credentials: "include"` cookies (not JWT)

The original EJS routes remain available for now. The React app uses only `/api` endpoints.

## Environment variables

Copy `.env.example` to `.env` in the project root and fill in real values. Do not commit `.env`.

| Variable | Purpose |
| --- | --- |
| `ATLASDB_URL` | MongoDB connection string |
| `SECRET` | Express session secret |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |
| `PORT` | Express port (default `8080`) |
| `CLIENT_ORIGIN` | React origin for CORS (default `http://localhost:5173`) |

## Local startup

Install backend dependencies from the repo root, then install the React app:

```bash
npm install
cd client
npm install
cd ..
```

Run Express and Vite in two terminals:

```bash
npm run dev
```

```bash
npm run client
```

- API and legacy EJS: http://localhost:8080
- React app: http://localhost:5173

Vite proxies `/api` to Express on port 8080, so session cookies work on the same browser origin during development.

## API conventions

Successful responses:

```json
{ "data": {} }
```

Failures:

```json
{ "error": { "message": "..." } }
```

Useful endpoints:

- `GET /api/listings`
- `GET /api/listings/:id`
- `POST /api/listings` (multipart, logged in)
- `PATCH /api/listings/:id` (multipart, owner)
- `DELETE /api/listings/:id` (owner)
- `POST /api/listings/:id/reviews`
- `DELETE /api/listings/:id/reviews/:reviewId`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
