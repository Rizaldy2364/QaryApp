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
  MushafLine,
  MushafPageData,
  MushafSurahMeta,
  MushafWord,
  Surah,
} from './types'
import {
  getJuzInfo,
  getSurahNameByNumber,
  getSurahStartPage,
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
// MUSHAF PER-HALAMAN 15 BARIS (QURAN.COM V4)
// ==========================================

const QURAN_COM_BASE_URL = 'https://api.quran.com/api/v4'
const QCF_V1_FONT_BASE_URL =
  'https://verses.quran.foundation/fonts/quran/hafs/v1/woff2'
const MUSHAF_PAGE_CACHE_KEY_PREFIX = 'quran:mushaf-v3-page:'
const mushafMemoryCache = new Map<number, MushafPageData>()
const mushafFontPromiseCache = new Map<number, Promise<string | null>>()

interface QuranComWordItem {
  id: number
  position: number
  char_type_name: string
  text_uthmani: string
  code_v1?: string
  line_number: number
}

interface QuranComVerseItem {
  id: number
  verse_number: number
  verse_key: string
  juz_number: number
  page_number: number
  words: QuranComWordItem[]
}

interface QuranComByPageResponse {
  verses: QuranComVerseItem[]
  pagination?: {
    per_page: number
    current_page: number
    next_page: number | null
    total_pages: number
    total_records: number
  }
}

async function fetchMushafPageFromApi(pageNumber: number): Promise<MushafPageData> {
  const surahListPromise = getSurahList()
    .then((res) => res.surahs)
    .catch(() => [] as Surah[])

  const verses: QuranComVerseItem[] = []
  let apiPage = 1

  while (apiPage <= 4) {
    const url = `${QURAN_COM_BASE_URL}/verses/by_page/${pageNumber}?words=true&word_fields=code_v1,line_number,char_type_name,text_uthmani&per_page=50&page=${apiPage}`
    const json = await fetchWithTimeout<QuranComByPageResponse>(url, {
      timeoutMs: 15000,
    })

    if (!json || !Array.isArray(json.verses)) {
      throw new HttpError(`Gagal memuat halaman mushaf ${pageNumber}`, {
        status: 500,
      })
    }

    verses.push(...json.verses)
    if (!json.pagination?.next_page) {
      break
    }
    apiPage = json.pagination.next_page
  }

  if (verses.length === 0) {
    throw new HttpError(`Halaman mushaf ${pageNumber} tidak ditemukan`, {
      status: 404,
    })
  }

  const allSurahs = await surahListPromise
  const surahLookup = new Map<number, Surah>(
    allSurahs.map((s) => [s.number, s]),
  )

  const surahMetaMap = new Map<number, MushafSurahMeta>()
  const lines: MushafLine[] = []
  let currentLine: MushafLine | null = null

  let firstSurahNumber = 1
  let firstAyahNumber = 1
  let hasRecordedFirst = false

  for (const verse of verses) {
    const [surahStr, ayahStr] = verse.verse_key.split(':')
    const surahNumber = Number(surahStr) || 1
    const ayahNumber = Number(ayahStr) || verse.verse_number

    if (!hasRecordedFirst) {
      firstSurahNumber = surahNumber
      firstAyahNumber = ayahNumber
      hasRecordedFirst = true
    }

    const surahInfo = surahLookup.get(surahNumber)
    const surahMeta: MushafSurahMeta = surahMetaMap.get(surahNumber) ?? {
      number: surahNumber,
      nameArabic: surahInfo?.nameArabic ?? '',
      nameLatin: surahInfo?.nameLatin ?? getSurahNameByNumber(surahNumber),
      totalAyahs: surahInfo?.totalAyahs ?? 0,
    }
    if (!surahMetaMap.has(surahNumber)) {
      surahMetaMap.set(surahNumber, surahMeta)
    }

    let isFirstWordOfAyahOne = ayahNumber === 1
    const isLastAyahOfSurah =
      surahMeta.totalAyahs > 0 && ayahNumber === surahMeta.totalAyahs

    for (const rawWord of verse.words) {
      if (!rawWord.text_uthmani) continue

      const wordLineNumber = rawWord.line_number || 1
      const word: MushafWord = {
        id: rawWord.id,
        text: rawWord.text_uthmani,
        codeV1: rawWord.code_v1 ?? rawWord.text_uthmani,
        lineNumber: wordLineNumber,
        isAyahEnd: rawWord.char_type_name === 'end',
        surahNumber,
        ayahNumber,
      }

      if (
        !currentLine ||
        currentLine.lineNumber !== wordLineNumber ||
        currentLine.surahNumber !== surahNumber
      ) {
        currentLine = {
          lineNumber: wordLineNumber,
          surahNumber,
          words: [],
        }
        lines.push(currentLine)
      }

      if (isFirstWordOfAyahOne) {
        currentLine.startsAtSurahHead = true
        isFirstWordOfAyahOne = false
      }

      currentLine.words.push(word)

      if (isLastAyahOfSurah && word.isAyahEnd) {
        currentLine.isEndOfSurah = true
      }
    }
  }

  return {
    pageNumber,
    juzNumber: verses[0]?.juz_number ?? 1,
    surahs: Array.from(surahMetaMap.values()),
    lines,
    firstSurahNumber,
    firstAyahNumber,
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
  if (cached && cached.value && Array.isArray(cached.value.lines)) {
    mushafMemoryCache.set(pageNumber, cached.value)
    return { page: cached.value, fromCache: true }
  }

  const page = await fetchMushafPageFromApi(pageNumber)
  mushafMemoryCache.set(pageNumber, page)
  await setCache(cacheKey, page)
  return { page, fromCache: false }
}

/**
 * Memuat font WOFF2 QCF V1 khusus per-halaman secara dinamis menggunakan FontFace API
 * dengan cache di memori agar tidak di-load ulang. Mengembalikan nama font atau null jika gagal.
 */
export function loadMushafPageFont(pageNumber: number): Promise<string | null> {
  if (typeof FontFace === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null)
  }

  const cached = mushafFontPromiseCache.get(pageNumber)
  if (cached) return cached

  const fontFamily = `QCF_P${pageNumber}`
  const fontUrl = `${QCF_V1_FONT_BASE_URL}/p${pageNumber}.woff2`

  const promise = (async () => {
    try {
      const face = new FontFace(fontFamily, `url(${fontUrl}) format('woff2')`, {
        display: 'swap',
      })
      const loaded = await face.load()
      document.fonts.add(loaded)
      return fontFamily
    } catch {
      mushafFontPromiseCache.delete(pageNumber)
      return null
    }
  })()

  mushafFontPromiseCache.set(pageNumber, promise)
  return promise
}

export function prefetchMushafPage(pageNumber: number): void {
  if (pageNumber < 1 || pageNumber > 604) return
  if (typeof navigator !== 'undefined' && !navigator.onLine) return
  if (!mushafMemoryCache.has(pageNumber)) {
    void getMushafPage(pageNumber).catch(() => {
      // Abaikan kegagalan prefetch latar belakang
    })
  }
  void loadMushafPageFont(pageNumber)
}

const versePageCache = new Map<string, number>()

interface QuranComByKeyResponse {
  verse?: {
    page_number?: number
  }
}

/**
 * Mengembalikan nomor halaman mushaf (1..604) untuk kombinasi surat & ayat tertentu.
 */
export async function getMushafPageByVerseKey(
  surahNumber: number,
  ayahNumber: number,
): Promise<number> {
  if (ayahNumber <= 1) {
    return getSurahStartPage(surahNumber)
  }

  const key = `${surahNumber}:${ayahNumber}`
  const cached = versePageCache.get(key)
  if (cached) return cached

  try {
    const url = `${QURAN_COM_BASE_URL}/verses/by_key/${key}`
    const json = await fetchWithTimeout<QuranComByKeyResponse>(url, {
      timeoutMs: 10000,
    })
    const pageNumber = json?.verse?.page_number
    if (typeof pageNumber === 'number' && pageNumber >= 1 && pageNumber <= 604) {
      versePageCache.set(key, pageNumber)
      return pageNumber
    }
  } catch {
    // Fallback ke halaman awal surat jika offline / jaringan gagal
  }

  return getSurahStartPage(surahNumber)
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
