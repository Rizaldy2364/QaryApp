export interface JuzInfo {
  juzNumber: number
  startSurah: number
  startSurahName: string
  startAyah: number
  endSurah: number
  endSurahName: string
  endAyah: number
  startPage: number
  endPage: number
}

export const JUZ_LIST: ReadonlyArray<JuzInfo> = [
  { juzNumber: 1, startSurah: 1, startSurahName: 'Al-Fatihah', startAyah: 1, endSurah: 2, endSurahName: 'Al-Baqarah', endAyah: 141, startPage: 1, endPage: 21 },
  { juzNumber: 2, startSurah: 2, startSurahName: 'Al-Baqarah', startAyah: 142, endSurah: 2, endSurahName: 'Al-Baqarah', endAyah: 252, startPage: 22, endPage: 41 },
  { juzNumber: 3, startSurah: 2, startSurahName: 'Al-Baqarah', startAyah: 253, endSurah: 3, endSurahName: "Ali 'Imran", endAyah: 92, startPage: 42, endPage: 61 },
  { juzNumber: 4, startSurah: 3, startSurahName: "Ali 'Imran", startAyah: 93, endSurah: 4, endSurahName: "An-Nisa'", endAyah: 23, startPage: 62, endPage: 81 },
  { juzNumber: 5, startSurah: 4, startSurahName: "An-Nisa'", startAyah: 24, endSurah: 4, endSurahName: "An-Nisa'", endAyah: 147, startPage: 82, endPage: 101 },
  { juzNumber: 6, startSurah: 4, startSurahName: "An-Nisa'", startAyah: 148, endSurah: 5, endSurahName: "Al-Ma'idah", endAyah: 81, startPage: 102, endPage: 120 },
  { juzNumber: 7, startSurah: 5, startSurahName: "Al-Ma'idah", startAyah: 82, endSurah: 6, endSurahName: "Al-An'am", endAyah: 110, startPage: 121, endPage: 141 },
  { juzNumber: 8, startSurah: 6, startSurahName: "Al-An'am", startAyah: 111, endSurah: 7, endSurahName: "Al-A'raf", endAyah: 87, startPage: 142, endPage: 161 },
  { juzNumber: 9, startSurah: 7, startSurahName: "Al-A'raf", startAyah: 88, endSurah: 8, endSurahName: 'Al-Anfal', endAyah: 40, startPage: 162, endPage: 181 },
  { juzNumber: 10, startSurah: 8, startSurahName: 'Al-Anfal', startAyah: 41, endSurah: 9, endSurahName: 'At-Taubah', endAyah: 92, startPage: 182, endPage: 200 },
  { juzNumber: 11, startSurah: 9, startSurahName: 'At-Taubah', startAyah: 93, endSurah: 11, endSurahName: 'Hud', endAyah: 5, startPage: 201, endPage: 221 },
  { juzNumber: 12, startSurah: 11, startSurahName: 'Hud', startAyah: 6, endSurah: 12, endSurahName: 'Yusuf', endAyah: 52, startPage: 222, endPage: 241 },
  { juzNumber: 13, startSurah: 12, startSurahName: 'Yusuf', startAyah: 53, endSurah: 14, endSurahName: 'Ibrahim', endAyah: 52, startPage: 242, endPage: 261 },
  { juzNumber: 14, startSurah: 15, startSurahName: 'Al-Hijr', startAyah: 1, endSurah: 16, endSurahName: 'An-Nahl', endAyah: 128, startPage: 262, endPage: 281 },
  { juzNumber: 15, startSurah: 17, startSurahName: "Al-Isra'", startAyah: 1, endSurah: 18, endSurahName: 'Al-Kahf', endAyah: 74, startPage: 282, endPage: 301 },
  { juzNumber: 16, startSurah: 18, startSurahName: 'Al-Kahf', startAyah: 75, endSurah: 20, endSurahName: 'Taha', endAyah: 135, startPage: 302, endPage: 321 },
  { juzNumber: 17, startSurah: 21, startSurahName: "Al-Anbiya'", startAyah: 1, endSurah: 22, endSurahName: 'Al-Hajj', endAyah: 78, startPage: 322, endPage: 341 },
  { juzNumber: 18, startSurah: 23, startSurahName: "Al-Mu'minun", startAyah: 1, endSurah: 25, endSurahName: 'Al-Furqan', endAyah: 20, startPage: 342, endPage: 361 },
  { juzNumber: 19, startSurah: 25, startSurahName: 'Al-Furqan', startAyah: 21, endSurah: 27, endSurahName: 'An-Naml', endAyah: 55, startPage: 362, endPage: 381 },
  { juzNumber: 20, startSurah: 27, startSurahName: 'An-Naml', startAyah: 56, endSurah: 29, endSurahName: "Al-'Ankabut", endAyah: 45, startPage: 382, endPage: 401 },
  { juzNumber: 21, startSurah: 29, startSurahName: "Al-'Ankabut", startAyah: 46, endSurah: 33, endSurahName: 'Al-Ahzab', endAyah: 30, startPage: 402, endPage: 421 },
  { juzNumber: 22, startSurah: 33, startSurahName: 'Al-Ahzab', startAyah: 31, endSurah: 36, endSurahName: 'Yasin', endAyah: 27, startPage: 422, endPage: 441 },
  { juzNumber: 23, startSurah: 36, startSurahName: 'Yasin', startAyah: 28, endSurah: 39, endSurahName: 'Az-Zumar', endAyah: 31, startPage: 442, endPage: 461 },
  { juzNumber: 24, startSurah: 39, startSurahName: 'Az-Zumar', startAyah: 32, endSurah: 41, endSurahName: 'Fussilat', endAyah: 46, startPage: 462, endPage: 481 },
  { juzNumber: 25, startSurah: 41, startSurahName: 'Fussilat', startAyah: 47, endSurah: 45, endSurahName: 'Al-Jasiyah', endAyah: 37, startPage: 482, endPage: 501 },
  { juzNumber: 26, startSurah: 46, startSurahName: 'Al-Ahqaf', startAyah: 1, endSurah: 51, endSurahName: 'Az-Zariyat', endAyah: 30, startPage: 502, endPage: 521 },
  { juzNumber: 27, startSurah: 51, startSurahName: 'Az-Zariyat', startAyah: 31, endSurah: 57, endSurahName: 'Al-Hadid', endAyah: 29, startPage: 522, endPage: 541 },
  { juzNumber: 28, startSurah: 58, startSurahName: 'Al-Mujadalah', startAyah: 1, endSurah: 66, endSurahName: 'At-Tahrim', endAyah: 12, startPage: 542, endPage: 561 },
  { juzNumber: 29, startSurah: 67, startSurahName: 'Al-Mulk', startAyah: 1, endSurah: 77, endSurahName: 'Al-Mursalat', endAyah: 50, startPage: 562, endPage: 581 },
  { juzNumber: 30, startSurah: 78, startSurahName: "An-Naba'", startAyah: 1, endSurah: 114, endSurahName: 'An-Nas', endAyah: 6, startPage: 582, endPage: 604 },
]

export const TOTAL_MUSHAF_PAGES = 604

const SURAH_START_PAGES: ReadonlyArray<{ number: number; name: string; page: number }> = [
  { number: 1, name: 'Al-Fatihah', page: 1 },
  { number: 2, name: 'Al-Baqarah', page: 2 },
  { number: 3, name: "Ali 'Imran", page: 50 },
  { number: 4, name: "An-Nisa'", page: 77 },
  { number: 5, name: "Al-Ma'idah", page: 106 },
  { number: 6, name: "Al-An'am", page: 128 },
  { number: 7, name: "Al-A'raf", page: 151 },
  { number: 8, name: 'Al-Anfal', page: 177 },
  { number: 9, name: 'At-Taubah', page: 187 },
  { number: 10, name: 'Yunus', page: 208 },
  { number: 11, name: 'Hud', page: 221 },
  { number: 12, name: 'Yusuf', page: 235 },
  { number: 13, name: "Ar-Ra'd", page: 249 },
  { number: 14, name: 'Ibrahim', page: 255 },
  { number: 15, name: 'Al-Hijr', page: 262 },
  { number: 16, name: 'An-Nahl', page: 267 },
  { number: 17, name: "Al-Isra'", page: 282 },
  { number: 18, name: 'Al-Kahf', page: 293 },
  { number: 19, name: 'Maryam', page: 305 },
  { number: 20, name: 'Taha', page: 312 },
  { number: 21, name: "Al-Anbiya'", page: 322 },
  { number: 22, name: 'Al-Hajj', page: 332 },
  { number: 23, name: "Al-Mu'minun", page: 342 },
  { number: 24, name: 'An-Nur', page: 350 },
  { number: 25, name: 'Al-Furqan', page: 359 },
  { number: 26, name: "Asy-Syu'ara'", page: 367 },
  { number: 27, name: 'An-Naml', page: 377 },
  { number: 28, name: 'Al-Qasas', page: 385 },
  { number: 29, name: "Al-'Ankabut", page: 396 },
  { number: 30, name: 'Ar-Rum', page: 404 },
  { number: 31, name: 'Luqman', page: 411 },
  { number: 32, name: 'As-Sajdah', page: 415 },
  { number: 33, name: 'Al-Ahzab', page: 418 },
  { number: 34, name: "Saba'", page: 428 },
  { number: 35, name: 'Fatir', page: 434 },
  { number: 36, name: 'Yasin', page: 440 },
  { number: 37, name: 'As-Saffat', page: 446 },
  { number: 38, name: 'Sad', page: 453 },
  { number: 39, name: 'Az-Zumar', page: 458 },
  { number: 40, name: 'Ghafir', page: 467 },
  { number: 41, name: 'Fussilat', page: 477 },
  { number: 42, name: 'Asy-Syura', page: 483 },
  { number: 43, name: 'Az-Zukhruf', page: 489 },
  { number: 44, name: 'Ad-Dukhan', page: 496 },
  { number: 45, name: 'Al-Jasiyah', page: 499 },
  { number: 46, name: 'Al-Ahqaf', page: 502 },
  { number: 47, name: 'Muhammad', page: 507 },
  { number: 48, name: 'Al-Fath', page: 511 },
  { number: 49, name: 'Al-Hujurat', page: 515 },
  { number: 50, name: 'Qaf', page: 518 },
  { number: 51, name: 'Az-Zariyat', page: 520 },
  { number: 52, name: 'At-Tur', page: 523 },
  { number: 53, name: 'An-Najm', page: 526 },
  { number: 54, name: 'Al-Qamar', page: 528 },
  { number: 55, name: 'Ar-Rahman', page: 531 },
  { number: 56, name: "Al-Waqi'ah", page: 534 },
  { number: 57, name: 'Al-Hadid', page: 537 },
  { number: 58, name: 'Al-Mujadalah', page: 542 },
  { number: 59, name: 'Al-Hasyr', page: 545 },
  { number: 60, name: 'Al-Mumtahanah', page: 549 },
  { number: 61, name: 'As-Saff', page: 551 },
  { number: 62, name: "Al-Jumu'ah", page: 553 },
  { number: 63, name: 'Al-Munafiqun', page: 554 },
  { number: 64, name: 'At-Tagabun', page: 556 },
  { number: 65, name: 'At-Talaq', page: 558 },
  { number: 66, name: 'At-Tahrim', page: 560 },
  { number: 67, name: 'Al-Mulk', page: 562 },
  { number: 68, name: 'Al-Qalam', page: 564 },
  { number: 69, name: 'Al-Haqqah', page: 566 },
  { number: 70, name: "Al-Ma'arij", page: 568 },
  { number: 71, name: 'Nuh', page: 570 },
  { number: 72, name: 'Al-Jinn', page: 572 },
  { number: 73, name: 'Al-Muzzammil', page: 574 },
  { number: 74, name: 'Al-Muddassir', page: 575 },
  { number: 75, name: 'Al-Qiyamah', page: 577 },
  { number: 76, name: 'Al-Insan', page: 578 },
  { number: 77, name: 'Al-Mursalat', page: 580 },
  { number: 78, name: "An-Naba'", page: 582 },
  { number: 79, name: "An-Nazi'at", page: 583 },
  { number: 80, name: "'Abasa", page: 585 },
  { number: 81, name: 'At-Takwir', page: 586 },
  { number: 82, name: 'Al-Infitar', page: 587 },
  { number: 83, name: 'Al-Mutaffifin', page: 587 },
  { number: 84, name: 'Al-Insyiqaq', page: 589 },
  { number: 85, name: 'Al-Buruj', page: 590 },
  { number: 86, name: 'At-Tariq', page: 591 },
  { number: 87, name: "Al-A'la", page: 591 },
  { number: 88, name: 'Al-Gasyiyah', page: 592 },
  { number: 89, name: 'Al-Fajr', page: 593 },
  { number: 90, name: 'Al-Balad', page: 594 },
  { number: 91, name: 'Asy-Syams', page: 595 },
  { number: 92, name: 'Al-Lail', page: 595 },
  { number: 93, name: 'Ad-Duha', page: 596 },
  { number: 94, name: 'Asy-Syarh', page: 596 },
  { number: 95, name: 'At-Tin', page: 597 },
  { number: 96, name: "Al-'Alaq", page: 597 },
  { number: 97, name: 'Al-Qadr', page: 598 },
  { number: 98, name: 'Al-Bayyinah', page: 598 },
  { number: 99, name: 'Az-Zalzalah', page: 599 },
  { number: 100, name: "Al-'Adiyat", page: 599 },
  { number: 101, name: "Al-Qari'ah", page: 600 },
  { number: 102, name: 'At-Takasur', page: 600 },
  { number: 103, name: "Al-'Asr", page: 601 },
  { number: 104, name: 'Al-Humazah', page: 601 },
  { number: 105, name: 'Al-Fil', page: 601 },
  { number: 106, name: 'Quraisy', page: 602 },
  { number: 107, name: "Al-Ma'un", page: 602 },
  { number: 108, name: 'Al-Kausar', page: 602 },
  { number: 109, name: 'Al-Kafirun', page: 603 },
  { number: 110, name: 'An-Nasr', page: 603 },
  { number: 111, name: 'Al-Lahab', page: 603 },
  { number: 112, name: 'Al-Ikhlas', page: 604 },
  { number: 113, name: 'Al-Falaq', page: 604 },
  { number: 114, name: 'An-Nas', page: 604 },
]

export interface MushafPageMeta {
  pageNumber: number
  juzNumber: number
  surahName: string
  surahNumber: number
}

/**
 * Mengembalikan metadata halaman mushaf standar Madinah (1..604):
 * nomor Juz dan nama Surah utama pada halaman tersebut.
 */
export function getMushafPageMeta(pageNumber: number): MushafPageMeta {
  const clamped = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, Math.floor(pageNumber)))

  let juzNumber = 1
  for (const juz of JUZ_LIST) {
    if (clamped >= juz.startPage && clamped <= juz.endPage) {
      juzNumber = juz.juzNumber
      break
    }
  }

  let matchedSurah = SURAH_START_PAGES[0]
  for (const surah of SURAH_START_PAGES) {
    if (surah.page <= clamped) {
      matchedSurah = surah
    } else {
      break
    }
  }

  return {
    pageNumber: clamped,
    juzNumber,
    surahName: matchedSurah.name,
    surahNumber: matchedSurah.number,
  }
}

export function getAllMushafPagesMeta(): MushafPageMeta[] {
  return Array.from({ length: TOTAL_MUSHAF_PAGES }, (_, idx) =>
    getMushafPageMeta(idx + 1),
  )
}

export function getSurahNameByNumber(surahNumber: number): string {
  return (
    SURAH_START_PAGES.find((s) => s.number === surahNumber)?.name ??
    `Surah ${surahNumber}`
  )
}

export function getSurahStartPage(surahNumber: number): number {
  return SURAH_START_PAGES.find((s) => s.number === surahNumber)?.page ?? 1
}

export function getJuzInfo(juzNumber: number): JuzInfo {
  const clamped = Math.max(1, Math.min(30, Math.floor(juzNumber)))
  return JUZ_LIST[clamped - 1] ?? JUZ_LIST[0]
}

/**
 * Memotong daftar ayat suatu surah agar hanya menyertakan ayat yang berada
 * di dalam batas awal & akhir Juz tertentu.
 */
export function sliceSurahAyahsForJuz<T extends { number: number }>(
  surahNumber: number,
  ayahs: readonly T[],
  juz: JuzInfo,
): T[] {
  if (surahNumber < juz.startSurah || surahNumber > juz.endSurah) {
    return []
  }

  const minAyah = surahNumber === juz.startSurah ? juz.startAyah : 1
  const maxAyah =
    surahNumber === juz.endSurah ? juz.endAyah : Number.POSITIVE_INFINITY

  return ayahs.filter((a) => a.number >= minAyah && a.number <= maxAyah)
}

/**
 * Mengonversi angka Latin ke angka Arab-Indic (٠١٢٣٤٥٦٧٨٩) untuk ornamen mushaf.
 */
export function toArabicIndicNumber(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
  return String(num)
    .split('')
    .map((ch) => {
      const idx = Number(ch)
      return Number.isNaN(idx) ? ch : digits[idx]
    })
    .join('')
}
