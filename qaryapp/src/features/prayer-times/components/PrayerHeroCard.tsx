import { Link } from 'react-router'
import { Clock, MapPin } from 'lucide-react'
import { PrayerSkyBackdrop } from './PrayerSkyBackdrop'
import { useGraceCountdown } from '../lib/useGraceCountdown'
import type { PrayerTheme } from '../lib/prayer-theme'

interface PrayerHeroCardProps {
  theme: PrayerTheme
  skyTheme?: PrayerTheme
  cityName: string
  formattedDate: string
  prayerTime: string
  countdownText: string
  isGracePeriod?: boolean
  graceEndsAt?: Date | null
  graceNextPrayerLabel?: string
  onGraceExpire?: () => void
}

export function PrayerHeroCard({
  theme,
  skyTheme,
  cityName,
  formattedDate,
  prayerTime,
  countdownText,
  isGracePeriod = false,
  graceEndsAt = null,
  graceNextPrayerLabel,
  onGraceExpire,
}: PrayerHeroCardProps) {
  const graceCountdown = useGraceCountdown(isGracePeriod ? graceEndsAt : null, onGraceExpire)

  return (
    <section
      aria-label={`Jadwal sholat terdekat ${theme.label}`}
      className="relative overflow-hidden rounded-2xl border border-white/15 p-4 sm:p-5 text-white shadow-md"
    >
      <PrayerSkyBackdrop theme={skyTheme ?? theme} variant="card" />

      {/* Konten Hero Card */}
      <div className="relative z-10 flex flex-col justify-between gap-4">
        {/* Baris Atas: Lokasi (Kiri) & Tanggal (Kanan) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-white/95 drop-shadow-xs">
          <Link
            to="/lokasi"
            className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 backdrop-blur-xs transition-colors hover:bg-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate max-w-[165px] sm:max-w-[240px]">
              {cityName}
            </span>
          </Link>

          <span className="text-right text-[11px] sm:text-xs text-white/95 drop-shadow-xs">
            {formattedDate}
          </span>
        </div>

        {/* Baris Tengah: Nama Sholat (Kiri) & Jam Besar (Kanan) */}
        <div className="flex items-end justify-between gap-3 pt-1">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-white/85 drop-shadow-xs">
              {isGracePeriod ? 'Waktu Sholat Sekarang' : 'Waktu Berikutnya'}
            </p>
            <h2 className="mt-0.5 text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-sm">
              {theme.label}
            </h2>
          </div>

          <div className="font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white drop-shadow-sm">
            {prayerTime}
          </div>
        </div>

        {/* Baris Bawah: Badge Hitung Mundur / Status Jeda 15 Menit */}
        <div className="pt-0.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-white backdrop-blur-md transition-colors duration-500 ${
              isGracePeriod
                ? 'border-emerald-300/45 bg-emerald-900/45'
                : 'border-white/25 bg-black/25'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-white/90" />
            {isGracePeriod && graceCountdown ? (
              <span>
                Jeda sholat ·{' '}
                <span className="font-mono font-semibold tabular-nums" data-testid="grace-countdown">
                  {graceCountdown}
                </span>
              </span>
            ) : (
              <span>{countdownText}</span>
            )}
          </span>
          {isGracePeriod && graceNextPrayerLabel && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/80 drop-shadow-xs">
              Waktu jeda 15 menit (adzan, iqomah &amp; sholat) sebelum hitung mundur {graceNextPrayerLabel}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
