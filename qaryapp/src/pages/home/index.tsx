import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  MapPin,
  Check,
  BookOpen,
  Heart,
  CircleDot,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  ChevronRight,
  Bell,
  Calendar,
} from 'lucide-react'
import { useSettings } from '../../features/settings/useSettings'
import { useNotifications } from '../../features/notifications/useNotifications'
import { usePrayerTimes } from '../../features/prayer-times/usePrayerTimes'
import { useGeolocation } from '../../features/location/useGeolocation'
import {
  getLastRead,
  getPrayerLogs,
  markPrayer,
  unmarkPrayer,
} from '../../lib/storage'
import { getSurahList } from '../../features/quran/api'
import { scheduleQuranIdlePrefetch } from '../../features/quran/prefetch'
import {
  FIVE_PRAYERS,
  cleanPrayerTime,
  parseTimeInZone,
  resolveActivePrayerDisplay,
} from '../../features/prayer-times/lib/prayer-calculations'
import { getPrayerTheme } from '../../features/prayer-times/lib/prayer-theme'
import { PrayerSkyBackdrop } from '../../features/prayer-times/components/PrayerSkyBackdrop'
import { PrayerCountdown } from './PrayerCountdown'
import { usePageTitle } from '../../lib/usePageTitle'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/feedback/Skeleton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { OfflineBanner } from '../../components/feedback/OfflineBanner'
import type { PrayerName } from '../../types'

export default function HomePage() {
  usePageTitle('Beranda')
  const navigate = useNavigate()
  const { settings, setLocation } = useSettings()
  const location = settings.location
  const { unreadCount } = useNotifications()
  const lastRead = getLastRead()
  const [lastReadSurahName, setLastReadSurahName] = useState<string | null>(null)

  // Muat nama surah terakhir dibaca dan jadwalkan prefetch idle
  useEffect(() => {
    scheduleQuranIdlePrefetch()
    if (!lastRead) return
    let isMounted = true
    getSurahList()
      .then(({ surahs }) => {
        if (!isMounted) return
        const found = surahs.find((s) => s.number === lastRead.surahNumber)
        if (found) {
          setLastReadSurahName(found.nameLatin)
        }
      })
      .catch(() => {
        // Abaikan galat luring
      })
    return () => {
      isMounted = false
    }
  }, [lastRead])

  const {
    todayData,
    nextPrayer,
    status,
    isStale,
    savedAt,
    timezone,
    refetch,
  } = usePrayerTimes(location)

  // Perbarui waktu setiap 30 detik agar jeda 15 menit & tema langit selalu sinkron otomatis
  const [currentTime, setCurrentTime] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date())
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])

  const activeDisplay = useMemo(
    () => resolveActivePrayerDisplay(nextPrayer, currentTime),
    [nextPrayer, currentTime],
  )
  const activeTheme = useMemo(
    () => getPrayerTheme(activeDisplay.prayerName),
    [activeDisplay.prayerName],
  )

  const { requestLocation, status: geoStatus } = useGeolocation()

  const handleUseLocation = async () => {
    try {
      const loc = await requestLocation()
      setLocation(loc)
    } catch {
      navigate('/lokasi?geo=denied')
    }
  }

  // Tanggal hari ini
  const todayDateStr = useMemo(() => {
    if (todayData?.date.gregorian.date) {
      return todayData.date.gregorian.date.split('-').reverse().join('-')
    }
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  }, [todayData])

  // Tanggal Masehi
  const gregorianStr = useMemo(() => {
    const dateObj = todayDateStr ? new Date(`${todayDateStr}T12:00:00`) : new Date()
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dateObj)
  }, [todayDateStr])

  // Status sholat yang telah dicatat hari ini
  const [markedPrayers, setMarkedPrayers] = useState<Set<PrayerName>>(() => new Set())

  useEffect(() => {
    let ignore = false
    getPrayerLogs(todayDateStr)
      .then((logs) => {
        if (!ignore) {
          setMarkedPrayers(new Set(logs.map((l) => l.prayer)))
        }
      })
      .catch(() => {
        // Abaikan galat baca
      })
    return () => {
      ignore = true
    }
  }, [todayDateStr])

  // Sholat yang sedang berlangsung atau paling relevan untuk ditandai:
  const targetPrayerName: PrayerName = useMemo(() => {
    if (nextPrayer?.previousPrayerName) {
      return nextPrayer.previousPrayerName
    }
    return nextPrayer?.name || 'dzuhur'
  }, [nextPrayer])

  const targetPrayerLabel = useMemo(() => {
    const map: Record<PrayerName, string> = {
      subuh: 'Subuh',
      dzuhur: 'Dzuhur',
      ashar: 'Ashar',
      maghrib: 'Maghrib',
      isya: 'Isya',
    }
    return map[targetPrayerName] || 'Dzuhur'
  }, [targetPrayerName])

  const isTargetPrayerMarked = markedPrayers.has(targetPrayerName)

  // Toggle tandai sholat target
  const handleToggleTargetPrayer = async () => {
    const isMarked = markedPrayers.has(targetPrayerName)
    setMarkedPrayers((prev) => {
      const next = new Set(prev)
      if (isMarked) next.delete(targetPrayerName)
      else next.add(targetPrayerName)
      return next
    })

    try {
      if (isMarked) {
        await unmarkPrayer(todayDateStr, targetPrayerName)
      } else {
        await markPrayer(todayDateStr, targetPrayerName)
      }
    } catch {
      // Rollback jika gagal
      setMarkedPrayers((prev) => {
        const next = new Set(prev)
        if (isMarked) next.add(targetPrayerName)
        else next.delete(targetPrayerName)
        return next
      })
    }
  }

  // Data 5 waktu sholat dengan ikon
  const prayerTimeline = useMemo(() => {
    if (!todayData) return []
    const g = todayData.date.gregorian
    const year = Number(g.year)
    const month = Number(g.month.number)
    const day = Number(g.day)

    return FIVE_PRAYERS.map(({ key, name, label }) => {
      const rawTime = todayData.timings[key]
      const cleanTime = cleanPrayerTime(rawTime)
      const prayerDate = parseTimeInZone(year, month, day, rawTime, timezone)
      const isNext = activeDisplay.prayerName === name

      let Icon = Sun
      if (name === 'subuh') Icon = Sunrise
      else if (name === 'ashar') Icon = Sun
      else if (name === 'maghrib') Icon = Sunset
      else if (name === 'isya') Icon = Moon

      return {
        key,
        name,
        label,
        cleanTime,
        isNext,
        prayerDate,
        Icon,
      }
    })
  }, [todayData, timezone, activeDisplay.prayerName])

  const activeClockTime =
    (activeDisplay.isGracePeriod
      ? prayerTimeline.find((item) => item.name === activeDisplay.prayerName)
          ?.cleanTime
      : nextPrayer?.timeStr) || '--:--'

  // Persentase khatam Quran (berdasarkan nomor surah atau perkiraan 114 surah)
  const quranCompletionPercent = useMemo(() => {
    if (!lastRead) return 0
    return Math.min(100, Math.max(1, Math.round((lastRead.surahNumber / 114) * 100)))
  }, [lastRead])

  // ==========================================
  // JIKA LOKASI BELUM ADA
  // ==========================================
  if (!location) {
    return (
      <div className="space-y-6 pt-6 px-4">
        <header className="flex items-center justify-between">
          <div className="h-11 w-11" />
          <h1 className="text-[22px] leading-[30px] font-semibold text-text">
            Assalamu'alaikum
          </h1>
          <div className="h-11 w-11" />
        </header>

        <Card className="text-center py-8">
          <EmptyState
            icon={<MapPin size={32} />}
            title="Belum Ada Lokasi Terpilih"
            description="Aktifkan lokasi atau pilih kota manual untuk melihat jadwal sholat akurat sesuai wilayah Anda."
            action={
              <div className="flex flex-col items-center gap-3 w-full max-w-[280px]">
                <Button
                  variant="primary"
                  fullWidth
                  loading={geoStatus === 'requesting'}
                  onClick={handleUseLocation}
                >
                  Gunakan lokasi saya
                </Button>
                <Link
                  to="/lokasi"
                  className="text-sm font-medium text-primary-ink hover:underline"
                >
                  Pilih kota manual
                </Link>
              </div>
            }
          />
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full overflow-x-hidden pb-24 lg:pb-8">
      <h1 className="sr-only">Beranda QaryApp</h1>
      {/* Banner offline */}
      {(status === 'offline' || isStale) && (
        <div className="px-5 pt-4">
          <OfflineBanner
            lastUpdated={
              savedAt
                ? new Date(savedAt).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined
            }
          />
        </div>
      )}

      {/* ========================================================
          BAGIAN ATAS: HEADER DINAMIS JADWAL SHOLAT (MODE AUTO)
          ======================================================== */}
      <section className="relative overflow-hidden text-white pt-6 pb-16 shadow-none">
        {/* Layer Langit Dinamis & Benda Langit (Sinkron dengan Jadwal Sholat) */}
        <PrayerSkyBackdrop theme={activeTheme} variant="home" />

        {/* Baris Atas: Tanggal Masehi dan Lonceng Notifikasi */}
        <div className="relative z-10 flex items-center justify-between text-xs px-5">
          <div className="inline-flex items-center gap-1.5 font-medium text-[#F7F5EC] py-1 min-w-0">
            <Calendar className="h-3.5 w-3.5 text-[#E0B863] shrink-0" />
            <span className="truncate">{gregorianStr}</span>
          </div>
          <Link
            to="/notifikasi"
            aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
            className="relative flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 h-2 w-2 rounded-full bg-danger ring-[1.5px] ring-white"
              />
            )}
          </Link>
        </div>

        {/* Busur Lingkaran & Waktu Sholat Berikutnya (Tautan ke /jadwal-sholat) */}
        <Link
          to="/jadwal-sholat"
          aria-label={`Buka jadwal sholat lengkap. ${
            activeDisplay.isGracePeriod
              ? `Sedang berlangsung: ${activeTheme.label}`
              : `Sholat berikutnya: ${nextPrayer?.label || ''}`
          } pukul ${activeClockTime}`}
          className="relative z-10 mt-6 flex flex-col items-center justify-center text-center px-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl cursor-pointer"
        >
          {/* Badge Sholat Berikutnya / Sedang Berlangsung */}
          <div className="mb-2">
            <span
              className={`inline-block rounded-full backdrop-blur-md px-3.5 py-1 text-xs font-medium text-white shadow-xs transition-colors duration-500 ${
                activeDisplay.isGracePeriod
                  ? 'bg-emerald-900/50 border border-emerald-300/45'
                  : 'bg-black/25 border border-white/20 group-hover:bg-black/35'
              }`}
            >
              {activeDisplay.isGracePeriod
                ? `Sedang berlangsung: ${activeTheme.label}`
                : `Mendatang: ${nextPrayer?.label || activeTheme.label}`}
            </span>
          </div>

          {/* Busur Lingkaran SVG */}
          <div className="relative flex items-center justify-center w-64 h-36">
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 200 110"
              fill="none"
              aria-hidden="true"
            >
              {/* Busur latar belakang redup */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Busur kemajuan aksen warna emas/hijau */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                stroke="#E0B863"
                strokeWidth="8"
                strokeDasharray="251.2"
                strokeDashoffset={
                  activeDisplay.isGracePeriod
                    ? 0
                    : 251.2 - (251.2 * (nextPrayer?.progress || 0)) / 100
                }
                strokeLinecap="round"
                className="transition-all duration-500 ease-out"
              />
            </svg>

            {/* Jam Waktu Sholat Besar */}
            <div className="flex flex-col items-center justify-center pt-7">
              <span className="font-mono text-5xl font-extrabold tracking-tight text-white drop-shadow-sm group-hover:scale-105 transition-transform">
                {activeClockTime}
              </span>
            </div>
          </div>

          {/* Teks Hitung Mundur / Status Jeda 15 Menit */}
          {activeDisplay.isGracePeriod ? (
            <p className="-mt-5 text-xs text-[#F7F5EC]/95 font-medium drop-shadow-xs">
              Adzan, Iqomah &amp; Sholat
            </p>
          ) : (
            <PrayerCountdown
              targetDate={nextPrayer?.timeObj}
              className="-mt-5 text-xs text-[#F7F5EC]/90 font-medium drop-shadow-xs"
            />
          )}
        </Link>

        {/* Timeline 5 Waktu Sholat Horisontal (Dapat diklik ke /jadwal-sholat) */}
        <Link
          to="/jadwal-sholat"
          aria-label="Lihat detail jadwal 5 waktu sholat"
          className="relative z-10 mt-6 block px-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-2xl cursor-pointer"
        >
          <div className="grid grid-cols-5 gap-1 pt-4 border-t border-white/15 text-center">
            {prayerTimeline.map((item) => {
              const isHighlight = item.isNext
              const IconComp = item.Icon

              return (
                <div
                  key={item.name}
                  className={`flex flex-col items-center py-1 rounded-xl transition-all ${
                    isHighlight ? 'bg-white/15 font-semibold' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <span className="text-[11px] mb-1">{item.label}</span>
                  <IconComp className={`h-4 w-4 mb-1 ${isHighlight ? 'text-[#E0B863]' : 'text-white/70'}`} />
                  <span className="font-mono text-xs">{item.cleanTime}</span>
                </div>
              )
            })}
          </div>
        </Link>
      </section>

      {/* ========================================================
          BAGIAN BAWAH: MENYATU DENGAN HEADER + SUDUT ATAS MELENGKUNG (rounded-t-[32px])
          CARD "SUDAH SHOLAT" MENEMPEL SEPERTI LAKBAN DENGAN CELAH NYAMAN DARI JADWAL SHOLAT
          ======================================================== */}
      <div className="relative -mt-6 rounded-t-[32px] bg-bg px-4 pt-14 space-y-5 transition-colors shadow-none">
        {/* CARD LAKBAN: "Sudah sholat {targetPrayerLabel}?" */}
        <div className="absolute -top-7 left-4 right-4 z-20">
          <div
            onClick={handleToggleTargetPrayer}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleToggleTargetPrayer()
              }
            }}
            className="flex items-center justify-between rounded-4xl bg-[#0B2E20]/80 backdrop-blur-md p-4 border border-white/25 shadow-lg transition-all hover:bg-[#0B2E20]/90 active:scale-[0.99] cursor-pointer select-none text-white"
          >
            <div>
              <h2 className="text-sm font-semibold text-white">
                Sudah sholat {targetPrayerLabel}?
              </h2>
              <p className="text-xs text-[#F7F5EC]/85 mt-0.5">
                {markedPrayers.size}/5 sholat telah tercatat hari ini
              </p>
            </div>

            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                isTargetPrayerMarked
                  ? 'border-[#E0B863] bg-[#E0B863] text-[#0B2E20]'
                  : 'border-white/60 bg-transparent text-transparent hover:border-white'
              }`}
            >
              <Check className="h-4 w-4 stroke-[3]" />
            </div>
          </div>
        </div>

        {/* KEADAAN ERROR ATAU SKELETON BILA BELUM READY */}
        {status === 'loading' && !todayData && (
          <div className="space-y-4 pt-2">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        )}

        {status === 'error' && !todayData && (
          <Card className="pt-2">
            <ErrorState
              title="Jadwal Sholat Gagal Dimuat"
              description="Tidak dapat terhubung ke server Aladhan. Silakan periksa koneksi internet Anda dan coba kembali."
              onRetry={refetch}
            />
          </Card>
        )}

        {/* 3 Kotak Pintasan Utama Bersebelahan: Al-Qur'an, Doa, dan Dzikir */}
        <section aria-label="Menu Pintasan Utama" className="pt-1">
          <div className="grid grid-cols-3 gap-3">
            {/* 1. Al-Qur'an */}
            <Link
              to="/quran"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
            >
              <Card
                interactive
                className="flex flex-col items-center justify-center p-4 text-center rounded-2xl border-border bg-surface shadow-xs transition-transform group-hover:scale-[1.02]"
              >
                <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <BookOpen className="h-6 w-6 stroke-[2]" />
                </div>
                <span className="text-xs font-semibold text-text">
                  Al-Qur'an
                </span>
              </Card>
            </Link>

            {/* 2. Doa Harian */}
            <Link
              to="/doa"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
            >
              <Card
                interactive
                className="flex flex-col items-center justify-center p-4 text-center rounded-2xl border-border bg-surface shadow-xs transition-transform group-hover:scale-[1.02]"
              >
                <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <Heart className="h-6 w-6 stroke-[2]" />
                </div>
                <span className="text-xs font-semibold text-text">
                  Doa
                </span>
              </Card>
            </Link>

            {/* 3. Dzikir */}
            <Link
              to="/dzikir"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
            >
              <Card
                interactive
                className="flex flex-col items-center justify-center p-4 text-center rounded-2xl border-border bg-surface shadow-xs transition-transform group-hover:scale-[1.02]"
              >
                <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <CircleDot className="h-6 w-6 stroke-[2]" />
                </div>
                <span className="text-xs font-semibold text-text">
                  Dzikir
                </span>
              </Card>
            </Link>
          </div>
        </section>

        {/* Card: Quran Completion (Khatam Al-Qur'an / Terakhir Dibaca) */}
        <section aria-label="Kemajuan Baca Al-Qur'an">
          <Link
            to={
              lastRead
                ? `/quran/${lastRead.surahNumber}?ayat=${lastRead.ayahNumber}`
                : '/quran'
            }
            className="block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
          >
            <Card
              interactive
              className="relative flex items-center justify-between p-5 rounded-2xl border-border bg-surface shadow-xs group-hover:border-primary/40 transition-all"
            >
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-text">
                    Kemajuan Al-Qur'an
                  </h2>
                  <ChevronRight className="h-4 w-4 text-text-muted group-hover:text-primary transition-colors" />
                </div>

                <p className="mt-1 text-xs text-text-muted truncate">
                  {lastRead
                    ? `Terakhir dibaca: ${lastReadSurahName || `Surah ${lastRead.surahNumber}`} ayat ${lastRead.ayahNumber}`
                    : 'Mulai membaca Al-Qur\'an untuk memantau kemajuan'}
                </p>

                {/* Progress bar kemajuan baca */}
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${quranCompletionPercent}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-text">
                    {quranCompletionPercent}%
                  </span>
                </div>
              </div>

              {/* Ilustrasi Al-Qur'an Terbuka (SVG Aksara / Buku) */}
              <div className="shrink-0 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft/40 text-primary">
                <BookOpen className="h-8 w-8 text-primary" strokeWidth={1.5} />
              </div>
            </Card>
          </Link>
        </section>
      </div>
    </div>
  )
}
