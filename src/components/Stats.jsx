export default function Stats({ movies }) {
  const watched = movies.filter(m => m.watched);
  const unwatched = movies.filter(m => !m.watched);
  const rated = watched.filter(m => m.rating > 0);
  const avgRating = rated.length ? (rated.reduce((a, m) => a + m.rating, 0) / rated.length).toFixed(1) : "—";

  // Genre breakdown
  const genreCounts = {};
  movies.forEach(m => m.genres?.forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1; }));
  const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxGenre = topGenres[0]?.[1] || 1;

  // Language breakdown
  const langCounts = {};
  movies.forEach(m => { if (m.language) langCounts[m.language] = (langCounts[m.language] || 0) + 1; });
  const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  // Platform breakdown
  const platCounts = {};
  movies.forEach(m => { if (m.platform) platCounts[m.platform] = (platCounts[m.platform] || 0) + 1; });
  const topPlats = Object.entries(platCounts).sort((a, b) => b[1] - a[1]);

  // Rating distribution
  const ratingDist = Array(10).fill(0);
  rated.forEach(m => { ratingDist[m.rating - 1]++; });
  const maxRating = Math.max(...ratingDist, 1);

  // Mood counts
  const moodCounts = {};
  movies.forEach(m => m.moods?.forEach(mood => { moodCounts[mood] = (moodCounts[mood] || 0) + 1; }));
  const topMoods = Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);

  if (movies.length === 0) {
    return (
      <div>
        <div className="page-header"><div className="page-title">Stats</div></div>
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <div className="empty-title">No data yet</div>
          <div className="empty-sub">Add some movies to see your stats</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Your Stats</div>
        <div className="page-sub">A look at your movie habits</div>
      </div>

      {/* Summary cards */}
      <div className="stats-summary">
        <StatCard label="Total Movies" value={movies.length} color="gold" />
        <StatCard label="Watched" value={watched.length} color="green" />
        <StatCard label="Watchlist" value={unwatched.length} color="blue" />
        <StatCard label="Avg Rating" value={avgRating} color="red" />
      </div>

      <div className="stats-grid">
        {/* Genre bar chart */}
        {topGenres.length > 0 && (
          <div className="stats-card wide">
            <div className="stats-card-title">Top Genres</div>
            <div className="bar-chart">
              {topGenres.map(([genre, count]) => (
                <div key={genre} className="bar-row">
                  <span className="bar-label">{genre}</span>
                  <div className="bar-track">
                    <div className="bar-fill gold" style={{ width: `${(count / maxGenre) * 100}%` }} />
                  </div>
                  <span className="bar-count">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rating distribution */}
        {rated.length > 0 && (
          <div className="stats-card">
            <div className="stats-card-title">Rating Distribution</div>
            <div className="rating-dist">
              {ratingDist.map((count, i) => (
                <div key={i} className="dist-col">
                  <div className="dist-bar-wrap">
                    <div className="dist-bar" style={{ height: `${(count / maxRating) * 100}%` }} />
                  </div>
                  <span className="dist-label">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {topLangs.length > 0 && (
          <div className="stats-card">
            <div className="stats-card-title">Languages</div>
            <div className="donut-list">
              {topLangs.map(([lang, count]) => (
                <div key={lang} className="donut-row">
                  <span className="donut-label">{lang}</span>
                  <div className="donut-bar-track">
                    <div className="donut-bar-fill blue" style={{ width: `${(count / movies.length) * 100}%` }} />
                  </div>
                  <span className="donut-count">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Platforms */}
        {topPlats.length > 0 && (
          <div className="stats-card">
            <div className="stats-card-title">Where You Watch</div>
            <div className="platform-list">
              {topPlats.map(([plat, count]) => (
                <div key={plat} className="plat-row">
                  <span className="plat-name">{plat}</span>
                  <span className="plat-count">{count} {count === 1 ? "movie" : "movies"}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mood tags */}
        {topMoods.length > 0 && (
          <div className="stats-card">
            <div className="stats-card-title">Your Mood Profile</div>
            <div className="mood-cloud">
              {topMoods.map(([mood, count]) => (
                <span key={mood} className="mood-tag" style={{ fontSize: `${0.7 + count * 0.12}rem` }}>
                  {mood} <sup>{count}</sup>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
