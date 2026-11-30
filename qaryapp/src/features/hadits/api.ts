import { fetchWithTimeout, HttpError } from '../../lib/http'
import { getCache, setCache } from '../../lib/storage'
import type {
  HaditsArbainItem,
  MyQuranHaditsListResponse,
  MyQuranHaditsRawItem,
} from './types'

const MYQURAN_ARBAIN_ALL_URL = 'https://api.myquran.com/v2/hadits/arbain/semua'
const MYQURAN_ARBAIN_SINGLE_URL = 'https://api.myquran.com/v2/hadits/arbain'
const HADITS_ARBAIN_CACHE_KEY = 'hadits:arbain:all:v1'
const HADITS_LAST_READ_STORAGE_KEY = 'qaryapp:last-hadits'
const HADITS_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 hari

export interface LastReadHadits {
  number: number
  title: string
}

export function getLastReadHadits(): LastReadHadits | null {
  try {
    const raw = window.localStorage.getItem(HADITS_LAST_READ_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<LastReadHadits>
    if (typeof parsed.number === 'number' && typeof parsed.title === 'string') {
      return { number: parsed.number, title: parsed.title }
    }
    return null
  } catch {
    return null
  }
}

export function saveLastReadHadits(number: number, title: string): void {
  try {
    window.localStorage.setItem(
      HADITS_LAST_READ_STORAGE_KEY,
      JSON.stringify({ number, title }),
    )
  } catch {
    // Abaikan jika localStorage dibatasi
  }
}

let haditsMemoryCache: HaditsArbainItem[] | null = null

function mapRawHadits(raw: MyQuranHaditsRawItem): HaditsArbainItem | null {
  const num = Number(raw.no ?? raw.number)
  if (!Number.isFinite(num) || num < 1) return null

  const title = (raw.judul ?? raw.title ?? `Hadits ke-${num}`).trim()
  const arabic = (raw.arab ?? raw.arabic ?? '').trim()
  const translation = (raw.indo ?? raw.terjemah ?? raw.id ?? '').trim()
  const narrator = (raw.perawi ?? raw.riwayat ?? raw.sumber ?? '').trim() || undefined

  if (!arabic && !translation) return null

  return {
    number: Math.floor(num),
    title,
    arabic,
    translation,
    narrator,
  }
}

/**
 * Mem-parsing respons API MyQuran v2 Hadits Arba'in menjadi daftar terurut 1..42.
 */
export function parseHaditsArbainResponse(
  payload: unknown,
): HaditsArbainItem[] {
  if (!payload || typeof payload !== 'object') return []
  const dataField = (payload as MyQuranHaditsListResponse).data
  const rawArray = Array.isArray(dataField)
    ? dataField
    : dataField && typeof dataField === 'object'
      ? [dataField]
      : []

  const items: HaditsArbainItem[] = []
  for (const raw of rawArray) {
    if (!raw || typeof raw !== 'object') continue
    const mapped = mapRawHadits(raw)
    if (mapped) items.push(mapped)
  }

  items.sort((a, b) => a.number - b.number)
  return items
}

/**
 * Pencocokan pencarian hadits berdasarkan nomor, judul, atau isi terjemahan.
 */
export function matchHadits(item: HaditsArbainItem, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return (
    String(item.number) === q ||
    `hadits ${item.number}`.includes(q) ||
    item.title.toLowerCase().includes(q) ||
    item.translation.toLowerCase().includes(q)
  )
}

async function fetchAllHaditsFromApi(): Promise<HaditsArbainItem[]> {
  const json = await fetchWithTimeout<MyQuranHaditsListResponse>(
    MYQURAN_ARBAIN_ALL_URL,
    { timeoutMs: 15000 },
  )
  const parsed = parseHaditsArbainResponse(json)
  if (parsed.length === 0) {
    throw new HttpError('Data Hadits Arba\'in kosong atau tidak valid.', {
      status: 500,
    })
  }
  return parsed
}

/**
 * Mengambil seluruh 42 Hadits Arba'in Nawawi (Cache-First + Offline Fallback).
 */
export async function getHaditsArbainList(): Promise<{
  items: HaditsArbainItem[]
  fromCache: boolean
  isStale: boolean
}> {
  if (haditsMemoryCache && haditsMemoryCache.length > 0) {
    return { items: haditsMemoryCache, fromCache: true, isStale: false }
  }

  const cached = await getCache<HaditsArbainItem[]>(HADITS_ARBAIN_CACHE_KEY)
  if (cached && Array.isArray(cached.value) && cached.value.length > 0) {
    haditsMemoryCache = cached.value
    const age = Date.now() - new Date(cached.savedAt).getTime()
    const isStale = age > HADITS_CACHE_TTL_MS

    if (typeof navigator !== 'undefined' && navigator.onLine && isStale) {
      fetchAllHaditsFromApi()
        .then((fresh) => {
          haditsMemoryCache = fresh
          return setCache(HADITS_ARBAIN_CACHE_KEY, fresh)
        })
        .catch(() => {})
    }

    return { items: cached.value, fromCache: true, isStale }
  }

  try {
    const fresh = await fetchAllHaditsFromApi()
    haditsMemoryCache = fresh
    await setCache(HADITS_ARBAIN_CACHE_KEY, fresh)
    return { items: fresh, fromCache: false, isStale: false }
  } catch (error) {
    if (cached && Array.isArray(cached.value) && cached.value.length > 0) {
      return { items: cached.value, fromCache: true, isStale: true }
    }
    throw error
  }
}

/**
 * Mengambil 1 Hadits Arba'in berdasarkan nomor (1..42).
 */
export async function getHaditsArbainByNumber(
  haditsNumber: number,
): Promise<HaditsArbainItem> {
  try {
    const { items } = await getHaditsArbainList()
    const found = items.find((h) => h.number === haditsNumber)
    if (found) return found
  } catch {
    // Lanjut coba endpoint tunggal jika endpoint daftar gagal
  }

  const json = await fetchWithTimeout<MyQuranHaditsListResponse>(
    `${MYQURAN_ARBAIN_SINGLE_URL}/${haditsNumber}`,
    { timeoutMs: 12000 },
  )
  const parsed = parseHaditsArbainResponse(json)
  if (parsed[0]) return parsed[0]

  throw new HttpError(`Hadits ke-${haditsNumber} tidak ditemukan.`, {
    status: 404,
  })
}
