import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { UploadField } from './AdminApp.jsx'

function normalizePhoto(p) {
  if (typeof p === 'string') return { url: p, date: '' }
  return { url: p?.url || '', date: p?.date || '' }
}

export function PmpZiEditor({ items = [], onChange }) {
  const addItem = () => {
    const next = [
      ...items,
      { id: `pmpzi-${Date.now()}`, title: '', date: '', thumbnail: '', photos: [] }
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

  const getPhotos = (item) => {
    if (Array.isArray(item.photos)) return item.photos.map(normalizePhoto)
    if (item.image) return [normalizePhoto(item.image)]
    return []
  }

  const addPhoto = (itemIdx) => {
    const item = items[itemIdx]
    const photos = [...getPhotos(item), { url: '', date: '' }]
    updateItem(itemIdx, { photos })
  }

  const updatePhoto = (itemIdx, photoIdx, patch) => {
    const item = items[itemIdx]
    const photos = getPhotos(item).map((p, i) => (i === photoIdx ? { ...p, ...patch } : p))
    updateItem(itemIdx, { photos })
  }

  const removePhoto = (itemIdx, photoIdx) => {
    const item = items[itemIdx]
    const photos = getPhotos(item).filter((_, i) => i !== photoIdx)
    updateItem(itemIdx, { photos })
  }

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>Kegiatan &amp; Kolase PMP ZI</h2>
          <p className="admin-muted">
            Tambahkan kegiatan PMP ZI beserta thumbnail dan foto-foto acaranya.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={addItem}>
          <Plus size={16} /> Tambah Kegiatan
        </button>
      </div>

      {items.length === 0 ? (
        <p className="admin-empty">
          Belum ada kegiatan PMP ZI. Klik <strong>Tambah Kegiatan</strong> untuk mulai mengunggah.
        </p>
      ) : (
        <div className="admin-list">
          {items.map((item, idx) => {
            const photos = getPhotos(item)
            return (
              <div key={item.id || idx} className="admin-list-item">
                <div className="admin-list-item-head">
                  <strong>Kegiatan #{idx + 1}{item.title ? ` — ${item.title}` : ''}</strong>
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
                      title="Hapus kegiatan"
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </div>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span className="admin-field-label">Judul / Keterangan Kegiatan</span>
                    <input
                      type="text"
                      className="admin-input"
                      value={item.title || ''}
                      placeholder="Contoh: Sosialisasi Pelayanan Publik"
                      onChange={(e) => updateItem(idx, { title: e.target.value })}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-field-label">Tanggal Kegiatan (Opsional)</span>
                    <input
                      type="date"
                      className="admin-input"
                      value={item.date || ''}
                      onChange={(e) => updateItem(idx, { date: e.target.value })}
                    />
                  </label>

                  <UploadField
                    label="Foto Thumbnail (Opsional, default foto acara ke-1)"
                    value={item.thumbnail ?? item.image ?? ''}
                    onChange={(url) => updateItem(idx, { thumbnail: url })}
                  />
                </div>

                <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border, rgba(148,163,184,0.3))' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span className="admin-field-label" style={{ margin: 0 }}>
                      Foto-foto Acara ({photos.length})
                    </span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => addPhoto(idx)}>
                      <Plus size={14} /> Tambah Foto Acara
                    </button>
                  </div>

                  {photos.length === 0 ? (
                    <p className="admin-muted" style={{ fontSize: '0.85rem', margin: '0.25rem 0' }}>
                      Belum ada foto acara. Klik <strong>Tambah Foto Acara</strong> untuk menambahkan.
                    </p>
                  ) : (
                    <div className="admin-grid-2">
                      {photos.map((photo, pIdx) => (
                        <div
                          key={pIdx}
                          style={{
                            padding: '0.65rem',
                            borderRadius: '10px',
                            border: '1px solid var(--border, rgba(148,163,184,0.25))',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                          }}
                        >
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
                            <div style={{ flex: 1 }}>
                              <UploadField
                                label={`Foto Acara #${pIdx + 1}`}
                                value={photo.url || ''}
                                onChange={(url) => updatePhoto(idx, pIdx, { url })}
                              />
                            </div>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => removePhoto(idx, pIdx)}
                              title="Hapus foto ini"
                              style={{ marginBottom: '0.25rem' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          <label className="admin-field" style={{ margin: 0 }}>
                            <span className="admin-field-label">Tanggal Foto #{pIdx + 1} (Opsional)</span>
                            <input
                              type="date"
                              className="admin-input"
                              value={photo.date || ''}
                              onChange={(e) => updatePhoto(idx, pIdx, { date: e.target.value })}
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
