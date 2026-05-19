# Biblioteca de Filmes 🎬

A minimal, clean movie library web app built with **React** + **TypeScript** + **Vite**. Browse popular movies, search by title, and view detailed information about each film. Inspired by movie catalog UIs but focused purely on information browsing.

## Features ✨

- **Home Page**: Browse popular movies in a responsive grid layout
- **Search**: Real-time search with 400ms debounce
- **Movie Details**: Click any movie to see full information:
  - Large poster image
  - Title, overview, and genres
  - Release date, runtime, and rating
- **Dark Theme**: Sleek, modern interface inspired by streaming platforms
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Loading & Error States**: Friendly feedback for users
- **Zero Dependencies**: Uses only React, React Router, and vanilla CSS

## Tech Stack 🛠️

- **React 18** - UI library with hooks
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **React Router v6** - Client-side routing
- **Plain CSS** - No Tailwind, no UI frameworks
- **TMDb API** - Movie data source

## Project Structure 📁

```
src/
├── components/
│   ├── MovieCard.tsx        # Reusable movie card component
│   └── SearchBar.tsx        # Search input with debounce
├── pages/
│   ├── Home.tsx             # Main browsing page
│   └── MovieDetails.tsx     # Movie details page
├── services/
│   └── movieApi.ts          # API fetch functions & helpers
├── types/
│   └── movie.ts             # TypeScript interfaces
├── App.tsx                  # Main router component
├── App.css                  # All styling
└── main.tsx                 # Entry point
```

## Setup Instructions 🚀

### 1. Prerequisites

Ensure you have Node.js 16+ installed:
```bash
node --version
npm --version
```

### 2. Get a TMDb API Key

1. Visit [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
2. Create a free account (or log in)
3. Request an API key (choose "Developer" option)
4. Copy your API key

### 3. Clone/Download the Project

```bash
cd d:\SENAC\26.1\frameworks\biblioteca-filmes
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Create Environment File

Copy `.env.example` to `.env`:

```bash
# On Windows (PowerShell)
Copy-Item .env.example .env

# On Windows (Command Prompt)
copy .env.example .env

# On macOS/Linux
cp .env.example .env
```

Then open `.env` and add your TMDb API key:

```env
VITE_TMDB_API_KEY=your_actual_api_key_here
```

**⚠️ Important**: Replace `your_actual_api_key_here` with your actual key from TMDb.

### 6. Start Development Server

```bash
npm run dev
```

The app will be available at: **http://localhost:5173**

## Available Commands 📟

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## How to Use 📖

1. **Homepage**: Opens to a grid of popular movies
2. **Search**: Type in the search bar to filter by movie title (auto-debounced)
3. **Movie Details**: Click any movie card to see full information
4. **Back**: Click "← Voltar" button to return to homepage

## API Reference 📡

This app uses **The Movie Database (TMDb) API**:
- **Documentation**: [https://www.themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
- **Free tier**: Unlimited requests
- **Rate limit**: 40 requests per 10 seconds

## Code Examples 💡

### Fetching Movies

```typescript
// From src/services/movieApi.ts
import { getPopularMovies, searchMovies } from './services/movieApi';

// Get popular movies
const data = await getPopularMovies(page);

// Search for movies
const results = await searchMovies('Inception', page);
```

### Creating a Custom Component

```typescript
// Example: Adding a new component
import { useState, useEffect } from 'react';
import { Movie } from '../types/movie';

export default function MyComponent() {
  const [movies, setMovies] = useState<Movie[]>([]);

  return (
    <div>
      {movies.map(movie => (
        <div key={movie.id}>{movie.title}</div>
      ))}
    </div>
  );
}
```

## Styling 🎨

All styles are in `src/App.css` with a dark theme:
- Background: `#0f0f0f` (near black)
- Text: `#e0e0e0` (light gray)
- Accent: `#ffc107` (yellow/gold for ratings)
- Card bg: `#1a1a1a` (dark gray)

To customize colors, edit the CSS variables in `App.css`.

## Troubleshooting 🔧

### "API key not set" Warning
- Check `.env` file exists
- Verify `VITE_TMDB_API_KEY=your_key` is correct
- Restart dev server after updating `.env`

### CORS Errors
- The TMDb API is CORS-enabled
- If issues occur, ensure your API key is valid

### Blank Page on Load
- Open browser console (F12)
- Check for red errors
- Verify API key is set and valid

### Slow Build/Dev
- Delete `node_modules` and run `npm install` again
- Clear Vite cache: delete `.vite` folder

## Future Enhancements 🚀

Ideas for extending the project:
- ⭐ Add favorites/watchlist (localStorage)
- 🎬 Show similar movies recommendations
- 📊 Add movie reviews and comments
- 🎭 Filter by genre, rating, year
- 🌙 Toggle light/dark theme
- 📱 Add PWA support for offline use

## License 📜

MIT - Feel free to use and modify!

## Resources 🔗

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [React Router](https://reactrouter.com/)
- [TMDb API Docs](https://developer.themoviedb.org/docs)

---

**Made with ❤️ for learning React + TypeScript**

Have questions? Check the code comments or the component files for detailed explanations!
