import { useState, useEffect, useMemo } from "react";
import MovieGrid from "./components/MovieGrid";
import MovieForm from "./components/MovieForm";
import Stats from "./components/Stats";
import Favourites from "./components/Favourites";
import "./App.css";

const NAV = [
  { id: "all", label: "All Movies", icon: "🎬" },
  { id: "watchlist", label: "Watchlist", icon: "🕒" },
  { id: "watched", label: "Watched", icon: "✓" },
  { id: "favourites", label: "Favourites", icon: "⭐" },
  { id: "stats", label: "Stats", icon: "📊" },
];

const SORT_OPTIONS = [
  { value: "recent", label: "Recently Added" },
  { value: "rating", label: "Rating" },
  { value: "year", label: "Year" },
  { value: "title", label: "Title A–Z" },
];

export default function App() {
  const [page, setPage] = useState("all");
  const [movies, setMovies] = useState(() => {
    try { return JSON.parse(localStorage.getItem("movie_vault") || "[]"); }
    catch { return []; }
  });
  const [favourites, setFavourites] = useState(() => {
    try { return JSON.parse(localStorage.getItem("movie_favourites") || "{}"); }
    catch { return {}; }
  });
  const [showForm, setShowForm] = useState(false);
  const [editMovie, setEditMovie] = useState(null);
  const [search, setSearch] = useState("");
  const [filterGenre, setFilterGenre] = useState("all");
  const [filterLang, setFilterLang] = useState("all");
  const [filterMood, setFilterMood] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => { localStorage.setItem("movie_vault", JSON.stringify(movies)); }, [movies]);
  useEffect(() => { localStorage.setItem("movie_favourites", JSON.stringify(favourites)); }, [favourites]);

  const addMovie = (movie) => {
    setMovies(prev => [...prev, { ...movie, id: Date.now(), addedAt: new Date().toISOString() }]);
    setShowForm(false);
  };

  const updateMovie = (updated) => {
    setMovies(prev => prev.map(m => m.id === updated.id ? updated : m));
    setEditMovie(null);
    setShowForm(false);
  };

  const deleteMovie = (id) => {
    if (window.confirm("Remove this movie?")) setMovies(prev => prev.filter(m => m.id !== id));
  };

  const toggleWatched = (id) => {
    setMovies(prev => prev.map(m => m.id === id ? { ...m, watched: !m.watched } : m));
  };

  const genres = useMemo(() => ["all", ...new Set(movies.flatMap(m => m.genres || []))], [movies]);
  const languages = useMemo(() => ["all", ...new Set(movies.map(m => m.language).filter(Boolean))], [movies]);
  const moods = useMemo(() => ["all", ...new Set(movies.flatMap(m => m.moods || []))], [movies]);

  const filtered = useMemo(() => {
    let list = [...movies];
    if (page === "watchlist") list = list.filter(m => !m.watched);
    if (page === "watched") list = list.filter(m => m.watched);
    if (search) list = list.filter(m =>
      m.title?.toLowerCase().includes(search.toLowerCase()) ||
      m.director?.toLowerCase().includes(search.toLowerCase())
    );
    if (filterGenre !== "all") list = list.filter(m => m.genres?.includes(filterGenre));
    if (filterLang !== "all") list = list.filter(m => m.language === filterLang);
    if (filterMood !== "all") list = list.filter(m => m.moods?.includes(filterMood));
    list.sort((a, b) => {
      if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sortBy === "year") return (b.year || 0) - (a.year || 0);
      if (sortBy === "title") return a.title?.localeCompare(b.title);
      return new Date(b.addedAt) - new Date(a.addedAt);
    });
    return list;
  }, [movies, page, search, filterGenre, filterLang, filterMood, sortBy]);

  const totalFavs = Object.values(favourites).flat().length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">🎞</div>
          <div>
            <div className="brand-name">VAULT</div>
            <div className="brand-sub">Movie Collection</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => setPage(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
              <span className="nav-count">
                {n.id === "all" ? movies.length :
                 n.id === "watchlist" ? movies.filter(m => !m.watched).length :
                 n.id === "watched" ? movies.filter(m => m.watched).length :
                 n.id === "favourites" ? (totalFavs || "") : ""}
              </span>
            </button>
          ))}
        </nav>

        <button className="add-btn" onClick={() => { setEditMovie(null); setShowForm(true); }}>
          + Add Movie
        </button>
      </aside>

      <main className="main-content">
        <div className="page-wrap">
          {page === "stats" ? (
            <Stats movies={movies} />
          ) : page === "favourites" ? (
            <Favourites favourites={favourites} onUpdate={setFavourites} />
          ) : (
            <>
              <div className="toolbar">
                <div className="toolbar-left">
                  <div className="search-wrap">
                    <span className="search-icon">🔍</span>
                    <input
                      className="search-input"
                      placeholder="Search title or director..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                    {search && <button className="clear-search" onClick={() => setSearch("")}>✕</button>}
                  </div>
                </div>
                <div className="toolbar-right">
                  <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="filter-bar">
                <FilterChips label="Genre" options={genres} value={filterGenre} onChange={setFilterGenre} />
                <FilterChips label="Language" options={languages} value={filterLang} onChange={setFilterLang} />
                <FilterChips label="Mood" options={moods} value={filterMood} onChange={setFilterMood} />
              </div>

              <div className="results-info">
                {filtered.length} {filtered.length === 1 ? "movie" : "movies"}
                {(filterGenre !== "all" || filterLang !== "all" || filterMood !== "all" || search) && (
                  <button className="clear-filters" onClick={() => { setFilterGenre("all"); setFilterLang("all"); setFilterMood("all"); setSearch(""); }}>
                    Clear filters
                  </button>
                )}
              </div>

              <MovieGrid
                movies={filtered}
                onEdit={m => { setEditMovie(m); setShowForm(true); }}
                onDelete={deleteMovie}
                onToggleWatched={toggleWatched}
                onAdd={() => { setEditMovie(null); setShowForm(true); }}
              />
            </>
          )}
        </div>
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <MovieForm
            initial={editMovie}
            onSave={editMovie ? updateMovie : addMovie}
            onCancel={() => { setShowForm(false); setEditMovie(null); }}
          />
        </div>
      )}
    </div>
  );
}

function FilterChips({ label, options, value, onChange }) {
  if (options.length <= 1) return null;
  return (
    <div className="filter-group">
      <span className="filter-label">{label}:</span>
      <div className="chips">
        {options.map(o => (
          <button key={o} className={`chip ${value === o ? "active" : ""}`} onClick={() => onChange(o)}>
            {o === "all" ? "All" : o}
          </button>
        ))}
      </div>
    </div>
  );
}
