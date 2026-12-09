# Wanderlust

A full-stack vacation-rental marketplace, inspired by Airbnb. Hosts list their stays with a photo, and travellers browse, search and leave reviews.

**Live site:** [wanderlust-six-black.vercel.app](https://wanderlust-six-black.vercel.app)

![Wanderlust home page](docs/screenshot.jpg)

## Features

- **Browse and search** stays by title, city or country, filter by category, and sort by price or rating.
- **Host a stay:** create, edit and delete your own listings with a cover photo. Large photos are resized in the browser before upload.
- **Reviews:** signed-in guests rate stays from 1 to 5 stars and leave comments. Authors can delete their own reviews.
- **Accounts:** sign up, log in and log out, with sessions stored in MongoDB.
- **Permissions:** only the owner can change a listing, and only the author can delete a review.
- **Light and dark themes**, a responsive layout for phones, and keyboard and screen reader support.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Vite 8, Lucide icons |
| Backend | Node.js, Express 5, Passport (local strategy), Joi validation |
| Database | MongoDB Atlas with Mongoose, sessions in `connect-mongo` |
| Images | Cloudinary, uploaded through Multer |
| Hosting | Vercel: the React site is static, and the API runs as a function in Mumbai |

## Project structure

```text
Wanderlust/
├── client/               React frontend (Vite)
│   └── src/
│       ├── pages/        Home, listing detail, listing form, login, signup
│       ├── components/   Layout, listing cards, shared UI
│       ├── context/      Auth, theme and toast state
│       └── services/     API client
├── api/index.js          Vercel function entry for the Express app
├── app.js                Express app: sessions, auth, routes
├── routes/api/           JSON API used by the React frontend
├── controllers/api/      API handlers for listings, reviews and auth
├── models/               Mongoose models: Listing, Review, User
├── expressMiddleware.js  Auth, ownership and validation middleware
├── schema.js             Joi validation schemas
├── routes/, views/       Original server-rendered EJS version (local only)
├── init/                 Sample data and a seeding script
└── vercel.json           Build, routing and region settings
```

## Running locally

You need Node.js 22, a MongoDB database (local or Atlas) and a Cloudinary account for photo uploads.

1. **Install dependencies** for the API and the frontend:

   ```bash
   npm install
   npm install --prefix client
   ```

2. **Create a `.env` file** in the project root, using `.env.example` as a template:

   | Variable | Purpose |
   |---|---|
   | `ATLASDB_URL` | MongoDB connection string |
   | `SECRET` | Secret used to sign session cookies |
   | `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | Cloudinary credentials |
   | `PORT` | Optional. API port, default `8080` |
   | `CLIENT_ORIGIN` | Optional. Frontend URL allowed by CORS, default `http://localhost:5173` |

3. **Start the API** on port 8080:

   ```bash
   npm run dev
   ```

4. **Start the frontend** in a second terminal:

   ```bash
   npm run client
   ```

   Open [localhost:5173](http://localhost:5173). Vite forwards `/api` requests to the API.

### Sample data

`init/index.js` loads the sample listings from `init/data.js` into a local MongoDB at `mongodb://127.0.0.1:27017/wanderlust`. **It deletes every existing listing first**, so never point it at a database you want to keep. Change the hard-coded `owner` ID in that file to a user that exists in your database before running:

```bash
node init/index.js
```

## API

All responses are JSON. Routes marked 🔒 need a logged-in session.

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/listings?q=&category=` | List listings, with optional search and category |
| `GET` | `/api/listings/:id` | One listing, with its reviews |
| `POST` | `/api/listings` 🔒 | Create a listing (multipart form with an `image` file) |
| `PATCH` | `/api/listings/:id` 🔒 | Update your listing; the photo is optional |
| `DELETE` | `/api/listings/:id` 🔒 | Delete your listing and its reviews |
| `POST` | `/api/listings/:id/reviews` 🔒 | Add a review |
| `DELETE` | `/api/listings/:id/reviews/:reviewId` 🔒 | Delete your review |
| `POST` | `/api/auth/signup` | Create an account and log in |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/logout` | Log out |
| `GET` | `/api/auth/me` | The current user, or `null` |

## Deployment

The project deploys to Vercel from the `main` branch, as one project serving both the site and the API:

- `vercel.json` builds the React app into `client/dist`, sends `/api/*` to the Express function in `api/index.js`, and serves `index.html` for every other route.
- Add the variables from step 2 under the Vercel project's environment variables.
- MongoDB Atlas must allow connections from Vercel. Its IP addresses change, so the Atlas access list needs `0.0.0.0/0`, protected by a strong database password.
- Vercel limits request bodies to 4.5 MB, which is why the frontend shrinks large photos before uploading them.

## Author

Built by [AkshatKunder](https://github.com/AkshatKunder).
