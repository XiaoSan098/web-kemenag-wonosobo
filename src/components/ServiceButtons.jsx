import {
  Building2, BookHeart, GraduationCap,
  Coins, BookOpenCheck, Landmark,
  Church, Sparkles, ShieldCheck, ChevronRight
} from 'lucide-react'

export function ServiceButtons({ onOpenUnit }) {
  const services = [
    {
      id: 'subbag-tu',
      title: 'PTSP & Subbag TU',
      desc: 'Pelayanan Terpadu Satu Pintu (PTSP), perencanaan, keuangan, ortala, humas, serta layanan Kristen, Hindu, Buddha & Konghucu',
      icon: Building2,
      badge: 'Induk Layanan',
      badgeColor: 'badge--gold'
    },
    {
      id: 'bimas',
      title: 'Bimas Islam',
      desc: 'Layanan nikah, pembinaan 15 KUA kecamatan, kemasjidan, dan penyuluhan agama',
      icon: BookHeart,
      badge: 'Bimas Islam',
      badgeColor: 'badge--emerald'
    },
    {
      id: 'penma',
      title: 'Pendidikan Madrasah',
      desc: 'Pengelolaan kelembagaan, kurikulum, pendidik & siswa RA, MI, MTs, hingga MA',
      icon: GraduationCap,
      badge: 'Penma',
      badgeColor: 'badge--blue'
    },
    {
      id: 'pais',
      title: 'Pendidikan Agama Islam',
      desc: 'Pembinaan & sertifikasi Guru PAI pada sekolah umum (PAUD, SD, SMP, SMA, SMK)',
      icon: BookOpenCheck,
      badge: 'PAIS',
      badgeColor: 'badge--purple'
    },
    {
      id: 'pontren',
      title: 'Pondok Pesantren & Diniyah',
      desc: 'Pendidikan diniyah formal/non-formal, Lembaga Pendidikan Al-Qur\'an (LPQ), & MDT',
      icon: Landmark,
      badge: 'PD Pontren',
      badgeColor: 'badge--amber'
    },
    {
      id: 'zawa',
      title: 'Zakat & Wakaf',
      desc: 'Sertifikasi tanah wakaf, perwakafan produktif, pembinaan BAZNAS/LAZ, hisab rukyat & kalibrasi arah kiblat',
      icon: Coins,
      badge: 'ZAWA',
      badgeColor: 'badge--teal'
    },
    {
      id: 'katolik',
      title: 'Layanan Katolik',
      desc: 'Pelayanan bimbingan masyarakat dan pendidikan agama Katolik',
      icon: Church,
      badge: 'Katolik',
      badgeColor: 'badge--blue'
    },
    {
      id: 'keamanan',
      title: 'Bagian Keamanan',
      desc: 'Satuan Pengamanan (Satpam), ketertiban lingkungan kantor, penerimaan tamu, dan pengamanan aset instansi',
      icon: ShieldCheck,
      badge: 'Satpam',
      badgeColor: 'badge--emerald'
    }
  ]

  return (
    <section className="service-buttons-section" id="layanan-utama">
      <div className="container">
        <div className="service-buttons-head">
          <div className="service-buttons-pill">
            <Sparkles size={14} className="sparkle-icon" /> Layanan Resmi Kemenag
          </div>
          <h2>Menu Layanan Utama Masyarakat</h2>
          <p>
            Pilih seksi atau unit layanan di bawah ini untuk melihat struktur pengelola,
            daftar layanan, syarat berkas, dan dokumentasi kegiatan.
          </p>
        </div>

        <div className="service-buttons-grid">
          {services.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className="service-btn-card"
                onClick={() => onOpenUnit(item.id)}
              >
                <div className="service-btn-icon-wrap">
                  <Icon size={24} strokeWidth={1.9} />
                </div>
                <div className="service-btn-content">
                  <div className="service-btn-top">
                    <span className={`service-btn-badge ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="service-btn-title">{item.title}</h3>
                  <p className="service-btn-desc">{item.desc}</p>
                </div>
                <div className="service-btn-arrow">
                  <ChevronRight size={18} />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
