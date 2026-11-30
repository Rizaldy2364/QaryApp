import { describe, it, expect } from 'vitest'
import { getPrayerTheme } from '../prayer-theme'
import type { PrayerName } from '../../../../types'

const ALL_PRAYERS: PrayerName[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']

describe('getPrayerTheme', () => {
  it('mengembalikan konfigurasi tema unik dan valid untuk kelima waktu sholat', () => {
    const gradients = new Set<string>()
    const themes = ALL_PRAYERS.map((name) => getPrayerTheme(name))

    for (const theme of themes) {
      expect(theme.prayer).toBeTruthy()
      expect(theme.label).toBeTruthy()
      expect(theme.skyStops).toHaveLength(3)
      expect(theme.nextRowClass).toBeTruthy()
      expect(theme.mosqueColor).toBeTruthy()
      gradients.add(theme.skyStops.join(','))
    }

    expect(gradients.size).toBe(5)
  })

  it('menampilkan bola matahari pada Dzuhur (tinggi) dan Ashar (condong barat)', () => {
    const dzuhur = getPrayerTheme('dzuhur')
    const ashar = getPrayerTheme('ashar')

    expect(dzuhur.showSunOrb).toBe(true)
    expect(dzuhur.sunPosition).toBeDefined()
    expect(ashar.showSunOrb).toBe(true)
    expect(ashar.sunPosition).toBeDefined()
    // Posisi vertikal matahari Dzuhur lebih tinggi (nilai cy lebih kecil) daripada Ashar
    expect(dzuhur.sunPosition!.cy).toBeLessThan(ashar.sunPosition!.cy)
  })

  it('tidak menampilkan bola matahari pada Maghrib dan tetap menyisakan cahaya syafaq di ufuk', () => {
    const maghrib = getPrayerTheme('maghrib')

    expect(maghrib.showSunOrb).toBe(false)
    expect(maghrib.celestialType).toBe('horizon-glow')
    expect(maghrib.horizonGlowColor).toBeTruthy()
  })

  it('menampilkan bulan sabit dan bintang pada Isya serta cahaya fajar pada Subuh', () => {
    const isya = getPrayerTheme('isya')
    const subuh = getPrayerTheme('subuh')

    expect(isya.showCrescentMoon).toBe(true)
    expect(isya.showStars).toBe(true)
    expect(isya.showSunOrb).toBe(false)

    expect(subuh.celestialType).toBe('dawn')
    expect(subuh.showSunOrb).toBe(false)
    expect(subuh.horizonGlowColor).toBeTruthy()
  })
})
