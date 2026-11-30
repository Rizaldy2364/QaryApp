import { useState, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router'
import {
  Check,
  Volume2,
  VolumeX,
  Sunrise,
  Sun,
  SunMedium,
  Sunset,
  Moon,
} from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import { useSettings } from '../../features/settings/useSettings'
import { usePrayerTimes } from '../../features/prayer-times/usePrayerTimes'
import { PrayerHeroCard } from '../../features/prayer-times/components/PrayerHeroCard'
import { PrayerReminderSection } from '../../features/notifications/PrayerReminderSection'
import { getPrayerTheme } from '../../features/prayer-times/lib/prayer-theme'
import {
  FIVE_PRAYERS,
  cleanPrayerTime,
  parseTimeInZone,
  resolveActivePrayerDisplay,
  resolveCurrentSkyPrayer,
} from '../../features/prayer-times/lib/prayer-calculations'
import {
  getPrayerLogs,
  markPrayer,
  unmarkPrayer,
} from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import type { PrayerName } from '../../types'

export function PrayerTimesPage() {
  usePageTitle('Jadwal Sholat')
  const { hash } = useLocation()
  const { settings, updateSettings } = useSettings()
  const prayerTimesResult = usePrayerTimes(settings.location)
  const { todayData, nextPrayer, status, timezone, refetch } = prayerTimesResult

  const [previewPrayer, setPreviewPrayer] = useState<PrayerName | null>(null)

  useEffect(() => {
    if (hash === '#pengingat') {
      const el = document.getElementById('pengingat')
      el?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash])

  const handleTogglePrayerAdzan = (prayer: PrayerName) => {
    const currentMap = settings.reminders.adzanPrayers
    const nextVal = !(currentMap?.[prayer] ?? true)
    updateSettings({
      reminders: {
        ...settings.reminders,
        mode: nextVal ? 'notification-adzan' : settings.reminders.mode,
        adzanPrayers: {
          ...currentMap,
          [prayer]: nextVal,
        },
      },
    })
  }

  // Hari dan tanggal sekarang (diperbarui tiap 30 detik agar jeda 15 menit akurat)
  const [currentDate, setCurrentDate] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentDate(new Date())
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])
  const todayDateStr = useMemo(() => {
    if (todayData?.date.gregorian.date) {
      return todayData.date.gregorian.date.split('-').reverse().join('-')
    }
    return `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`
  }, [todayData, currentDate])

  // Format tanggal bahasa Indonesia untuk subjudul (cth: "Senin, 24 November 2026")
  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: timezone || 'Asia/Jakarta',
    }).format(currentDate)
  }, [currentDate, timezone])

  const [markedPrayers, setMarkedPrayers] = useState<Set<PrayerName>>(() => new Set())
  const [loadingLogs, setLoadingLogs] = useState(true)

  // Muat status catatan sholat untuk hari ini
  useEffect(() => {
    let ignore = false
    getPrayerLogs(todayDateStr)
      .then((logs) => {
        if (!ignore) {
          setMarkedPrayers(new Set(logs.map((l) => l.prayer)))
          setLoadingLogs(false)
        }
      })
      .catch(() => {
        if (!ignore) setLoadingLogs(false)
      })
    return () => {
      ignore = true
    }
  }, [todayDateStr])

  // Toggle checklist sholat
  const handleTogglePrayer = async (prayer: PrayerName, isPassed: boolean) => {
    if (!isPassed) return

    const isMarked = markedPrayers.has(prayer)
    // Optimistic update
    setMarkedPrayers((prev) => {
      const next = new Set(prev)
      if (isMarked) next.delete(prayer)
      else next.add(prayer)
      return next
    })

    try {
      if (isMarked) {
        await unmarkPrayer(todayDateStr, prayer)
      } else {
        await markPrayer(todayDateStr, prayer)
      }
    } catch {
      // Rollback jika gagal
      setMarkedPrayers((prev) => {
        const next = new Set(prev)
        if (isMarked) next.add(prayer)
        else next.delete(prayer)
        return next
      })
    }
  }

  const activeDisplay = useMemo(
    () => resolveActivePrayerDisplay(nextPrayer, currentDate),
    [nextPrayer, currentDate],
  )
  const activePrayerName: PrayerName =
    previewPrayer ?? activeDisplay.prayerName
  const isGracePeriod = !previewPrayer && activeDisplay.isGracePeriod
  const graceEndsAt = activeDisplay.graceEndsAt
  const graceNextPrayerLabel = isGracePeriod ? nextPrayer?.label : undefined

  const activeTheme = useMemo(
    () => getPrayerTheme(activePrayerName),
    [activePrayerName],
  )
  const skyTheme = useMemo(
    () =>
      previewPrayer
        ? activeTheme
        : getPrayerTheme(resolveCurrentSkyPrayer(nextPrayer)),
    [previewPrayer, activeTheme, nextPrayer],
  )

  // Hitung apakah masing-masing waktu sholat sudah tiba
  const prayerRows = useMemo(() => {
    if (!todayData) return []

    const g = todayData.date.gregorian
    const year = Number(g.year)
    const month = Number(g.month.number)
    const day = Number(g.day)

    return FIVE_PRAYERS.map(({ key, name, label }) => {
      const rawTime = todayData.timings[key]
      const cleanTime = cleanPrayerTime(rawTime)
      const prayerDate = parseTimeInZone(year, month, day, rawTime, timezone)
      const isPassed = currentDate.getTime() >= prayerDate.getTime()
      const isNext = activePrayerName === name
      const isMarked = markedPrayers.has(name)

      return {
        key,
        name,
        label,
        cleanTime,
        isPassed,
        isNext,
        isMarked,
      }
    })
  }, [todayData, timezone, currentDate, activePrayerName, markedPrayers])

  const cityName = settings.location?.city || 'Jakarta'
  const heroPrayerTime =
    (previewPrayer || isGracePeriod
      ? prayerRows.find((r) => r.name === activePrayerName)?.cleanTime
      : nextPrayer?.timeStr) ??
    prayerRows[0]?.cleanTime ??
    '--:--'
  const heroCountdownText = isGracePeriod
    ? 'Sedang berlangsung · Adzan, Iqomah & Sholat'
    : previewPrayer && previewPrayer !== nextPrayer?.name
      ? `Pratinjau tema ${activeTheme.label}`
      : nextPrayer
        ? `Menuju ${activeTheme.label} · ${nextPrayer.countdownText}`
        : `Menuju ${activeTheme.label}`

  const renderPrayerIcon = (name: PrayerName, accentClass: string) => {
    switch (name) {
      case 'subuh':
        return <Sunrise className={`h-4 w-4 shrink-0 ${accentClass}`} />
      case 'dzuhur':
        return <Sun className={`h-4 w-4 shrink-0 ${accentClass}`} />
      case 'ashar':
        return <SunMedium className={`h-4 w-4 shrink-0 ${accentClass}`} />
      case 'maghrib':
        return <Sunset className={`h-4 w-4 shrink-0 ${accentClass}`} />
      case 'isya':
        return <Moon className={`h-4 w-4 shrink-0 ${accentClass}`} />
    }
  }

  return (
    <div className="pb-16">
      <Header
        title="Jadwal Sholat"
        showBack={true}
      />

      <div className="mx-auto max-w-[720px] px-4 pt-3">
        {/* Hero Card Dinamis 5 Waktu Sholat */}
        <div className="mb-4 space-y-2.5">
          {status === 'loading' && !todayData ? (
            <Skeleton className="h-44 w-full rounded-2xl" />
          ) : (
            <PrayerHeroCard
              theme={activeTheme}
              skyTheme={skyTheme}
              cityName={cityName}
              formattedDate={formattedDate}
              prayerTime={heroPrayerTime}
              countdownText={heroCountdownText}
              isGracePeriod={isGracePeriod}
              graceEndsAt={graceEndsAt}
              graceNextPrayerLabel={graceNextPrayerLabel}
            />
          )}

          {/* Bar Switcher Pratinjau Tema Waktu Sholat (1 Baris Rata) */}
          <div
            aria-label="Pratinjau tema waktu sholat"
            className="grid grid-cols-6 gap-1 rounded-xl border border-border/80 bg-surface p-1"
          >
            <button
              type="button"
              onClick={() => setPreviewPrayer(null)}
              className={`rounded-lg px-1 py-1.5 text-center text-[11px] sm:text-xs font-semibold truncate transition-colors cursor-pointer ${
                previewPrayer === null
                  ? 'bg-primary text-primary-fg'
                  : 'text-text-muted hover:bg-surface-elevated hover:text-text'
              }`}
            >
              Auto
            </button>
            {FIVE_PRAYERS.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setPreviewPrayer(item.name)}
                className={`rounded-lg px-1 py-1.5 text-center text-[11px] sm:text-xs font-semibold truncate transition-colors cursor-pointer ${
                  previewPrayer === item.name
                    ? 'bg-primary text-primary-fg'
                    : 'text-text-muted hover:bg-surface-elevated hover:text-text'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Konten Jadwal */}
        {status === 'loading' || loadingLogs ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : status === 'error' && !todayData ? (
          <ErrorState
            title="Gagal Memuat jadwal sholat"
            description="Terjadi gangguan saat mengambil data jadwal dari server. Silakan coba lagi."
            onRetry={refetch}
          />
        ) : (
          <div className="space-y-3">
            {prayerRows.map((p) => {
              const rowTheme = getPrayerTheme(p.name)
              const rowBg = p.isNext
                ? activeTheme.nextRowClass
                : 'bg-surface border-border'

              return (
                <Card
                  key={p.name}
                  className={`flex items-center justify-between p-4 transition-colors duration-500 ${rowBg}`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={
                        p.isMarked
                          ? `Batalkan tanda sholat ${p.label}`
                          : p.isPassed
                            ? `Tandai sudah sholat ${p.label}`
                            : `Belum masuk waktu sholat ${p.label}`
                      }
                      aria-disabled={!p.isPassed}
                      disabled={!p.isPassed}
                      onClick={() => handleTogglePrayer(p.name, p.isPassed)}
                      className={`flex h-7 w-7 min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        p.isMarked
                          ? 'text-primary'
                          : p.isPassed
                            ? 'text-text-muted hover:text-primary cursor-pointer'
                            : 'text-border opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all ${
                          p.isMarked
                            ? 'border-primary bg-primary text-primary-fg'
                            : p.isPassed
                              ? 'border-text-muted/60 bg-transparent hover:border-primary'
                              : 'border-border bg-border/20'
                        }`}
                      >
                        {p.isMarked && <Check className="h-4 w-4 stroke-[3]" />}
                      </div>
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        {renderPrayerIcon(p.name, rowTheme.iconAccentClass)}
                        <span className="text-base font-semibold text-text">
                          {p.label}
                        </span>
                        {p.isNext && (
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors duration-500 ${activeTheme.nextBadgeClass}`}
                          >
                            {isGracePeriod ? 'Sekarang' : 'Berikutnya'}
                          </span>
                        )}
                      </div>
                      {!p.isPassed && (
                        <p className="text-[11px] text-text-muted">
                          Belum masuk waktu
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePrayerAdzan(p.name)}
                      aria-pressed={
                        settings.reminders.mode === 'notification-adzan' &&
                        (settings.reminders.adzanPrayers?.[p.name] ?? true)
                      }
                      aria-label={
                        settings.reminders.mode === 'notification-adzan' &&
                        (settings.reminders.adzanPrayers?.[p.name] ?? true)
                          ? `Nonaktifkan suara adzan ${p.label}`
                          : `Aktifkan suara adzan ${p.label}`
                      }
                      title={
                        settings.reminders.mode === 'notification-adzan' &&
                        (settings.reminders.adzanPrayers?.[p.name] ?? true)
                          ? `Suara adzan ${p.label} aktif`
                          : `Suara adzan ${p.label} nonaktif`
                      }
                      className={`flex h-9 w-9 min-h-[40px] min-w-[40px] items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        settings.reminders.mode === 'notification-adzan' &&
                        (settings.reminders.adzanPrayers?.[p.name] ?? true)
                          ? 'bg-primary-soft text-primary-ink'
                          : 'text-text-muted/60 hover:bg-surface-elevated hover:text-text'
                      }`}
                    >
                      {settings.reminders.mode === 'notification-adzan' &&
                      (settings.reminders.adzanPrayers?.[p.name] ?? true) ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                    </button>
                    <span className="font-mono text-xl font-bold tracking-tight text-text">
                      {p.cleanTime}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {/* Seksi Pengingat Sholat */}
        <PrayerReminderSection
          id="pengingat"
          className="mt-8 scroll-mt-6 space-y-3"
          headingClassName="text-sm font-semibold text-text uppercase tracking-wider"
        />
      </div>
    </div>
  )
}
export default PrayerTimesPage
