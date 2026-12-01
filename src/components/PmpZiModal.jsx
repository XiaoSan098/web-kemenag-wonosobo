import { useEffect, useState } from 'react'
import { X, ShieldCheck, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react'

export function PmpZiModal({ items = [], onClose }) {
  const validItems = items.filter(item => item && item.image)
  const [activeIndex, setActiveIndex] = useState(null)

  const hasActive = activeIndex !== null && validItems[activeIndex]

  const goPrev = () => {
    if (!validItems.length) return
    setActiveIndex(i => (i <= 0 ? validItems.length - 1 : i - 1))
  }

  const goNext = () => {
    if (!validItems.length) return
    setActiveIndex(i => (i >= validItems.length - 1 ? 0 : i + 1))
  }

  useEffect(() => {
    if (!hasActive) return
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') goPrev()
      else if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'Escape') {
        e.stopPropagation()
        setActiveIndex(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [hasActive, validItems.length])

  return (
    <>
      <div
        className="overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Kolase PMP ZI"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <div className="modal modal--pmpzi" style={{ maxWidth: '820px', width: '94vw' }}>
          <header className="modal-head">
            <div className="modal-head-text">
              <span className="modal-badge">Zona Integritas</span>
              <h3>PMP ZI</h3>
              <p>Kantor Kementerian Agama Kabupaten Wonosobo</p>
            </div>
            <div className="modal-head-actions">
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup dialog">
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="modal-body">
            {validItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', opacity: 0.75 }}>
                <ShieldCheck size={36} style={{ marginBottom: '0.75rem', opacity: 0.6 }} />
                <p>Belum ada gambar kolase PMP ZI yang diunggah.</p>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: '0.85rem'
                }}
              >
                {validItems.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    className="photo-card"
                    style={{
                      padding: 0,
                      border: '1px solid var(--border, rgba(148,163,184,0.25))',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: 'var(--surface-2, rgba(0,0,0,0.03))',
                      cursor: 'pointer',
                      textAlign: 'left',
                      position: 'relative'
                    }}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <div style={{ position: 'relative', aspectRatio: '4 / 3', overflow: 'hidden' }}>
                      <img
                        src={item.image}
                        alt={item.title || `Kolase PMP ZI ${idx + 1}`}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          right: '8px',
                          bottom: '8px',
                          background: 'rgba(15, 23, 42, 0.7)',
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
                    {item.title && (
                      <div style={{ padding: '0.55rem 0.75rem', fontSize: '0.875rem', fontWeight: 500 }}>
                        {item.title}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {hasActive && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Galeri PMP ZI"
          style={{
            zIndex: 1200,
            background: 'rgba(2, 6, 23, 0.88)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={e => e.target === e.currentTarget && setActiveIndex(null)}
        >
          <button
            type="button"
            className="icon-btn"
            onClick={() => setActiveIndex(null)}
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
            {validItems.length > 1 && (
              <button
                type="button"
                className="icon-btn"
                onClick={goPrev}
                aria-label="Gambar sebelumnya"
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
              src={validItems[activeIndex].image}
              alt={validItems[activeIndex].title || `Kolase PMP ZI ${activeIndex + 1}`}
              style={{
                maxWidth: '88vw',
                maxHeight: '70vh',
                objectFit: 'contain',
                borderRadius: '12px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)'
              }}
            />

            {validItems.length > 1 && (
              <button
                type="button"
                className="icon-btn"
                onClick={goNext}
                aria-label="Gambar berikutnya"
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
            {validItems[activeIndex].title || `Gambar ${activeIndex + 1}`} ({activeIndex + 1} / {validItems.length})
          </div>

          {validItems.length > 1 && (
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
              {validItems.map((thumb, idx) => (
                <button
                  key={thumb.id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Pilih gambar ${idx + 1}`}
                  style={{
                    padding: 0,
                    width: '64px',
                    height: '48px',
                    flex: '0 0 auto',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: idx === activeIndex ? '2px solid #38bdf8' : '2px solid transparent',
                    opacity: idx === activeIndex ? 1 : 0.6
                  }}
                >
                  <img
                    src={thumb.image}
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
