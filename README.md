# VibeVerse Simple

A beginner-friendly India-focused mood-based movie and music discovery website. Telugu is selected by default; users can switch to Hindi, Tamil, Malayalam, Kannada, Bengali, Marathi or Punjabi.

## Requirements
- Node.js 18 or newer (Node.js 22 LTS recommended)
- A TMDB API Read Access Token

## Setup
1. Extract this folder and open it in VS Code.
2. Open a terminal in this folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` (on Windows PowerShell):

   ```powershell
   Copy-Item .env.example .env
   ```

5. Open `.env` and paste your TMDB **API Read Access Token**:

   ```env
   TMDB_API_READ_ACCESS_TOKEN=your_long_token_here
   PORT=3000
   ```

6. Start the app:

   ```bash
   npm start
   ```

7. Open http://localhost:3000

## APIs
- TMDB: live movie discovery filtered to Indian-origin movies and the selected original language; requires your read access token.
- Apple iTunes Search API: song search and previews using the India storefront and selected language search term; no API key required.

Telugu is the default language. Select a different Indian language from the language dropdown. The TMDB token is only used by the backend and is not sent to the browser. Movie availability depends on TMDB metadata; music search results depend on the iTunes India catalogue and search matching.

## Troubleshooting
- If movies show "TMDB token missing", check that `.env` is in the same folder as `server.js` and that the variable name is exact.
- Restart `npm start` after changing `.env`.
- If TMDB returns 401, create/check your API Read Access Token in your TMDB account settings.
- Music search does not require a token.

## Attribution
This product uses the TMDB API but is not endorsed or certified by TMDB.
