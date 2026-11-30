import type { PrayerName } from '../../../types'

export type CelestialType = 'dawn' | 'sun' | 'horizon-glow' | 'crescent-moon'

export interface PrayerTheme {
  prayer: PrayerName
  label: string
  skyStops: [string, string, string]
  celestialType: CelestialType
  showSunOrb: boolean
  sunPosition?: { cx: number; cy: number; r: number }
  showCrescentMoon: boolean
  showStars: boolean
  showClouds: boolean
  horizonGlowColor: string | null
  hillBackColor: string
  hillFrontColor: string
  mosqueColor: string
  textScrimClass: string
  nextRowClass: string
  nextBadgeClass: string
  iconAccentClass: string
}

const PRAYER_THEMES: Record<PrayerName, PrayerTheme> = {
  subuh: {
    prayer: 'subuh',
    label: 'Subuh',
    skyStops: ['#0F2147', '#26497D', '#E8A87C'],
    celestialType: 'dawn',
    showSunOrb: false,
    showCrescentMoon: false,
    showStars: true,
    showClouds: false,
    horizonGlowColor: '#F6B885',
    hillBackColor: '#1B2D4F',
    hillFrontColor: '#121E38',
    mosqueColor: '#0B1326',
    textScrimClass: 'bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/45',
    nextRowClass:
      'border-sky-500/45 bg-sky-500/10 dark:border-sky-400/40 dark:bg-sky-500/15',
    nextBadgeClass:
      'bg-sky-500/15 text-sky-700 dark:bg-sky-400/20 dark:text-sky-300',
    iconAccentClass: 'text-sky-600 dark:text-sky-400',
  },
  dzuhur: {
    prayer: 'dzuhur',
    label: 'Dzuhur',
    skyStops: ['#0284C7', '#38BDF8', '#BAE6FD'],
    celestialType: 'sun',
    showSunOrb: true,
    sunPosition: { cx: 200, cy: 36, r: 21 },
    showCrescentMoon: false,
    showStars: false,
    showClouds: true,
    horizonGlowColor: null,
    hillBackColor: '#0E7490',
    hillFrontColor: '#155E75',
    mosqueColor: '#0C4A6E',
    textScrimClass: 'bg-gradient-to-b from-slate-950/35 via-slate-950/20 to-slate-950/45',
    nextRowClass:
      'border-cyan-600/45 bg-cyan-500/10 dark:border-cyan-400/40 dark:bg-cyan-500/15',
    nextBadgeClass:
      'bg-cyan-500/15 text-cyan-800 dark:bg-cyan-400/20 dark:text-cyan-300',
    iconAccentClass: 'text-amber-500 dark:text-amber-400',
  },
  ashar: {
    prayer: 'ashar',
    label: 'Ashar',
    skyStops: ['#3B6EA5', '#D99B52', '#F59E0B'],
    celestialType: 'sun',
    showSunOrb: true,
    sunPosition: { cx: 318, cy: 78, r: 19 },
    showCrescentMoon: false,
    showStars: false,
    showClouds: true,
    horizonGlowColor: '#FBBF24',
    hillBackColor: '#7C4A21',
    hillFrontColor: '#5C3414',
    mosqueColor: '#3E210B',
    textScrimClass: 'bg-gradient-to-b from-slate-950/30 via-slate-950/15 to-amber-950/45',
    nextRowClass:
      'border-amber-500/50 bg-amber-500/10 dark:border-amber-400/40 dark:bg-amber-500/15',
    nextBadgeClass:
      'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300',
    iconAccentClass: 'text-amber-600 dark:text-amber-400',
  },
  maghrib: {
    prayer: 'maghrib',
    label: 'Maghrib',
    skyStops: ['#1E1B4B', '#4C1D4E', '#EA580C'],
    celestialType: 'horizon-glow',
    showSunOrb: false,
    showCrescentMoon: false,
    showStars: true,
    showClouds: false,
    horizonGlowColor: '#FB923C',
    hillBackColor: '#2E1437',
    hillFrontColor: '#1E0C26',
    mosqueColor: '#120718',
    textScrimClass: 'bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/45',
    nextRowClass:
      'border-orange-500/50 bg-orange-500/10 dark:border-orange-400/40 dark:bg-orange-500/15',
    nextBadgeClass:
      'bg-orange-500/15 text-orange-700 dark:bg-orange-400/20 dark:text-orange-300',
    iconAccentClass: 'text-orange-500 dark:text-orange-400',
  },
  isya: {
    prayer: 'isya',
    label: 'Isya',
    skyStops: ['#060919', '#0F172A', '#1E1B4B'],
    celestialType: 'crescent-moon',
    showSunOrb: false,
    showCrescentMoon: true,
    showStars: true,
    showClouds: false,
    horizonGlowColor: null,
    hillBackColor: '#111827',
    hillFrontColor: '#090D16',
    mosqueColor: '#05080F',
    textScrimClass: 'bg-gradient-to-b from-slate-950/25 via-transparent to-slate-950/40',
    nextRowClass:
      'border-indigo-500/50 bg-indigo-500/10 dark:border-indigo-400/40 dark:bg-indigo-500/15',
    nextBadgeClass:
      'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-300',
    iconAccentClass: 'text-indigo-500 dark:text-indigo-400',
  },
}

/**
 * Mengembalikan konfigurasi tema visual Hero Card & highlight daftar untuk waktu sholat tertentu.
 */
export function getPrayerTheme(prayerName: PrayerName = 'subuh'): PrayerTheme {
  return PRAYER_THEMES[prayerName] ?? PRAYER_THEMES.subuh
}
