export default function MovieGrid({ movies, onEdit, onDelete, onToggleWatched, onAdd }) {
  if (movies.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🎬</div>
        <div className="empty-title">No movies here yet</div>
        <div className="empty-sub">Start building your vault</div>
        <button className="add-btn" style={{ marginTop: 16 }} onClick={onAdd}>+ Add Movie</button>
      </div>
    );
  }

  return (
    <div className="movie-grid">
      {movies.map(movie => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleWatched={onToggleWatched}
        />
      ))}
    </div>
  );
}

const PLATFORM_COLORS = {
  "Netflix": "#E50914",
  "Prime Video": "#00A8E0",
  "Apple TV+": "#555",
  "Disney+": "#113CCF",
  "Hotstar": "#1F80E0",
  "Mubi": "#1D1D1B",
  "Theatre": "#9C6B2E",
  "Other": "#555",
};

function StarRating({ rating }) {
  return (
    <div className="star-rating">
      {[1,2,3,4,5,6,7,8,9,10].map(n => (
        <span key={n} className={`star ${n <= rating ? "filled" : ""}`}>★</span>
      ))}
      <span className="rating-num">{rating}/10</span>
    </div>
  );
}

function MovieCard({ movie, onEdit, onDelete, onToggleWatched }) {
  const platformColor = PLATFORM_COLORS[movie.platform] || "#555";

  return (
    <div className={`movie-card ${movie.watched ? "watched" : "unwatched"}`}>
      <div className="card-top">
        <div className="card-header">
          <h3 className="movie-title">{movie.title}</h3>
          <div className="card-actions">
            <button className="icon-btn" title="Edit" onClick={() => onEdit(movie)}>✏️</button>
            <button className="icon-btn del" title="Remove" onClick={() => onDelete(movie.id)}>🗑️</button>
          </div>
        </div>

        <div className="movie-meta">
          {movie.director && <span className="meta-item">🎬 {movie.director}</span>}
          {movie.year && <span className="meta-item">📅 {movie.year}</span>}
          {movie.language && <span className="meta-item">🌐 {movie.language}</span>}
        </div>

        <div className="tag-row">
          {movie.genres?.map(g => <span key={g} className="tag tag-genre">{g}</span>)}
          {movie.moods?.map(m => <span key={m} className="tag tag-mood">{m}</span>)}
        </div>

        {movie.platform && (
          <div className="platform-badge" style={{ background: platformColor + "22", color: platformColor, borderColor: platformColor + "55" }}>
            {movie.platform}
          </div>
        )}
      </div>

      <div className="card-bottom">
        {movie.watched && movie.rating && <StarRating rating={movie.rating} />}
        {movie.watched && movie.review && (
          <div className="review-text">"{movie.review}"</div>
        )}

        <button
          className={`watch-toggle ${movie.watched ? "mark-unwatched" : "mark-watched"}`}
          onClick={() => onToggleWatched(movie.id)}
        >
          {movie.watched ? "✓ Watched" : "Mark as Watched"}
        </button>
      </div>
    </div>
  );
}
