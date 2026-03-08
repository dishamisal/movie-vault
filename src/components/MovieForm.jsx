import { useState } from "react";

const GENRES = ["Action", "Comedy", "Drama", "Horror", "Thriller", "Sci-Fi", "Romance", "Documentary", "Animation", "Crime", "Fantasy", "Mystery", "Biography", "History", "Music"];
const MOODS = ["Feel-good", "Dark", "Mind-bending", "Emotional", "Intense", "Relaxing", "Inspiring", "Funny", "Romantic", "Thought-provoking"];
const PLATFORMS = ["Netflix", "Prime Video", "Apple TV+", "Disney+", "Hotstar", "Mubi", "Theatre", "Other"];
const LANGUAGES = ["English", "Hindi", "Tamil", "Telugu", "Malayalam", "Kannada", "French", "Spanish", "Korean", "Japanese", "Italian", "German", "Other"];

const empty = {
  title: "", director: "", year: "", language: "", genres: [],
  moods: [], platform: "", watched: false, rating: 0, review: "",
};

export default function MovieForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || empty);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleArray = (key, val) => {
    setForm(f => ({
      ...f,
      [key]: f[key]?.includes(val) ? f[key].filter(x => x !== val) : [...(f[key] || []), val]
    }));
  };

  const handleSave = () => {
    if (!form.title.trim()) return alert("Please enter a title.");
    onSave(form);
  };

  return (
    <div className="modal">
      <div className="modal-header">
        <div className="modal-title">{initial ? "Edit Movie" : "Add to Vault"}</div>
        <button className="modal-close" onClick={onCancel}>✕</button>
      </div>

      <div className="modal-body">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="e.g. Inception" value={form.title} onChange={e => set("title", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Director</label>
            <input className="form-input" placeholder="e.g. Christopher Nolan" value={form.director} onChange={e => set("director", e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Year</label>
            <input className="form-input" type="number" placeholder="e.g. 2010" value={form.year} onChange={e => set("year", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Language</label>
            <select className="form-select" value={form.language} onChange={e => set("language", e.target.value)}>
              <option value="">Select...</option>
              {LANGUAGES.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Where to Watch</label>
          <div className="pill-select">
            {PLATFORMS.map(p => (
              <button key={p} type="button"
                className={`pill-btn ${form.platform === p ? "active" : ""}`}
                onClick={() => set("platform", form.platform === p ? "" : p)}
              >{p}</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Genres</label>
          <div className="pill-select">
            {GENRES.map(g => (
              <button key={g} type="button"
                className={`pill-btn ${form.genres?.includes(g) ? "active" : ""}`}
                onClick={() => toggleArray("genres", g)}
              >{g}</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Mood Tags</label>
          <div className="pill-select">
            {MOODS.map(m => (
              <button key={m} type="button"
                className={`pill-btn mood ${form.moods?.includes(m) ? "active" : ""}`}
                onClick={() => toggleArray("moods", m)}
              >{m}</button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label watched-toggle-label">
            <input type="checkbox" checked={form.watched} onChange={e => set("watched", e.target.checked)} />
            <span>I've watched this</span>
          </label>
        </div>

        {form.watched && (
          <>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <div className="rating-picker">
                {[1,2,3,4,5,6,7,8,9,10].map(n => (
                  <button key={n} type="button"
                    className={`rating-btn ${form.rating >= n ? "filled" : ""}`}
                    onClick={() => set("rating", n)}
                  >★</button>
                ))}
                {form.rating > 0 && <span className="rating-display">{form.rating}/10</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Review (optional)</label>
              <textarea className="form-textarea" placeholder="What did you think?" value={form.review} onChange={e => set("review", e.target.value)} />
            </div>
          </>
        )}
      </div>

      <div className="modal-footer">
        <button className="cancel-btn" onClick={onCancel}>Cancel</button>
        <button className="save-btn" onClick={handleSave}>{initial ? "Save Changes" : "Add to Vault"}</button>
      </div>
    </div>
  );
}
