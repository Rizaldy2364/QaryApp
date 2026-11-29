import { fetchWithTimeout, HttpError } from '../../lib/http'
import { getCache, setCache } from '../../lib/storage'
import {
  DEFAULT_RECITER_ID,
  QURAN_CACHE_TTL_MS,
} from './constants'
import type {
  Ayah,
  EQuranApiResponse,
  EQuranAyatItem,
  EQuranSurahDetail,
  EQuranSurahListItem,
  JuzDetailData,
  MushafAyah,
  MushafPageData,
  Surah,
} from './types'
import {
  getJuzInfo,
  getSurahNameByNumber,
  sliceSurahAyahsForJuz,
} from './mushaf'

const EQURAN_BASE_URL = 'https://equran.id/api/v2'
const SURAH_LIST_CACHE_KEY = 'quran:surah-list'
const SURAH_DETAIL_CACHE_KEY_PREFIX = 'quran:surah:'

/**
 * Konversi item daftar surah dari API menjadi model domain internal.
 */
export function mapRawSurahListItemToDomain(item: EQuranSurahListItem): Surah {
  return {
    number: item.nomor,
    nameArabic: item.nama,
    nameLatin: item.namaLatin,
    totalAyahs: item.jumlahAyat,
    revelationPlace: item.tempatTurun,
    translation: item.arti,
    description: item.deskripsi,
    audioFullUrl: item.audioFull?.[DEFAULT_RECITER_ID] ?? Object.values(item.audioFull ?? {})[0] ?? '',
    audioFullMap: item.audioFull ?? {},
  }
}

/**
 * Konversi item ayat dari API menjadi model domain internal.
 * PENTING: Teks Arab TIDAK diubah, dipotong, atau dinormalisasi (karakter per karakter identik).
 */
export function mapRawAyahToDomain(item: EQuranAyatItem): Ayah {
  return {
    number: item.nomorAyat,
    arabicText: item.teksArab,
    latinText: item.teksLatin,
    translationText: item.teksIndonesia,
    audioUrl: item.audio?.[DEFAULT_RECITER_ID] ?? Object.values(item.audio ?? {})[0] ?? '',
    audioMap: item.audio ?? {},
  }
}

/**
 * Konversi detail surah lengkap dari API menjadi model domain internal.
 */
export function mapRawSurahDetailToDomain(item: EQuranSurahDetail): Surah {
  return {
    number: item.nomor,
    nameArabic: item.nama,
    nameLatin: item.namaLatin,
    totalAyahs: item.jumlahAyat,
    revelationPlace: item.tempatTurun,
    translation: item.arti,
    description: item.deskripsi,
    audioFullUrl: item.audioFull?.[DEFAULT_RECITER_ID] ?? Object.values(item.audioFull ?? {})[0] ?? '',
    audioFullMap: item.audioFull ?? {},
    ayahs: item.ayat ? item.ayat.map(mapRawAyahToDomain) : [],
    nextSurah:
      item.suratSelanjutnya && typeof item.suratSelanjutnya === 'object'
        ? {
            number: item.suratSelanjutnya.nomor,
            nameLatin: item.suratSelanjutnya.namaLatin,
          }
        : null,
    prevSurah:
      item.suratSebelumnya && typeof item.suratSebelumnya === 'object'
        ? {
            number: item.suratSebelumnya.nomor,
            nameLatin: item.suratSebelumnya.namaLatin,
          }
        : null,
  }
}

/**
 * Mengambil daftar 114 surah dengan strategi Cache-First (IndexedDB).
 * Jika ada di cache dan belum kedaluwarsa (30 hari), kembalikan dari cache dan revalidasi di latar belakang bila online.
 * Jika offline dan tidak ada cache, lempar error yang ramah.
 */
export async function getSurahList(): Promise<{
  surahs: Surah[]
  fromCache: boolean
  isStale: boolean
}> {
  const cached = await getCache<Surah[]>(SURAH_LIST_CACHE_KEY)
  const now = Date.now()

  if (cached && cached.value && Array.isArray(cached.value)) {
    const age = now - new Date(cached.savedAt).getTime()
    const isStale = age > QURAN_CACHE_TTL_MS

    // Revalidasi di latar belakang bila online dan cache sudah lewat umur
    if (navigator.onLine && isStale) {
      fetchSurahListFromApi()
        .then((fresh) => setCache(SURAH_LIST_CACHE_KEY, fresh))
        .catch(() => {
          // Abaikan kegagalan revalidasi latar belakang
        })
    }

    return {
      surahs: cached.value,
      fromCache: true,
      isStale,
    }
  }

  // Jika tidak ada di cache, harus ambil dari jaringan
  try {
    const surahs = await fetchSurahListFromApi()
    await setCache(SURAH_LIST_CACHE_KEY, surahs)
    return {
      surahs,
      fromCache: false,
      isStale: false,
    }
  } catch (error) {
    if (cached && cached.value) {
      return {
        surahs: cached.value,
        fromCache: true,
        isStale: true,
      }
    }
    throw error
  }
}

async function fetchSurahListFromApi(): Promise<Surah[]> {
  const url = `${EQURAN_BASE_URL}/surat`
  const json = await fetchWithTimeout<EQuranApiResponse<EQuranSurahListItem[]>>(url, {
    timeoutMs: 12000,
  })

  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new HttpError(
      json.message || 'Gagal memuat daftar surah dari server',
      { status: json.code || 500 },
    )
  }

  return json.data.map(mapRawSurahListItemToDomain)
}

/**
 * Mengambil detail surah beserta seluruh ayatnya dengan strategi Cache-First (IndexedDB).
 */
export async function getSurahDetail(surahNumber: number): Promise<{
  surah: Surah
  fromCache: boolean
  isStale: boolean
}> {
  if (surahNumber < 1 || surahNumber > 114) {
    throw new Error(`Nomor surah tidak valid: ${surahNumber}. Harus antara 1 dan 114.`)
  }

  const cacheKey = `${SURAH_DETAIL_CACHE_KEY_PREFIX}${surahNumber}`
  const cached = await getCache<Surah>(cacheKey)
  const now = Date.now()

  if (cached && cached.value && cached.value.ayahs && cached.value.ayahs.length > 0) {
    const age = now - new Date(cached.savedAt).getTime()
    const isStale = age > QURAN_CACHE_TTL_MS

    if (navigator.onLine && isStale) {
      fetchSurahDetailFromApi(surahNumber)
        .then((fresh) => setCache(cacheKey, fresh))
        .catch(() => {})
    }

    return {
      surah: cached.value,
      fromCache: true,
      isStale,
    }
  }

  try {
    const surah = await fetchSurahDetailFromApi(surahNumber)
    await setCache(cacheKey, surah)
    return {
      surah,
      fromCache: false,
      isStale: false,
    }
  } catch (error) {
    if (cached && cached.value) {
      return {
        surah: cached.value,
        fromCache: true,
        isStale: true,
      }
    }
    throw error
  }
}

async function fetchSurahDetailFromApi(surahNumber: number): Promise<Surah> {
  const url = `${EQURAN_BASE_URL}/surat/${surahNumber}`
  const json = await fetchWithTimeout<EQuranApiResponse<EQuranSurahDetail>>(url, {
    timeoutMs: 15000,
  })

  if (json.code !== 200 || !json.data) {
    throw new HttpError(
      json.message || `Gagal memuat Surah nomor ${surahNumber}`,
      { status: json.code || 500 },
    )
  }

  return mapRawSurahDetailToDomain(json.data)
}

// ==========================================
// MUSHAF PER-HALAMAN (ALQURAN.CLOUD API)
// ==========================================

const ALQURAN_CLOUD_BASE_URL = 'https://api.alquran.cloud/v1'
const MUSHAF_PAGE_CACHE_KEY_PREFIX = 'quran:mushaf-page:'
const mushafMemoryCache = new Map<number, MushafPageData>()

interface AlQuranCloudPageResponse {
  code: number
  status: string
  data: {
    number: number
    ayahs: Array<{
      number: number
      text: string
      numberInSurah: number
      juz: number
      page: number
      surah: {
        number: number
        name: string
        englishName: string
        revelationType: string
        numberOfAyahs: number
      }
    }>
  }
}

const BASMALAH_PREFIX = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ '

function stripLeadingBasmalah(
  text: string,
  surahNumber: number,
  numberInSurah: number,
): string {
  // Al-Fatihah (1) ayat 1 adalah Basmalah itu sendiri; At-Taubah (9) tidak memiliki Basmalah
  if (surahNumber === 1 || surahNumber === 9 || numberInSurah !== 1) {
    return text
  }
  return text.startsWith(BASMALAH_PREFIX)
    ? text.slice(BASMALAH_PREFIX.length).trimStart()
    : text
}

async function fetchMushafPageFromApi(pageNumber: number): Promise<MushafPageData> {
  const url = `${ALQURAN_CLOUD_BASE_URL}/page/${pageNumber}/quran-uthmani`
  const json = await fetchWithTimeout<AlQuranCloudPageResponse>(url, {
    timeoutMs: 15000,
  })

  if (json.code !== 200 || !json.data || !Array.isArray(json.data.ayahs)) {
    throw new HttpError(`Gagal memuat halaman mushaf ${pageNumber}`, {
      status: json.code || 500,
    })
  }

  const surahMap = new Map<
    number,
    { number: number; nameArabic: string; nameLatin: string }
  >()

  const ayahs: MushafAyah[] = json.data.ayahs.map((item) => {
    const latinName = getSurahNameByNumber(item.surah.number)
    if (!surahMap.has(item.surah.number)) {
      surahMap.set(item.surah.number, {
        number: item.surah.number,
        nameArabic: item.surah.name,
        nameLatin: latinName,
      })
    }
    return {
      number: item.number,
      numberInSurah: item.numberInSurah,
      text: stripLeadingBasmalah(item.text, item.surah.number, item.numberInSurah),
      juz: item.juz,
      page: item.page,
      surahNumber: item.surah.number,
      surahNameArabic: item.surah.name,
      surahNameLatin: latinName,
      surahRevelationType: item.surah.revelationType,
      surahTotalAyahs: item.surah.numberOfAyahs,
    }
  })

  return {
    pageNumber: json.data.number,
    juzNumber: ayahs[0]?.juz ?? 1,
    surahs: Array.from(surahMap.values()),
    ayahs,
  }
}

export async function getMushafPage(pageNumber: number): Promise<{
  page: MushafPageData
  fromCache: boolean
}> {
  const mem = mushafMemoryCache.get(pageNumber)
  if (mem) {
    return { page: mem, fromCache: true }
  }

  const cacheKey = `${MUSHAF_PAGE_CACHE_KEY_PREFIX}${pageNumber}`
  const cached = await getCache<MushafPageData>(cacheKey)
  if (cached && cached.value && Array.isArray(cached.value.ayahs)) {
    mushafMemoryCache.set(pageNumber, cached.value)
    return { page: cached.value, fromCache: true }
  }

  const page = await fetchMushafPageFromApi(pageNumber)
  mushafMemoryCache.set(pageNumber, page)
  await setCache(cacheKey, page)
  return { page, fromCache: false }
}

export function prefetchMushafPage(pageNumber: number): void {
  if (pageNumber < 1 || pageNumber > 604) return
  if (typeof navigator !== 'undefined' && !navigator.onLine) return
  if (mushafMemoryCache.has(pageNumber)) return
  void getMushafPage(pageNumber).catch(() => {
    // Abaikan kegagalan prefetch latar belakang
  })
}

/**
 * Memuat seluruh surat dan ayat dalam satu Juz secara berurutan menggunakan
 * getSurahDetail (Cache-First IndexedDB) dan memotong rentang ayat sesuai Juz.
 */
export async function getJuzDetail(juzNumber: number): Promise<JuzDetailData> {
  const juz = getJuzInfo(juzNumber)
  const surahNumbers: number[] = []
  for (let s = juz.startSurah; s <= juz.endSurah; s += 1) {
    surahNumbers.push(s)
  }

  const results = await Promise.all(
    surahNumbers.map((num) => getSurahDetail(num)),
  )

  const segments = results.map(({ surah }) => {
    const slicedAyahs = sliceSurahAyahsForJuz(
      surah.number,
      surah.ayahs ?? [],
      juz,
    )
    const startsAtFirstAyah = slicedAyahs[0]?.number === 1
    const showBasmalah =
      startsAtFirstAyah && surah.number !== 1 && surah.number !== 9

    return {
      surah,
      ayahs: slicedAyahs,
      showBasmalah,
    }
  })

  return {
    juzNumber: juz.juzNumber,
    startSurah: juz.startSurah,
    startSurahName: juz.startSurahName,
    startAyah: juz.startAyah,
    endSurah: juz.endSurah,
    endSurahName: juz.endSurahName,
    endAyah: juz.endAyah,
    segments,
  }
}
