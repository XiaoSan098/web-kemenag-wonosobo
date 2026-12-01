import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { UploadField } from './AdminApp.jsx'

export function PmpZiEditor({ items = [], onChange }) {
  const addItem = () => {
    const next = [
      ...items,
      { id: `pmpzi-${Date.now()}`, title: '', image: '' }
    ]
    onChange(next)
  }

  const updateItem = (idx, patch) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    onChange(next)
  }

  const removeItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx))
  }

  const moveItem = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onChange(next)
  }

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Kolase Gambar PMP ZI</h2>
          <p className="admin-muted">
            Kelola gambar kolase untuk menu <strong>PMP ZI</strong> di navigasi atas halaman publik.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={addItem}>
          <Plus size={16} /> Tambah Gambar
        </button>
      </div>

      {items.length === 0 ? (
        <p className="admin-empty">
          Belum ada gambar kolase PMP ZI. Klik <strong>Tambah Gambar</strong> untuk mulai mengunggah.
        </p>
      ) : (
        <div className="admin-list">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="admin-list-item">
              <div className="admin-list-item-head">
                <strong>Gambar #{idx + 1}</strong>
                <div className="admin-item-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    title="Geser ke atas"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    title="Geser ke bawah"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(idx)}
                    title="Hapus gambar"
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>

              <div className="admin-grid-2">
                <label className="admin-field">
                  <span className="admin-field-label">Judul / Keterangan (Opsional)</span>
                  <input
                    type="text"
                    className="admin-input"
                    value={item.title || ''}
                    placeholder="Contoh: Pencanangan Zona Integritas"
                    onChange={(e) => updateItem(idx, { title: e.target.value })}
                  />
                </label>

                <UploadField
                  label="Gambar Kolase"
                  value={item.image || ''}
                  onChange={(url) => updateItem(idx, { image: url })}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
