require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_TOKEN = process.env.TMDB_API_READ_ACCESS_TOKEN;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

const moodGenres = {
  Happy: [35, 16, 10751],
  Sad: [18, 10749],
  Bored: [12, 28, 878],
  Angry: [28, 53],
  Romantic: [10749, 35, 18],
  Energetic: [28, 12, 10402]
};

const languages = {
  te: "Telugu", hi: "Hindi", ta: "Tamil", ml: "Malayalam",
  kn: "Kannada", bn: "Bengali", mr: "Marathi", pa: "Punjabi"
};

const musicTerms = {
  Happy: "happy hits", Sad: "sad songs", Bored: "feel good music",
  Angry: "rock", Romantic: "love songs", Energetic: "workout music"
};

app.get("/api/movies/:mood", async (req, res) => {
  try {
    if (!TMDB_TOKEN) {
      return res.status(503).json({ error: "TMDB token missing. Add it to your .env file." });
    }
    const mood = req.params.mood;
    const genres = moodGenres[mood];
    const language = req.query.language || "te";
    if (!genres) return res.status(400).json({ error: "Unknown mood." });
    if (!languages[language]) return res.status(400).json({ error: "Unsupported Indian language." });

    const url = new URL("https://api.themoviedb.org/3/discover/movie");
    url.searchParams.set("with_genres", genres.join(","));
    url.searchParams.set("sort_by", "popularity.desc");
    url.searchParams.set("include_adult", "false");
    url.searchParams.set("language", "en-US");
    url.searchParams.set("with_original_language", language);
    url.searchParams.set("with_origin_country", "IN");
    url.searchParams.set("region", "IN");
    url.searchParams.set("page", "1");

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${TMDB_TOKEN}`, accept: "application/json" }
    });
    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ error: "TMDB request failed. Check your token and API access.", detail });
    }
    const data = await response.json();
    res.json((data.results || []).slice(0, 12).map(movie => ({
      id: movie.id,
      title: movie.title,
      overview: movie.overview,
      rating: movie.vote_average,
      year: movie.release_date ? movie.release_date.slice(0, 4) : "N/A",
      poster: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
      url: `https://www.themoviedb.org/movie/${movie.id}`
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load movies. Please try again." });
  }
});

app.get("/api/music/:mood", async (req, res) => {
  try {
    const moodTerm = musicTerms[req.params.mood];
    const language = req.query.language || "te";
    if (!moodTerm) return res.status(400).json({ error: "Unknown mood." });
    if (!languages[language]) return res.status(400).json({ error: "Unsupported Indian language." });
    const languageName = languages[language];
    const term = `${languageName} ${moodTerm}`;
    const url = new URL("https://itunes.apple.com/search");
    url.searchParams.set("term", term);
    url.searchParams.set("country", "IN");
    url.searchParams.set("entity", "song");
    url.searchParams.set("limit", "12");
    const response = await fetch(url);
    if (!response.ok) return res.status(502).json({ error: "Music service is temporarily unavailable." });
    const data = await response.json();
    res.json((data.results || []).map(song => ({
      id: song.trackId,
      title: song.trackName,
      artist: song.artistName,
      album: song.collectionName,
      artwork: song.artworkUrl100,
      preview: song.previewUrl,
      url: song.trackViewUrl
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not load songs. Please try again." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`VibeVerse is running at http://localhost:${PORT}`);
  if (!TMDB_TOKEN) console.log("TMDB token not set. Add it to .env to enable live movies.");
});
