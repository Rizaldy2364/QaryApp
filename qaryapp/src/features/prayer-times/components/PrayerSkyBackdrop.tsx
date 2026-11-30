import { useId } from 'react'
import { getPrayerTheme, type PrayerTheme } from '../lib/prayer-theme'
import type { PrayerName } from '../../../types'

interface PrayerSkyBackdropProps {
  theme: PrayerTheme
  variant?: 'card' | 'home'
}

const ALL_PRAYERS: PrayerName[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']

const STARS = [
  { cx: 44, cy: 26, r: 1.2, opacity: 0.75 },
  { cx: 92, cy: 42, r: 0.9, opacity: 0.55 },
  { cx: 146, cy: 20, r: 1.4, opacity: 0.85 },
  { cx: 215, cy: 30, r: 1.0, opacity: 0.65 },
  { cx: 266, cy: 22, r: 1.3, opacity: 0.8 },
  { cx: 336, cy: 40, r: 1.1, opacity: 0.7 },
  { cx: 374, cy: 26, r: 0.9, opacity: 0.6 },
  { cx: 175, cy: 54, r: 0.8, opacity: 0.5 },
]

const SUN_MOTION_CARD: Record<
  PrayerName,
  { x: number; y: number; opacity: number; scale: number }
> = {
  subuh: { x: 96, y: 170, opacity: 0, scale: 0.75 },
  dzuhur: { x: 200, y: 42, opacity: 1, scale: 1 },
  ashar: { x: 316, y: 82, opacity: 0.95, scale: 0.94 },
  maghrib: { x: 334, y: 176, opacity: 0, scale: 0.75 },
  isya: { x: 334, y: 184, opacity: 0, scale: 0.75 },
}

const SUN_MOTION_HOME: Record<
  PrayerName,
  { x: number; y: number; opacity: number; scale: number }
> = {
  subuh: { x: 96, y: 246, opacity: 0, scale: 0.75 },
  dzuhur: { x: 200, y: 54, opacity: 1, scale: 1 },
  ashar: { x: 326, y: 122, opacity: 0.95, scale: 0.94 },
  maghrib: { x: 340, y: 248, opacity: 0, scale: 0.75 },
  isya: { x: 340, y: 254, opacity: 0, scale: 0.75 },
}

const MOON_MOTION_CARD: Record<
  PrayerName,
  { x: number; y: number; opacity: number; scale: number }
> = {
  subuh: { x: 326, y: 172, opacity: 0, scale: 0.8 },
  dzuhur: { x: 326, y: 180, opacity: 0, scale: 0.8 },
  ashar: { x: 326, y: 180, opacity: 0, scale: 0.8 },
  maghrib: { x: 326, y: 170, opacity: 0, scale: 0.85 },
  isya: { x: 326, y: 66, opacity: 1, scale: 1 },
}

const MOON_MOTION_HOME: Record<
  PrayerName,
  { x: number; y: number; opacity: number; scale: number }
> = {
  subuh: { x: 326, y: 246, opacity: 0, scale: 0.8 },
  dzuhur: { x: 326, y: 254, opacity: 0, scale: 0.8 },
  ashar: { x: 326, y: 254, opacity: 0, scale: 0.8 },
  maghrib: { x: 326, y: 244, opacity: 0, scale: 0.85 },
  isya: { x: 326, y: 88, opacity: 1, scale: 1 },
}

/**
 * Layer background langit dinamis + animasi benda langit (matahari, bulan sabit,
 * bintang, awan, cahaya fajar/syafaq, & siluet masjid) yang selalu ter-mount
 * dan bertransisi mulus antar 5 waktu sholat.
 */
export function PrayerSkyBackdrop({
  theme,
  variant = 'card',
}: PrayerSkyBackdropProps) {
  const uid = useId().replace(/:/g, '')
  const dawnGlowId = `dawn-glow-${uid}`
  const syafaqGlowId = `syafaq-glow-${uid}`
  const sunGlowId = `sun-glow-${uid}`

  const isHome = variant === 'home'
  const viewBox = isHome ? '0 0 400 260' : '0 0 400 180'
  const sunState = isHome
    ? SUN_MOTION_HOME[theme.prayer]
    : SUN_MOTION_CARD[theme.prayer]
  const moonState = isHome
    ? MOON_MOTION_HOME[theme.prayer]
    : MOON_MOTION_CARD[theme.prayer]

  const starsOpacity =
    theme.prayer === 'isya'
      ? 1
      : theme.prayer === 'subuh'
        ? 0.52
        : theme.prayer === 'maghrib'
          ? 0.42
          : 0
  const cloudsOpacity =
    theme.prayer === 'dzuhur' ? 0.42 : theme.prayer === 'ashar' ? 0.26 : 0
  const cloudsTranslateX = theme.prayer === 'ashar' ? 14 : 0
  const dawnOpacity = theme.prayer === 'subuh' ? 0.9 : 0
  const syafaqOpacity =
    theme.prayer === 'maghrib' ? 0.95 : theme.prayer === 'ashar' ? 0.38 : 0

  const landscapeOffsetY = isHome ? 74 : 0

  return (
    <>
      {/* 5 Layer Gradien Langit yang Selalu Ter-mount (Crossfade Smooth 1000ms) */}
      {ALL_PRAYERS.map((p) => {
        const layerTheme = getPrayerTheme(p)
        const isActive = p === theme.prayer
        return (
          <div
            key={p}
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, ${layerTheme.skyStops[0]} 0%, ${layerTheme.skyStops[1]} 55%, ${layerTheme.skyStops[2]} 100%)`,
            }}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )
      })}

      {/* Ilustrasi Langit, Benda Langit, & Siluet Masjid */}
      <svg
        aria-hidden="true"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <defs>
          <radialGradient id={dawnGlowId} cx="50%" cy="88%" r="55%">
            <stop offset="0%" stopColor="#F6B885" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#F6B885" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#F6B885" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={syafaqGlowId} cx="50%" cy="88%" r="55%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#EA580C" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#FDE047" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#FDE047" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pendaran Fajar (Subuh) */}
        <ellipse
          cx="200"
          cy={154 + landscapeOffsetY}
          rx="195"
          ry="62"
          fill={`url(#${dawnGlowId})`}
          style={{
            opacity: dawnOpacity,
            transform: dawnOpacity > 0 ? 'translateY(0px)' : 'translateY(16px)',
            transition: 'opacity 1000ms ease-in-out, transform 1000ms ease-in-out',
          }}
        />

        {/* Pendaran Syafaq Senja (Maghrib) */}
        <ellipse
          cx="200"
          cy={154 + landscapeOffsetY}
          rx="195"
          ry="64"
          fill={`url(#${syafaqGlowId})`}
          style={{
            opacity: syafaqOpacity,
            transform: syafaqOpacity > 0 ? 'translateY(0px)' : 'translateY(18px)',
            transition: 'opacity 1000ms ease-in-out, transform 1000ms ease-in-out',
          }}
        />

        {/* Bintang-bintang */}
        <g
          style={{
            opacity: starsOpacity,
            transition: 'opacity 1000ms ease-in-out',
          }}
        >
          {STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill="#FFFFFF"
              fillOpacity={star.opacity}
            />
          ))}
        </g>

        {/* Awan Putih Cerah */}
        <g
          fill="#FFFFFF"
          style={{
            opacity: cloudsOpacity,
            transform: `translateX(${cloudsTranslateX}px)`,
            transition: 'opacity 1000ms ease-in-out, transform 1000ms ease-in-out',
          }}
        >
          <path d="M52 54C52 49.5 55.8 46 60.5 46C61.8 42.5 65.2 40 69.2 40C74.2 40 78.3 43.7 78.9 48.5C82.4 49 85 51.9 85 55.5C85 59.4 81.8 62.5 77.8 62.5H60C55.6 62.5 52 58.7 52 54Z" />
          <path d="M286 44C286 40.4 289.1 37.5 293 37.5C294.1 34.6 296.9 32.5 300.3 32.5C304.5 32.5 308 35.6 308.5 39.6C311.4 40 313.5 42.4 313.5 45.3C313.5 48.5 310.9 51 307.6 51H292.6C289 51 286 47.9 286 44Z" />
        </g>

        {/* Bola Matahari + Pendaran */}
        <g
          style={{
            opacity: sunState.opacity,
            transform: `translate(${sunState.x}px, ${sunState.y}px) scale(${sunState.scale})`,
            transition: 'transform 1000ms ease-in-out, opacity 1000ms ease-in-out',
          }}
        >
          <circle cx="0" cy="0" r="48" fill={`url(#${sunGlowId})`} />
          <circle cx="0" cy="0" r="20" fill="#FEF9C3" />
        </g>

        {/* Bulan Sabit */}
        <g
          style={{
            opacity: moonState.opacity,
            transform: `translate(${moonState.x}px, ${moonState.y}px) scale(${moonState.scale})`,
            transition: 'transform 1000ms ease-in-out, opacity 1000ms ease-in-out',
          }}
        >
          <circle cx="0" cy="0" r="22" fill="#E0E7FF" fillOpacity="0.16" />
          <path
            d="M4 -14C-3.5 -13.6 -9.5 -7.4 -9.5 0.2C-9.5 8 -3.2 14.3 4.6 14.3C7.3 14.3 9.8 13.5 12 12.2C6.2 11.5 1.7 6.5 1.7 0.4C1.7 -5.5 5.9 -10.4 11.5 -11.3C9.3 -13.1 6.7 -14.1 4 -14Z"
            fill="#F8FAFC"
          />
        </g>

        {/* Siluet Bukit & Masjid */}
        <g transform={`translate(0, ${landscapeOffsetY})`}>
          <path
            d="M0 156Q70 128 155 148T310 140Q360 135 400 148V190H0Z"
            fillOpacity="0.72"
            style={{
              fill: theme.hillBackColor,
              transition: 'fill 1000ms ease-in-out',
            }}
          />

          <g
            fillOpacity="0.92"
            style={{
              fill: theme.mosqueColor,
              transition: 'fill 1000ms ease-in-out',
            }}
          >
            <rect x="284" y="106" width="8" height="46" />
            <path d="M283 106L288 94L293 106Z" />
            <path d="M230 142C230 123 244 112 256 112C268 112 282 123 282 142Z" />
            <rect x="255" y="105" width="2" height="8" />
            <rect x="220" y="140" width="76" height="26" />
            <path d="M218 140C218 131 224 126 230 126C236 126 242 131 242 140Z" />
          </g>

          <path
            d="M0 164Q95 142 200 160T400 154V190H0Z"
            style={{
              fill: theme.hillFrontColor,
              transition: 'fill 1000ms ease-in-out',
            }}
          />
        </g>
      </svg>

      {/* Scrim Halus untuk Kontras Teks */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 transition-colors duration-1000 ${theme.textScrimClass}`}
      />
    </>
  )
}
