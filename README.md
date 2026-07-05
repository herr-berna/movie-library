# Biblioteca de Filmes

A full-stack movie catalog application. The frontend lets users browse and search movies from TMDb, create an account, log in, and save favorite movies. The backend stores users and favorite IMDb IDs only; movie metadata is fetched from OMDb when needed.

## Features

- Browse popular movies from TMDb
- Search movies with debounced input
- View movie details, including poster, overview, runtime, genres, and rating
- Register and log in with JWT authentication
- Save and remove favorite movies
- View a user profile with saved favorite movie details
- PostgreSQL database for users and favorites
- Alembic migrations for backend schema management
- Docker Compose setup for FastAPI and PostgreSQL
- FastAPI Swagger docs at `/docs`

## Tech Stack

Frontend:
- React 18
- TypeScript
- Vite
- React Router
- Plain CSS
- TMDb API for browsing and movie details

Backend:
- FastAPI
- SQLAlchemy 2.x
- PostgreSQL
- Alembic
- JWT authentication
- bcrypt password hashing
- Pydantic
- python-dotenv
- OMDb API for favorite validation and favorite detail rendering

## Project Structure

```text
.
├── backend/
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── favorites.py
│   │   │   └── users.py
│   │   ├── services/
│   │   │   └── omdb.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── dependencies.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── security.py
│   │   └── settings.py
│   ├── tests/
│   ├── Dockerfile
│   ├── alembic.ini
│   └── requirements.txt
├── src/
│   ├── components/
│   │   ├── AppHeader.tsx
│   │   ├── MovieCard.tsx
│   │   └── SearchBar.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── Home.tsx
│   │   ├── MovieDetails.tsx
│   │   └── Profile.tsx
│   ├── services/
│   │   ├── backendApi.ts
│   │   └── movieApi.ts
│   ├── types/
│   │   └── movie.ts
│   ├── App.css
│   ├── App.tsx
│   └── main.tsx
├── docker-compose.yml
└── package.json
```

## Environment Variables

Copy the example file:

```powershell
Copy-Item .env.example .env
```

Configure these values in `.env`:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key
VITE_API_BASE_URL=http://localhost:8000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/moviesdb
JWT_SECRET_KEY=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
OMDB_API_KEY=your_omdb_api_key
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

API keys:
- TMDb key: https://www.themoviedb.org/settings/api
- OMDb key: https://www.omdbapi.com/apikey.aspx

Important: `VITE_TMDB_API_KEY` and `OMDB_API_KEY` are different keys from different services.

## Running the App

Install frontend dependencies:

```powershell
npm install
```

Start the backend and database:

```powershell
docker compose up -d --build
```

The backend will:
- start PostgreSQL on `localhost:5432`
- run Alembic migrations automatically
- start FastAPI on `localhost:8000`

Start the frontend:

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

API docs:

```text
http://localhost:8000/docs
```

## Main Frontend Routes

- `/` - movie catalog and search
- `/movie/:id` - movie details and favorite action
- `/auth` - register and login
- `/profile` - authenticated user profile and favorite library

Favoriting happens on the movie details page because TMDb includes the IMDb ID in the details response. The backend needs that IMDb ID to validate the movie with OMDb.

## Backend API

Authentication:
- `POST /auth/register`
- `POST /auth/login`

Users:
- `GET /users/me`

Favorites:
- `GET /favorites`
- `POST /favorites`
- `DELETE /favorites/{imdb_id}`
- `GET /favorites/details`

Health:
- `GET /health`

## Database

The backend stores only:

- users
- favorite IMDb IDs per user

It does not permanently store movie metadata. Titles, posters, years, genres, runtime, and IMDb ratings are requested from OMDb when `/favorites/details` is called.

Tables:
- `users`
- `favorites`

The `favorites` table has a unique constraint on `(user_id, imdb_id)` so one user cannot favorite the same movie twice.

## Testing

Run backend tests:

```powershell
pytest backend\tests -p no:cacheprovider
```

Run frontend production build:

```powershell
npm run build
```

On Windows PowerShell, if `npm` is blocked by script execution policy, use:

```powershell
npm.cmd run build
```

## Useful Docker Commands

Start or rebuild:

```powershell
docker compose up -d --build
```

Check containers:

```powershell
docker compose ps
```

View API logs:

```powershell
docker compose logs api --tail 80
```

Stop containers:

```powershell
docker compose down
```

## Troubleshooting

### OMDb API key is not configured

Make sure `.env` contains:

```env
OMDB_API_KEY=your_omdb_api_key
```

Then restart Docker:

```powershell
docker compose up -d --build
```

### TMDb API key warning

Make sure `.env` contains:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key
```

Restart the frontend dev server after changing Vite environment variables.

### Cannot access the backend from the frontend

Check:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Also confirm the backend is healthy:

```powershell
Invoke-RestMethod -Uri http://localhost:8000/health
```

### PowerShell blocks npm

Use `npm.cmd`:

```powershell
npm.cmd run dev
npm.cmd run build
```

## To run without docker:

1. Install Requirements
You need:
Node.js
Python 3.12+
PostgreSQL
2. Create Database
In PostgreSQL, create a database:
CREATE DATABASE moviesdb;
3. Configure .env
Use a local PostgreSQL URL:
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/moviesdb
JWT_SECRET_KEY=replace-with-a-long-random-secret
OMDB_API_KEY=your_omdb_api_key
VITE_TMDB_API_KEY=your_tmdb_api_key
VITE_API_BASE_URL=http://localhost:8000
4. Install Backend Dependencies
From the project root:
pip install -r backend\requirements.txt
5. Run Migrations
cd backend
alembic upgrade head
6. Start Backend
Still inside backend:
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
API docs:
http://localhost:8000/docs
7. Start Frontend
In another terminal, from the project root:
npm install
npm run dev
Frontend:
http://localhost:5173
If PowerShell blocks npm, use npm.cmd run dev.


## License

MIT
