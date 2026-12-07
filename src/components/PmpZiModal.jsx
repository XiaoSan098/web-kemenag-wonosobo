import { useEffect, useState } from 'react'
import { X, ShieldCheck, ZoomIn, ChevronLeft, ChevronRight, ArrowLeft, Images } from 'lucide-react'

function formatDateId(dateStr) {
  if (!dateStr) return ''
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function normalizePhotoEntry(p) {
  if (!p) return null
  if (typeof p === 'string') return { url: p, date: '' }
  if (!p.url) return null
  return { url: p.url, date: p.date || '' }
}

function normalizeAlbums(items) {
  return (items || [])
    .map((item, idx) => {
      if (!item) return null
      const rawPhotos = Array.isArray(item.photos)
        ? item.photos.map(normalizePhotoEntry).filter(Boolean)
        : (item.image ? [normalizePhotoEntry(item.image)].filter(Boolean) : [])
      const thumb = item.thumbnail || item.image || rawPhotos[0]?.url || ''
      const photos = rawPhotos.length ? rawPhotos : (thumb ? [{ url: thumb, date: item.date || '' }] : [])
      if (!thumb && !photos.length) return null
      return {
        id: item.id || `album-${idx}`,
        title: item.title || `Kegiatan PMP ZI ${idx + 1}`,
        date: item.date || '',
        thumbnail: thumb,
        photos
      }
    })
    .filter(Boolean)
}

export function PmpZiModal({ items = [], onClose }) {
  const albums = normalizeAlbums(items)
  const [selectedAlbumIdx, setSelectedAlbumIdx] = useState(null)
  const [activePhotoIdx, setActivePhotoIdx] = useState(null)

  const selectedAlbum = selectedAlbumIdx !== null ? albums[selectedAlbumIdx] : null
  const activePhotos = selectedAlbum ? selectedAlbum.photos : []
  const hasLightbox = activePhotoIdx !== null && activePhotos[activePhotoIdx]

  const goPrev = () => {
    if (!activePhotos.length) return
    setActivePhotoIdx(i => (i <= 0 ? activePhotos.length - 1 : i - 1))
  }

  const goNext = () => {
    if (!activePhotos.length) return
    setActivePhotoIdx(i => (i >= activePhotos.length - 1 ? 0 : i + 1))
  }

  useEffect(() => {
    if (!hasLightbox) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'Escape') {
        e.stopPropagation()
        setActivePhotoIdx(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [hasLightbox, activePhotos.length])

  return (
    <>
      <div
        className="overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Kolase PMP ZI"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <div className="modal modal--pmpzi" style={{ maxWidth: '840px', width: '94vw' }}>
          <header className="modal-head">
            <div className="modal-head-text">
              <span className="modal-badge">Zona Integritas</span>
              <h3>{selectedAlbum ? selectedAlbum.title : 'PMP ZI'}</h3>
              <p>
                {selectedAlbum
                  ? `${selectedAlbum.photos.length} foto kegiatan`
                  : 'Kantor Kementerian Agama Kabupaten Wonosobo'}
              </p>
            </div>
            <div className="modal-head-actions" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              {selectedAlbum && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setActivePhotoIdx(null)
                    setSelectedAlbumIdx(null)
                  }}
                >
                  <ArrowLeft size={15} /> Kembali
                </button>
              )}
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup dialog">
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="modal-body">
            {albums.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', opacity: 0.75 }}>
                <ShieldCheck size={36} style={{ marginBottom: '0.75rem', opacity: 0.6 }} />
                <p>Belum ada kegiatan PMP ZI yang diunggah.</p>
              </div>
            ) : !selectedAlbum ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                  gap: '0.9rem'
                }}
              >
                {albums.map((album, idx) => (
                  <button
                    key={album.id}
                    type="button"
                    className="photo-card"
                    style={{
                      padding: 0,
                      border: '1px solid var(--border, rgba(148,163,184,0.25))',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: 'var(--surface-2, rgba(0,0,0,0.03))',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                    onClick={() => setSelectedAlbumIdx(idx)}
                  >
                    <div style={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden' }}>
                      <img
                        src={album.thumbnail}
                        alt={album.title}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          right: '8px',
                          bottom: '8px',
                          background: 'rgba(15, 23, 42, 0.78)',
                          color: '#fff',
                          borderRadius: '999px',
                          padding: '3px 8px',
                          fontSize: '0.75rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Images size={13} /> {album.photos.length}
                      </span>
                    </div>
                    <div style={{ padding: '0.65rem 0.8rem', fontSize: '0.9rem', fontWeight: 600 }}>
                      <div>{album.title}</div>
                      {album.date && (
                        <div style={{ fontSize: '0.78rem', fontWeight: 400, opacity: 0.72, marginTop: '0.2rem' }}>
                          {formatDateId(album.date)}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: '0.85rem'
                }}
              >
                {selectedAlbum.photos.map((photo, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    className="photo-card"
                    style={{
                      padding: 0,
                      border: '1px solid var(--border, rgba(148,163,184,0.25))',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: 'var(--surface-2, rgba(0,0,0,0.03))',
                      cursor: 'pointer',
                      position: 'relative',
                      textAlign: 'left'
                    }}
                    onClick={() => setActivePhotoIdx(pIdx)}
                  >
                    <div style={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden' }}>
                      <img
                        src={photo.url}
                        alt={`${selectedAlbum.title} ${pIdx + 1}`}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          right: '8px',
                          bottom: '8px',
                          background: 'rgba(15, 23, 42, 0.72)',
                          color: '#fff',
                          borderRadius: '999px',
                          padding: '4px 6px',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}
                      >
                        <ZoomIn size={14} />
                      </span>
                    </div>
                    {photo.date && (
                      <div style={{ padding: '0.45rem 0.65rem', fontSize: '0.78rem', opacity: 0.8 }}>
                        {formatDateId(photo.date)}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {hasLightbox && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Foto Acara PMP ZI"
          style={{
            zIndex: 1200,
            background: 'rgba(2, 6, 23, 0.88)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={e => e.target === e.currentTarget && setActivePhotoIdx(null)}
        >
          <button
            type="button"
            className="icon-btn"
            onClick={() => setActivePhotoIdx(null)}
            aria-label="Tutup pratinjau"
            style={{
              position: 'fixed',
              top: '1rem',
              right: '1rem',
              background: 'rgba(255,255,255,0.14)',
              color: '#fff'
            }}
          >
            <X size={20} />
          </button>

          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              maxWidth: '92vw',
              maxHeight: '72vh',
              width: '100%'
            }}
          >
            {activePhotos.length > 1 && (
              <button
                type="button"
                className="icon-btn"
                onClick={goPrev}
                aria-label="Foto sebelumnya"
                style={{
                  position: 'absolute',
                  left: '0.5rem',
                  zIndex: 2,
                  background: 'rgba(15,23,42,0.75)',
                  color: '#fff',
                  width: '40px',
                  height: '40px'
                }}
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <img
              src={activePhotos[activePhotoIdx].url}
              alt={`${selectedAlbum.title} ${activePhotoIdx + 1}`}
              style={{
                maxWidth: '88vw',
                maxHeight: '70vh',
                objectFit: 'contain',
                borderRadius: '12px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)'
              }}
            />

            {activePhotos.length > 1 && (
              <button
                type="button"
                className="icon-btn"
                onClick={goNext}
                aria-label="Foto berikutnya"
                style={{
                  position: 'absolute',
                  right: '0.5rem',
                  zIndex: 2,
                  background: 'rgba(15,23,42,0.75)',
                  color: '#fff',
                  width: '40px',
                  height: '40px'
                }}
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>

          <div style={{ color: '#f8fafc', marginTop: '0.75rem', textAlign: 'center', fontSize: '0.95rem' }}>
            <div>{selectedAlbum.title} ({activePhotoIdx + 1} / {activePhotos.length})</div>
            {(activePhotos[activePhotoIdx].date || selectedAlbum.date) && (
              <div style={{ fontSize: '0.82rem', opacity: 0.78, marginTop: '0.2rem' }}>
                {formatDateId(activePhotos[activePhotoIdx].date || selectedAlbum.date)}
              </div>
            )}
          </div>

          {activePhotos.length > 1 && (
            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                marginTop: '0.85rem',
                maxWidth: '90vw',
                overflowX: 'auto',
                padding: '0.25rem'
              }}
            >
              {activePhotos.map((thumb, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-label={`Pilih foto ${idx + 1}`}
                  style={{
                    padding: 0,
                    width: '64px',
                    height: '48px',
                    flex: '0 0 auto',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: idx === activePhotoIdx ? '2px solid #38bdf8' : '2px solid transparent',
                    opacity: idx === activePhotoIdx ? 1 : 0.6
                  }}
                >
                  <img
                    src={thumb.url}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
