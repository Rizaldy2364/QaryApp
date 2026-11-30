import { useState, useEffect, useRef, useCallback, useMemo, type ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  AlertTriangle,
  Bookmark,
  Camera,
  CheckCircle2,
  Cloud,
  CloudOff,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  Trash2,
  User,
} from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useAuth } from '../../features/auth/useAuth'
import {
  getAvatarInitials,
  getProfileAvatar,
  removeProfileAvatar,
  resizeAvatarImage,
  saveProfileAvatar,
} from '../../features/auth/avatar'
import { useSync } from '../../features/sync/useSync'
import { useSettings } from '../../features/settings/useSettings'
import { usePrayerTimes } from '../../features/prayer-times/usePrayerTimes'
import {
  FIVE_PRAYERS,
  parseTimeInZone,
} from '../../features/prayer-times/lib/prayer-calculations'
import { getDzikirList } from '../../features/dzikir/api'
import {
  getAyahBookmarks,
  getDoaFavorites,
  getDzikirProgress,
  getPrayerLogsByMonth,
  isRestrictedStorage,
  markPrayer,
  unmarkPrayer,
} from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import { PrayerHistoryCalendar } from './PrayerHistoryCalendar'
import type { PrayerName } from '../../types'

function getLocalTodayDateStr(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function ProfilePage() {
  usePageTitle('Profil')
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { status: syncStatus, syncNow } = useSync()
  const { settings } = useSettings()
  const { todayData, timezone } = usePrayerTimes(settings.location)

  const [currentTime, setCurrentTime] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    return () => window.clearInterval(timer)
  }, [])

  // Foto profil lokal + bottom sheet menu
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [avatarVersion, setAvatarVersion] = useState(0)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [isAvatarSheetOpen, setIsAvatarSheetOpen] = useState(false)
  const avatarUrl = user?.id && avatarVersion >= 0 ? getProfileAvatar(user.id) : null

  const todayDateStr = getLocalTodayDateStr()
  const [todayYear, todayMonth] = todayDateStr.split('-').map(Number)

  // State kalender riwayat sholat
  const [calendarYear, setCalendarYear] = useState(todayYear)
  const [calendarMonth, setCalendarMonth] = useState(todayMonth)
  const [selectedDate, setSelectedDate] = useState(todayDateStr)
  const [logsByDate, setLogsByDate] = useState<Record<string, PrayerName[]>>({})

  // Statistik mini ibadah
  const [savedCount, setSavedCount] = useState(0)
  const [dzikirMorningDone, setDzikirMorningDone] = useState(false)
  const [dzikirEveningDone, setDzikirEveningDone] = useState(false)

  const loadMonthLogs = useCallback(async (year: number, month: number) => {
    const grouped = await getPrayerLogsByMonth(year, month)
    setLogsByDate(grouped)
  }, [])

  useEffect(() => {
    let ignore = false
    getPrayerLogsByMonth(calendarYear, calendarMonth)
      .then((grouped) => {
        if (!ignore) {
          setLogsByDate(grouped)
        }
      })
      .catch(() => {
        // Abaikan galat baca penyimpanan lokal
      })

    const handleUpdated = () => {
      void loadMonthLogs(calendarYear, calendarMonth)
    }
    window.addEventListener('qaryapp:prayer-logs-updated', handleUpdated)
    return () => {
      ignore = true
      window.removeEventListener('qaryapp:prayer-logs-updated', handleUpdated)
    }
  }, [calendarYear, calendarMonth, loadMonthLogs])

  // Muat statistik tersimpan & dzikir harian
  useEffect(() => {
    let ignore = false

    async function loadStats() {
      try {
        const [ayahs, doas, morningList, eveningList] = await Promise.all([
          getAyahBookmarks(),
          getDoaFavorites(),
          getDzikirList('morning'),
          getDzikirList('evening'),
        ])
        if (ignore) return
        setSavedCount(ayahs.length + doas.length)

        const morningProg = getDzikirProgress(todayDateStr, 'morning')
        const eveningProg = getDzikirProgress(todayDateStr, 'evening')

        setDzikirMorningDone(
          Boolean(
            morningProg &&
              morningList.length > 0 &&
              (morningProg.completedIds.length >= morningList.length ||
                morningProg.currentIndex >= morningList.length),
          ),
        )
        setDzikirEveningDone(
          Boolean(
            eveningProg &&
              eveningList.length > 0 &&
              (eveningProg.completedIds.length >= eveningList.length ||
                eveningProg.currentIndex >= eveningList.length),
          ),
        )
      } catch {
        // Abaikan galat baca statistik
      }
    }

    void loadStats()
    return () => {
      ignore = true
    }
  }, [todayDateStr])

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !user?.id) return

    setAvatarError(null)
    try {
      const dataUrl = await resizeAvatarImage(file)
      const saved = saveProfileAvatar(user.id, dataUrl)
      if (!saved) {
        setAvatarError('Penyimpanan perangkat penuh atau dibatasi')
        return
      }
      setAvatarVersion((v) => v + 1)
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : 'Gagal mengganti foto profil',
      )
    }
  }

  const handleRemoveAvatar = () => {
    if (!user?.id) return
    removeProfileAvatar(user.id)
    setAvatarVersion((v) => v + 1)
    setAvatarError(null)
    setIsAvatarSheetOpen(false)
  }

  const disabledTodayPrayers = useMemo(() => {
    const disabled = new Set<PrayerName>()
    if (!todayData) return disabled

    const nowMs = currentTime.getTime()
    const g = todayData.date.gregorian
    const year = Number(g.year)
    const month = Number(g.month.number)
    const day = Number(g.day)

    for (const { key, name } of FIVE_PRAYERS) {
      const prayerDate = parseTimeInZone(
        year,
        month,
        day,
        todayData.timings[key],
        timezone,
      )
      if (nowMs < prayerDate.getTime()) {
        disabled.add(name)
      }
    }
    return disabled
  }, [todayData, timezone, currentTime])

  const handleTogglePrayer = async (dateStr: string, prayer: PrayerName) => {
    if (dateStr > todayDateStr) return
    if (dateStr === todayDateStr && disabledTodayPrayers.has(prayer)) return

    const current = logsByDate[dateStr] ?? []
    const isMarked = current.includes(prayer)
    const nextList = isMarked
      ? current.filter((p) => p !== prayer)
      : [...current, prayer]

    setLogsByDate((prev) => ({
      ...prev,
      [dateStr]: nextList,
    }))

    try {
      if (isMarked) {
        await unmarkPrayer(dateStr, prayer)
      } else {
        await markPrayer(dateStr, prayer)
      }
    } catch {
      // Rollback jika gagal
      setLogsByDate((prev) => ({
        ...prev,
        [dateStr]: current,
      }))
    }
  }

  const handleChangeMonth = (nextYear: number, nextMonth: number) => {
    setCalendarYear(nextYear)
    setCalendarMonth(nextMonth)
    if (nextYear === todayYear && nextMonth === todayMonth) {
      setSelectedDate(todayDateStr)
    } else {
      setSelectedDate(
        `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`,
      )
    }
  }

  const todayPrayerCount = (logsByDate[todayDateStr] ?? []).length
  const dzikirDoneCount =
    (dzikirMorningDone ? 1 : 0) + (dzikirEveningDone ? 1 : 0)

  const renderSyncStatus = () => {
    if (syncStatus === 'syncing') {
      return (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-primary-ink">
          <RefreshCw className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none shrink-0" />
          <span>Menyinkronkan…</span>
        </div>
      )
    }
    if (syncStatus === 'waiting') {
      return (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-text-muted">
          <CloudOff className="h-3.5 w-3.5 shrink-0" />
          <span>Menunggu koneksi</span>
        </div>
      )
    }
    if (syncStatus === 'error') {
      return (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Gagal menyinkronkan ·</span>
          <button
            type="button"
            onClick={() => void syncNow()}
            className="font-medium underline hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Coba lagi
          </button>
        </div>
      )
    }
    if (syncStatus === 'expired') {
      return (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>Sesi berakhir ·</span>
          <Link
            to="/masuk"
            className="font-medium underline hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            Masuk kembali
          </Link>
        </div>
      )
    }
    return (
      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-primary-ink">
        <Cloud className="h-3.5 w-3.5 shrink-0" />
        <span>Bookmark tersinkron</span>
      </div>
    )
  }

  return (
    <div className="pb-24 lg:pb-8">
      <Header
        title="Profil"
        rightAction={
          <Link
            to="/pengaturan"
            aria-label="Buka pengaturan"
            className="flex h-11 w-11 items-center justify-center rounded-[10px] text-text transition-all duration-150 hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Settings className="h-5 w-5" strokeWidth={1.75} />
          </Link>
        }
      />

      <div className="mx-auto max-w-[720px] px-4 pt-4 space-y-4">
        {/* KARTU IDENTITAS PROFIL */}
        {isAuthenticated && user ? (
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="sr-only"
                aria-label="Pilih foto profil"
              />
              <button
                type="button"
                onClick={() => setIsAvatarSheetOpen(true)}
                aria-label="Kelola foto profil"
                className="relative flex h-14 w-14 min-h-[56px] min-w-[56px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg text-lg font-semibold cursor-pointer hover:opacity-95 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Foto profil"
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span>{getAvatarInitials(user.displayName, user.email)}</span>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-text border border-border shadow-xs"
                >
                  <Camera className="h-3 w-3" />
                </span>
              </button>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-semibold text-text truncate">
                  {user.displayName?.trim() || user.email.split('@')[0]}
                </h2>
                <p className="text-xs text-text-muted truncate">{user.email}</p>
                {renderSyncStatus()}
              </div>
            </div>
            {avatarError && (
              <p role="alert" className="mt-3 text-xs text-danger">
                {avatarError}
              </p>
            )}
          </Card>
        ) : (
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-primary-soft text-primary">
                <User className="h-7 w-7" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-text">Belum masuk</h2>
                  {isRestrictedStorage() && (
                    <Badge variant="saved">Penyimpanan terbatas</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-muted leading-relaxed">
                  Masuk untuk mengamankan bookmark dan menyinkronkannya antar perangkat.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 border-t border-border/60">
              <Button
                variant="primary"
                onClick={() => navigate('/masuk')}
                className="flex-1"
              >
                Masuk
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/daftar')}
                className="flex-1"
              >
                Daftar
              </Button>
            </div>

            <p className="text-[11px] text-center text-text-muted">
              Anda dapat memakai semua fitur sebagai tamu.
            </p>
          </Card>
        )}

        {/* BARIS 3 STATISTIK IBADAH MINI */}
        <section aria-label="Statistik Ibadah Hari Ini">
          <div className="grid grid-cols-3 gap-2.5">
            {/* 1. Sholat */}
            <Link
              to="/jadwal-sholat"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
            >
              <Card
                interactive
                className="flex h-full flex-col items-center justify-center p-3 text-center rounded-2xl border-border/80 bg-surface shadow-2xs"
              >
                <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="font-mono text-base font-bold text-text tabular-nums">
                  {todayPrayerCount}/5
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-text-muted">
                  Sholat
                </span>
              </Card>
            </Link>

            {/* 2. Tersimpan */}
            <Link
              to="/tersimpan"
              className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
            >
              <Card
                interactive
                className="flex h-full flex-col items-center justify-center p-3 text-center rounded-2xl border-border/80 bg-surface shadow-2xs"
              >
                <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/12 text-amber-600 dark:text-amber-400">
                  <Bookmark className="h-4 w-4" />
                </div>
                <span className="font-mono text-base font-bold text-text tabular-nums">
                  {savedCount}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-text-muted">
                  Tersimpan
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
                className="flex h-full flex-col items-center justify-center p-3 text-center rounded-2xl border-border/80 bg-surface shadow-2xs"
              >
                <div className="mb-1 flex items-center justify-center gap-1.5 h-7">
                  <span
                    title="Dzikir Pagi"
                    className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                      dzikirMorningDone
                        ? 'bg-amber-500/20 text-amber-500'
                        : 'bg-surface-elevated text-text-muted/40'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </span>
                  <span
                    title="Dzikir Petang"
                    className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                      dzikirEveningDone
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : 'bg-surface-elevated text-text-muted/40'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <span className="font-mono text-base font-bold text-text tabular-nums">
                  {dzikirDoneCount}/2
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-text-muted">
                  Dzikir
                </span>
              </Card>
            </Link>
          </div>
        </section>

        {/* KALENDER RIWAYAT SHOLAT */}
        <section aria-label="Kalender Riwayat Sholat">
          <PrayerHistoryCalendar
            year={calendarYear}
            month={calendarMonth}
            todayDateStr={todayDateStr}
            selectedDate={selectedDate}
            logsByDate={logsByDate}
            disabledPrayers={
              selectedDate === todayDateStr ? disabledTodayPrayers : undefined
            }
            onSelectDate={setSelectedDate}
            onChangeMonth={handleChangeMonth}
            onTogglePrayer={(dateStr, prayer) => void handleTogglePrayer(dateStr, prayer)}
          />
        </section>
      </div>

      {/* BOTTOM SHEET KELOLA FOTO PROFIL */}
      {isAvatarSheetOpen && isAuthenticated && user && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kelola foto profil"
          onClick={() => setIsAvatarSheetOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
        >
          <Card
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl p-4 shadow-xl space-y-2"
          >
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Foto Profil
            </p>
            <button
              type="button"
              onClick={() => {
                setIsAvatarSheetOpen(false)
                avatarInputRef.current?.click()
              }}
              className="flex w-full min-h-[44px] items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-text hover:bg-surface-elevated transition-colors cursor-pointer"
            >
              <Camera className="h-4 w-4 text-primary" />
              <span>Ganti foto</span>
            </button>
            {avatarUrl && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="flex w-full min-h-[44px] items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-danger hover:bg-danger/10 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Hapus foto</span>
              </button>
            )}
            <Button
              variant="outline"
              fullWidth
              onClick={() => setIsAvatarSheetOpen(false)}
              className="mt-1 rounded-2xl"
            >
              Batal
            </Button>
          </Card>
        </div>
      )}
    </div>
  )
}

export default ProfilePage
