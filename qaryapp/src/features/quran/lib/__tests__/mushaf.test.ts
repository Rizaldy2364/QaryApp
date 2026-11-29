import { describe, expect, it } from 'vitest'
import {
  getAllMushafPagesMeta,
  getJuzInfo,
  getMushafPageMeta,
  JUZ_LIST,
  sliceSurahAyahsForJuz,
  toArabicIndicNumber,
  TOTAL_MUSHAF_PAGES,
} from '../../mushaf'

describe('mushaf metadata helpers', () => {
  it('menyediakan 30 juz lengkap dari halaman 1 sampai 604', () => {
    expect(JUZ_LIST).toHaveLength(30)
    expect(JUZ_LIST[0].startPage).toBe(1)
    expect(JUZ_LIST[29].endPage).toBe(TOTAL_MUSHAF_PAGES)
  })

  it('mengembalikan metadata surah dan juz yang tepat untuk halaman mushaf', () => {
    expect(getMushafPageMeta(1)).toEqual({
      pageNumber: 1,
      juzNumber: 1,
      surahName: 'Al-Fatihah',
      surahNumber: 1,
    })

    expect(getMushafPageMeta(604)).toEqual({
      pageNumber: 604,
      juzNumber: 30,
      surahName: 'An-Nas',
      surahNumber: 114,
    })

    expect(getAllMushafPagesMeta()).toHaveLength(604)
  })

  it('mengonversi angka Latin ke angka Arab-Indic', () => {
    expect(toArabicIndicNumber(1)).toBe('١')
    expect(toArabicIndicNumber(255)).toBe('٢٥٥')
    expect(toArabicIndicNumber(604)).toBe('٦٠٤')
  })

  it('memotong rentang ayat Juz 1, Juz 2, dan Juz 30 dengan tepat', () => {
    const makeAyahs = (count: number) =>
      Array.from({ length: count }, (_, i) => ({ number: i + 1 }))

    // Juz 1: Al-Fatihah 1..7 dan Al-Baqarah 1..141
    const juz1 = getJuzInfo(1)
    expect(sliceSurahAyahsForJuz(1, makeAyahs(7), juz1)).toHaveLength(7)
    const juz1Baqarah = sliceSurahAyahsForJuz(2, makeAyahs(286), juz1)
    expect(juz1Baqarah[0].number).toBe(1)
    expect(juz1Baqarah[juz1Baqarah.length - 1].number).toBe(141)
    expect(juz1Baqarah).toHaveLength(141)

    // Juz 2: Al-Baqarah 142..252
    const juz2 = getJuzInfo(2)
    const juz2Baqarah = sliceSurahAyahsForJuz(2, makeAyahs(286), juz2)
    expect(juz2Baqarah[0].number).toBe(142)
    expect(juz2Baqarah[juz2Baqarah.length - 1].number).toBe(252)
    expect(juz2Baqarah).toHaveLength(111)

    // Juz 30: An-Naba' (78) 1..40 sampai An-Nas (114) 1..6
    const juz30 = getJuzInfo(30)
    expect(sliceSurahAyahsForJuz(77, makeAyahs(50), juz30)).toEqual([])
    expect(sliceSurahAyahsForJuz(78, makeAyahs(40), juz30)).toHaveLength(40)
    expect(sliceSurahAyahsForJuz(114, makeAyahs(6), juz30)).toHaveLength(6)
  })
})
