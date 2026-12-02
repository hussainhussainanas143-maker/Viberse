let selectedMood = "Happy";
let selectedLanguage = "te";
const languageSelect = document.getElementById("language");
languageSelect.addEventListener("change", () => {
  selectedLanguage = languageSelect.value;
  statusEl.textContent = `${languageSelect.options[languageSelect.selectedIndex].text} selected. Choose a mood and discover.`;
});
const moodButtons = document.querySelectorAll(".mood");
const statusEl = document.getElementById("status");

moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    moodButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    selectedMood = button.dataset.mood;
    statusEl.textContent = `${selectedMood} mood selected. Click Discover my vibe.`;
  });
});

document.getElementById("discover").addEventListener("click", () => discover());

async function discover() {
  const moviesEl = document.getElementById("movies");
  const musicEl = document.getElementById("music");
  statusEl.textContent = `Finding ${languageSelect.options[languageSelect.selectedIndex].text} recommendations for your ${selectedMood.toLowerCase()} mood...`;
  moviesEl.innerHTML = '<div class="empty">Loading movies...</div>';
  musicEl.innerHTML = '<div class="empty">Loading music...</div>';

  const [movieResult, musicResult] = await Promise.allSettled([
    fetch(`/api/movies/${selectedMood}?language=${selectedLanguage}`).then(r => r.json().then(data => {
      if (!r.ok) throw new Error(data.error || "Movie request failed");
      return data;
    })),
    fetch(`/api/music/${selectedMood}?language=${selectedLanguage}`).then(r => r.json().then(data => {
      if (!r.ok) throw new Error(data.error || "Music request failed");
      return data;
    }))
  ]);

  if (movieResult.status === "fulfilled") {
    const movies = movieResult.value;
    moviesEl.innerHTML = movies.length ? movies.map(movie => `
      <article class="movie">
        ${movie.poster ? `<img src="${movie.poster}" alt="${escapeHtml(movie.title)} poster" loading="lazy">` : '<div class="empty">No poster</div>'}
        <div class="movie-info">
          <h3>${escapeHtml(movie.title)}</h3>
          <div class="meta">${movie.year} · ⭐ ${Number(movie.rating || 0).toFixed(1)}</div>
          <p>${escapeHtml(movie.overview || "No description available.")}</p>
          <a href="${movie.url}" target="_blank" rel="noopener noreferrer">View movie ↗</a>
        </div>
      </article>`).join("") : '<div class="empty">No movies found for this mood.</div>';
  } else {
    moviesEl.innerHTML = `<div class="empty">${escapeHtml(movieResult.reason.message)}</div>`;
  }

  if (musicResult.status === "fulfilled") {
    const songs = musicResult.value;
    musicEl.innerHTML = songs.length ? songs.map(song => `
      <article class="song">
        <img src="${song.artwork || ""}" alt="Album artwork" loading="lazy">
        <div style="min-width:0;flex:1">
          <h3>${escapeHtml(song.title || "Unknown track")}</h3>
          <p>${escapeHtml(song.artist || "Unknown artist")}</p>
          <a href="${song.url}" target="_blank" rel="noopener noreferrer">Open song ↗</a>
          ${song.preview ? `<audio controls preload="none" src="${song.preview}"></audio>` : ""}
        </div>
      </article>`).join("") : '<div class="empty">No songs found.</div>';
  } else {
    musicEl.innerHTML = `<div class="empty">${escapeHtml(musicResult.reason.message)}</div>`;
  }

  statusEl.textContent = `Indian ${languageSelect.options[languageSelect.selectedIndex].text} recommendations loaded for your ${selectedMood.toLowerCase()} mood.`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
}
