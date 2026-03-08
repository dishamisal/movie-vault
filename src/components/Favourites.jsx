import { useState } from "react";

const GENRES = ["Action", "Comedy", "Drama", "Horror", "Thriller", "Sci-Fi", "Romance", "Documentary", "Animation", "Crime", "Fantasy", "Mystery", "Biography", "History", "Music"];

const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Malayalam", "Kannada", "French", "Spanish", "Korean", "Japanese", "Italian", "German", "Other"];

export default function Favourites({ favourites, onUpdate }) {
  const [expandedGenre, setExpandedGenre] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formGenre, setFormGenre] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [newGenre, setNewGenre] = useState("");
  const [showGenrePicker, setShowGenrePicker] = useState(false);

  // genres that have entries
  const activeGenres = Object.keys(favourites).filter(g => favourites[g]?.length > 0);
  const totalCount = Object.values(favourites).flat().length;

  const openAdd = (genre) => {
    setFormGenre(genre);
    setEditItem(null);
    setShowForm(true);
  };

  const openEdit = (genre, item) => {
    setFormGenre(genre);
    setEditItem(item);
    setShowForm(true);
  };

  const saveItem = (genre, item) => {
    const targetGenre = genre || formGenre;
    if (!targetGenre) return;
    const list = [...(favourites[targetGenre] || [])];
    if (editItem) {
      const idx = list.findIndex(i => i.id === item.id);
      if (idx !== -1) list[idx] = item;
      else list.push({ ...item, id: Date.now() });
    } else {
      list.push({ ...item, id: Date.now() });
    }
    onUpdate({ ...favourites, [targetGenre]: list });
    setShowForm(false);
    setEditItem(null);
    setFormGenre(null);
  };

  const deleteItem = (genre, id) => {
    const list = (favourites[genre] || []).filter(i => i.id !== id);
    const updated = { ...favourites, [genre]: list };
    if (list.length === 0) delete updated[genre];
    onUpdate(updated);
  };

  const addGenre = (genre) => {
    if (!favourites[genre]) onUpdate({ ...favourites, [genre]: [] });
    setExpandedGenre(genre);
    setShowGenrePicker(false);
    setNewGenre("");
  };

  const reorderItems = (genre, newList) => {
    onUpdate({ ...favourites, [genre]: newList });
  };

  const removeGenre = (genre) => {
    if (!window.confirm(`Remove the "${genre}" section and all its movies?`)) return;
    const updated = { ...favourites };
    delete updated[genre];
    onUpdate(updated);
    if (expandedGenre === genre) setExpandedGenre(null);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Favourites</div>
        <div className="page-sub">{totalCount} favourite {totalCount === 1 ? "movie" : "movies"} across {activeGenres.length} {activeGenres.length === 1 ? "genre" : "genres"}</div>
      </div>

      {/* Add genre button */}
      <div style={{ marginBottom: 24, position: "relative" }}>
        <button className="add-genre-btn" onClick={() => setShowGenrePicker(v => !v)}>
          + Add Genre Section
        </button>
        {showGenrePicker && (
          <div className="genre-picker-dropdown">
            <div className="genre-picker-title">Pick a genre</div>
            <div className="genre-picker-grid">
              {GENRES.filter(g => !favourites[g]).map(g => (
                <button key={g} className="genre-pick-btn" onClick={() => addGenre(g)}>{g}</button>
              ))}
              {GENRES.filter(g => !favourites[g]).length === 0 && (
                <div style={{ color: "var(--muted2)", fontSize: "0.82rem", padding: "8px" }}>All genres added!</div>
              )}
            </div>
          </div>
        )}
      </div>

      {Object.keys(favourites).length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⭐</div>
          <div className="empty-title">No favourites yet</div>
          <div className="empty-sub">Click "Add Genre Section" to start organising your all-time favourites</div>
        </div>
      ) : (
        <div className="fav-sections">
          {Object.keys(favourites).map(genre => (
            <GenreSection
              key={genre}
              genre={genre}
              items={favourites[genre] || []}
              expanded={expandedGenre === genre}
              onToggle={() => setExpandedGenre(expandedGenre === genre ? null : genre)}
              onAdd={() => openAdd(genre)}
              onEdit={(item) => openEdit(genre, item)}
              onDelete={(id) => deleteItem(genre, id)}
              onRemoveGenre={() => removeGenre(genre)}
              onReorder={(newList) => reorderItems(genre, newList)}
            />
          ))}
        </div>
      )}

      {showForm && formGenre && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <FavouriteForm
            genre={formGenre}
            initial={editItem}
            languages={LANGUAGES}
            onSave={(item) => saveItem(formGenre, item)}
            onCancel={() => { setShowForm(false); setEditItem(null); setFormGenre(null); }}
          />
        </div>
      )}
    </div>
  );
}

function GenreSection({ genre, items, expanded, onToggle, onAdd, onEdit, onDelete, onRemoveGenre, onReorder }) {
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const moveItem = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const updated = [...items];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    onReorder(updated);
  };

  const handleDragStart = (i) => setDragIndex(i);
  const handleDragOver = (e, i) => { e.preventDefault(); setDragOverIndex(i); };
  const handleDrop = (e, i) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== i) moveItem(dragIndex, i);
    setDragIndex(null);
    setDragOverIndex(null);
  };
  const handleDragEnd = () => { setDragIndex(null); setDragOverIndex(null); };

  return (
    <div className={`genre-section ${expanded ? "expanded" : ""}`}>
      <div className="genre-section-header" onClick={onToggle}>
        <div className="genre-section-left">
          <span className="genre-chevron">{expanded ? "▾" : "▸"}</span>
          <span className="genre-section-name">{genre}</span>
          <span className="genre-count">{items.length}</span>
        </div>
        <div className="genre-section-actions" onClick={e => e.stopPropagation()}>
          <button className="gs-btn add" onClick={onAdd} title="Add movie">+ Add</button>
          <button className="gs-btn remove" onClick={onRemoveGenre} title="Remove section">✕</button>
        </div>
      </div>

      {expanded && (
        <div className="genre-section-body">
          {items.length === 0 ? (
            <div className="genre-empty">
              No favourites yet — <button className="inline-add" onClick={onAdd}>add one</button>
            </div>
          ) : (
            <>
              <div className="reorder-hint">☰ Drag to reorder · ↑↓ buttons to move</div>
              <div className="fav-list">
                {items.map((item, i) => (
                  <div
                    key={item.id}
                    className={`fav-item ${dragOverIndex === i ? "drag-over" : ""} ${dragIndex === i ? "dragging" : ""}`}
                    draggable
                    onDragStart={() => handleDragStart(i)}
                    onDragOver={e => handleDragOver(e, i)}
                    onDrop={e => handleDrop(e, i)}
                    onDragEnd={handleDragEnd}
                  >
                    <div className="drag-handle">⠿</div>
                    <div className="fav-rank">#{i + 1}</div>
                    <div className="fav-info">
                      <div className="fav-title">{item.title}</div>
                      <div className="fav-meta">
                        {item.year && <span>{item.year}</span>}
                        {item.language && <span>· {item.language}</span>}
                        {item.director && <span>· {item.director}</span>}
                      </div>
                      {item.note && <div className="fav-note">"{item.note}"</div>}
                    </div>
                    <div className="fav-actions">
                      <button className="icon-btn" title="Move up" onClick={() => moveItem(i, i - 1)} disabled={i === 0}>↑</button>
                      <button className="icon-btn" title="Move down" onClick={() => moveItem(i, i + 1)} disabled={i === items.length - 1}>↓</button>
                      <button className="icon-btn" onClick={() => onEdit(item)}>✏️</button>
                      <button className="icon-btn del" onClick={() => onDelete(item.id)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function FavouriteForm({ genre, initial, languages, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial }
      : { title: "", year: "", language: "", director: "", note: "" }
  );
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.title.trim()) return alert("Please enter a title.");
    onSave(form);
  };

  return (
    <div className="modal" style={{ maxWidth: 460 }}>
      <div className="modal-header">
        <div className="modal-title">{initial ? "Edit Favourite" : `Add to ${genre}`}</div>
        <button className="modal-close" onClick={onCancel}>✕</button>
      </div>
      <div className="modal-body">
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input className="form-input" placeholder="e.g. The Godfather" value={form.title} onChange={e => set("title", e.target.value)} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Year</label>
            <input className="form-input" type="number" placeholder="e.g. 1972" value={form.year} onChange={e => set("year", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Language</label>
            <select className="form-select" value={form.language} onChange={e => set("language", e.target.value)}>
              <option value="">Select...</option>
              {languages.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Director</label>
          <input className="form-input" placeholder="e.g. Francis Ford Coppola" value={form.director} onChange={e => set("director", e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input className="form-input" placeholder="e.g. Watched 3 times, never gets old" value={form.note} onChange={e => set("note", e.target.value)} />
        </div>
      </div>
      <div className="modal-footer">
        <button className="cancel-btn" onClick={onCancel}>Cancel</button>
        <button className="save-btn" onClick={handleSave}>{initial ? "Save Changes" : "Add to Favourites"}</button>
      </div>
    </div>
  );
}
