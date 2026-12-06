/**
 * Data Store — sumber data tunggal untuk situs publik & halaman admin.
 *
 * Data default berasal dari src/data.js (paket, statis). Admin mengelola
 * salinan yang disimpan di localStorage (kew_wsb_data_v9); bila ada salinan
 * tersimpan, situs publik otomatis membacanya. Semua perubahan di-broadcast
 * lewat CustomEvent agar komponen yang memakai useData() ikut ter-render ulang.
 */
import { useEffect, useState } from 'react'
import {
  SUBBAG_TU_UNITS, SEKSI_DATA, SOCIAL_MEDIA_CONTACTS, DEFAULT_KEPALA_KANTOR, DEFAULT_FAQS,
  DEFAULT_HERO, DEFAULT_VISI_MISI, DEFAULT_MAINTENANCE
} from './data.js'
import { isSupabaseConfigured, supabaseLoadData } from './supabase.js'

const STORAGE_KEY = 'kew_wsb_data_v9'
const CHANGE_EVENT = 'kew-data-change'

const DEFAULT_DATA = {
  units: structuredClone(SUBBAG_TU_UNITS),
  seksi: structuredClone(SEKSI_DATA),
  social: structuredClone(SOCIAL_MEDIA_CONTACTS),
  kepalaKantor: structuredClone(DEFAULT_KEPALA_KANTOR),
  faqs: structuredClone(DEFAULT_FAQS),
  hero: structuredClone(DEFAULT_HERO),
  visiMisi: structuredClone(DEFAULT_VISI_MISI),
  maintenance: structuredClone(DEFAULT_MAINTENANCE),
  pmpZi: []
}

let memoryData = null

export const hasStorage = () => {
  try {
    return typeof localStorage !== 'undefined'
  } catch {
    return false
  }
}

function getDefaultPhoto(unitId, name) {
  const defUnit = DEFAULT_DATA.units.find(u => u.id === unitId)
  const defMember = defUnit?.structure?.find(m => m?.name === name)
  return defMember?.photo || null
}

function syncSubbagTuPhotos(units) {
  const ptsp = units.find(u => u && u.id === 'ptsp')
  if (!ptsp || !Array.isArray(ptsp.structure)) return units

  const customPhotosByName = new Map()
  for (const member of ptsp.structure) {
    if (!member?.name || !member.photo) continue
    const defPhoto = getDefaultPhoto('ptsp', member.name)
    if (member.photo !== defPhoto) {
      customPhotosByName.set(member.name, member.photo)
    }
  }
  if (!customPhotosByName.size) return units

  return units.map(unit => {
    if (!unit || unit.id === 'ptsp' || !Array.isArray(unit.structure)) return unit
    let changed = false
    const nextStructure = unit.structure.map(member => {
      if (!member?.name) return member
      const ptspPhoto = customPhotosByName.get(member.name)
      if (!ptspPhoto || member.photo === ptspPhoto) return member
      const defPhoto = getDefaultPhoto(unit.id, member.name)
      if (!member.photo || member.photo === defPhoto) {
        changed = true
        return { ...member, photo: ptspPhoto }
      }
      return member
    })
    return changed ? { ...unit, structure: nextStructure } : unit
  })
}

function normalizeData(parsed) {
  if (!parsed || typeof parsed !== 'object') return null
  const rawSocial = Array.isArray(parsed.social) ? parsed.social : DEFAULT_DATA.social
  const social = rawSocial.map(item =>
    item?.id === 'whatsapp' && /PTSP/i.test(item.name || '')
      ? { ...item, name: 'Tanya Via WA', btnText: 'Tanya Via WA' }
      : item
  )
  const SUBBAG_RELIGION_IDS = new Set(['kristen', 'hindu', 'buddha', 'konghucu'])
  const rawUnits = Array.isArray(parsed.units) ? [...parsed.units] : structuredClone(DEFAULT_DATA.units)
  const rawSeksi = Array.isArray(parsed.seksi) ? [...parsed.seksi] : structuredClone(DEFAULT_DATA.seksi)

  // Migrasi layanan Kristen, Hindu, Buddha, Konghucu dari seksi lama ke Subbag TU
  for (const item of rawSeksi) {
    if (item && SUBBAG_RELIGION_IDS.has(item.id) && !rawUnits.some(u => u && u.id === item.id)) {
      rawUnits.push({
        ...structuredClone(item),
        parentId: 'subbag-tu',
        subtitle: 'Bagian Subbag Tata Usaha Kemenag Wonosobo'
      })
    }
  }
  for (const defUnit of DEFAULT_DATA.units) {
    if (!rawUnits.some(u => u && u.id === defUnit.id)) {
      rawUnits.push(structuredClone(defUnit))
    }
  }
  const ptspUnit = rawUnits.find(u => u && u.id === 'ptsp') || DEFAULT_DATA.units.find(u => u.id === 'ptsp')
  const kasubagMember =
    ptspUnit?.structure?.find(m => /kasubbag|subbagian tata usaha|imron awaludin/i.test((m?.role || '') + ' ' + (m?.name || ''))) ||
    DEFAULT_DATA.units.find(u => u.id === 'ptsp')?.structure?.find(m => /kasubbag/i.test(m?.role || ''))

  const unitsWithKasubag = rawUnits.map(unit => {
    if (!unit || !SUBBAG_RELIGION_IDS.has(unit.id) || !kasubagMember) return unit
    const list = Array.isArray(unit.structure) ? unit.structure : []
    const hasKasubag = list.some(m =>
      /kasubbag|subbagian tata usaha/i.test(m?.role || '') ||
      (kasubagMember.name && m?.name === kasubagMember.name)
    )
    if (hasKasubag) return unit
    return {
      ...unit,
      structure: [structuredClone(kasubagMember), ...list]
    }
  })
  const units = syncSubbagTuPhotos(unitsWithKasubag)

  // Migrasi Penmad -> Penma dan keluarkan layanan agama yang sudah masuk Subbag TU
  const seenSeksi = new Set()
  const seksi = []
  for (const item of rawSeksi) {
    if (!item || SUBBAG_RELIGION_IDS.has(item.id)) continue
    let nextItem = item
    if (item.id === 'penmad') {
      nextItem = {
        ...item,
        id: 'penma',
        title: typeof item.title === 'string' ? item.title.replace(/Penmad/gi, 'Penma') : 'Penma',
        contact: item.contact
          ? {
              ...item.contact,
              officer: typeof item.contact.officer === 'string'
                ? item.contact.officer.replace(/Penmad/gi, 'Penma')
                : item.contact.officer
            }
          : item.contact,
        services: Array.isArray(item.services)
          ? item.services.map(svc => svc ? ({
              ...svc,
              id: svc.id === 'penmad-1' ? 'penma-1' : svc.id,
              prosedur: typeof svc.prosedur === 'string' ? svc.prosedur.replace(/Penmad/gi, 'Penma') : svc.prosedur,
              pdfCode: typeof svc.pdfCode === 'string' ? svc.pdfCode.replace(/PENMAD/g, 'PENMA') : svc.pdfCode
            }) : svc)
          : item.services
      }
    } else if (item.id === 'subbag-tu' && /6 Bagian/i.test(item.subtitle || item.badge || '')) {
      const defTu = DEFAULT_DATA.seksi.find(d => d.id === 'subbag-tu')
      nextItem = { ...item, subtitle: defTu.subtitle, badge: defTu.badge }
    }
    if (!seenSeksi.has(nextItem.id)) {
      seenSeksi.add(nextItem.id)
      seksi.push(nextItem)
    }
  }
  for (const defSeksi of DEFAULT_DATA.seksi) {
    if (!seksi.some(s => s && s.id === defSeksi.id)) {
      seksi.push(structuredClone(defSeksi))
    }
  }
  return {
    units,
    seksi,
    social,
    kepalaKantor: (parsed.kepalaKantor && typeof parsed.kepalaKantor === 'object')
      ? { ...DEFAULT_DATA.kepalaKantor, ...parsed.kepalaKantor }
      : structuredClone(DEFAULT_DATA.kepalaKantor),
    faqs: Array.isArray(parsed.faqs) && parsed.faqs.length ? parsed.faqs : structuredClone(DEFAULT_DATA.faqs),
    hero: (parsed.hero && typeof parsed.hero === 'object')
      ? { ...DEFAULT_DATA.hero, ...parsed.hero }
      : structuredClone(DEFAULT_DATA.hero),
    visiMisi: (parsed.visiMisi && typeof parsed.visiMisi === 'object')
      ? {
          ...DEFAULT_DATA.visiMisi,
          ...parsed.visiMisi,
          misiList: Array.isArray(parsed.visiMisi.misiList) && parsed.visiMisi.misiList.length
            ? parsed.visiMisi.misiList
            : structuredClone(DEFAULT_DATA.visiMisi.misiList)
        }
      : structuredClone(DEFAULT_DATA.visiMisi),
    maintenance: (parsed.maintenance && typeof parsed.maintenance === 'object')
      ? { ...DEFAULT_DATA.maintenance, ...parsed.maintenance }
      : structuredClone(DEFAULT_DATA.maintenance),
    pmpZi: Array.isArray(parsed.pmpZi) ? parsed.pmpZi : []
  }
}

function readStored() {
  if (memoryData) return structuredClone(memoryData)
  if (!hasStorage()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return normalizeData(JSON.parse(raw))
  } catch {
    return null
  }
}

/** Snapshot data aktif (override admin atau default). Tidak boleh dimutasi. */
export function getData() {
  return readStored() || structuredClone(DEFAULT_DATA)
}

/** Menyimpan snapshot data baru & mem-broadcast perubahan. */
export function saveData(next) {
  const normalized = normalizeData(next) || structuredClone(DEFAULT_DATA)
  memoryData = structuredClone(normalized)
  if (hasStorage()) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
    } catch {
      /* penyimpanan privat / penuh: tetap tersimpan di memoryData & kirim event agar UI live ikut naik */
    }
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT))
  return normalized
}

/** Membuang override admin: situs kembali memakai data bawaan paket. */
export function resetData() {
  memoryData = null
  if (hasStorage()) {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* abaikan */ }
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT))
}

/** Dipakai admin untuk convex bump manual saat HMR / editor luar. */
export function notifyDataChange() {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT))
}

const EMPTY = Object.freeze({})

/**
 * Hook sumber data reaktif. Mengembalikan { units, seksi, social } salinan
 * baru setiap kali data berubah (menghindari mutasi lintas komponen).
 *
 * Jika backend tersedia, data server (hasil kelola admin, tersimpan di
 * server/data/db.json) menjadi sumber kebenaran dan dicache ke localStorage
 * agar tetap tersedia luring. Tanpa backend, memakai cache/default lokal.
 */
export function useData() {
  const [data, setData] = useState(() => getData())

  useEffect(() => {
    const reload = () => setData(getData())
    window.addEventListener(CHANGE_EVENT, reload)
    window.addEventListener('storage', reload)

    let alive = true
    const loadRemote = isSupabaseConfigured()
      ? supabaseLoadData()
      : fetch('/api/data').then(r => (r.ok ? r.json() : Promise.reject(new Error('gagal'))))

    loadRemote
      .then(server => {
        if (!alive || !Array.isArray(server?.seksi)) return
        try {
          const current = readStored() || DEFAULT_DATA
          const next = normalizeData({
            units: server.units || [],
            seksi: server.seksi || [],
            social: server.social || [],
            kepalaKantor: server.kepalaKantor || current.kepalaKantor || DEFAULT_DATA.kepalaKantor,
            faqs: server.faqs || current.faqs || DEFAULT_DATA.faqs,
            hero: server.hero || current.hero || DEFAULT_DATA.hero,
            visiMisi: server.visiMisi || current.visiMisi || DEFAULT_DATA.visiMisi,
            maintenance: server.maintenance || current.maintenance || DEFAULT_DATA.maintenance,
            pmpZi: server.pmpZi || current.pmpZi || []
          })
          memoryData = structuredClone(next)
          if (hasStorage()) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
          }
        } catch { /* cache gagal tulis: lanjut dengan data di memori */ }
        reload()
      })
      .catch(() => { /* offline / hosting statis: tetap memakai data lokal */ })

    return () => {
      alive = false
      window.removeEventListener(CHANGE_EVENT, reload)
      window.removeEventListener('storage', reload)
    }
  }, [])

  return data
}

/**
 * Mencari unit Subbag TU atau Seksi berdasarkan id.
 * Menerima array (hasil useData) atau snapshot data utuh { units, seksi }.
 */
export function findUnit(list, id) {
  if (Array.isArray(list)) return list.find(u => u.id === id)
  if (!list) return undefined
  return (
    (list.units || []).find(u => u.id === id) ||
    (list.seksi || []).find(s => s.id === id)
  )
}

/** Menyusun rawPhone standar panggilan API dari nomor yang diedit admin. */
export function toRawPhone(phone) {
  return String(phone || '').replace(/\D/g, '')
}

export { EMPTY, DEFAULT_HERO, DEFAULT_VISI_MISI, DEFAULT_MAINTENANCE }
export const DEFAULT_UNITS = SUBBAG_TU_UNITS
export const DEFAULT_SEKSI = SEKSI_DATA
export const DEFAULT_SOCIAL = SOCIAL_MEDIA_CONTACTS
export const DEFAULT_KEPALA = DEFAULT_KEPALA_KANTOR
