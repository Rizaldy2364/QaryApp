import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import {
  BellRing,
  ChevronRight,
  FileText,
  HelpCircle,
  LogOut,
  MapPin,
  Share2,
} from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { Switch } from '../../components/ui/Switch'
import { TextField } from '../../components/ui/TextField'
import { TajwidLegendModal } from '../../features/quran/TajwidLegendModal'
import { PrayerReminderSection } from '../../features/notifications/PrayerReminderSection'
import { useSettings } from '../../features/settings/useSettings'
import { useTheme } from '../../app/theme-context'
import { getSurahDetail } from '../../features/quran/api'
import { useAuth } from '../../features/auth/useAuth'
import { ApiError } from '../../lib/api-client'
import { formatHeaderDate } from '../../lib/calendar-format'
import {
  clearLocalBookmarksAndFavorites,
  clearSyncState,
} from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import type { ArabSize, CalendarSystem, ThemeMode } from '../../types'

const themeOptions = [
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
  { value: 'system', label: 'Ikut sistem' },
]

const calendarOptions = [
  { value: 'gregorian', label: 'Masehi' },
  { value: 'hijri', label: 'Hijriah' },
  { value: 'chinese', label: 'Cina' },
]

const arabSizeOptions = [
  { value: 'small', label: 'Kecil' },
  { value: 'medium', label: 'Sedang' },
  { value: 'large', label: 'Besar' },
]

export function SettingsPage() {
  usePageTitle('Pengaturan')
  const { settings, updateSettings } = useSettings()
  const { theme, setTheme } = useTheme()
  const {
    isAuthenticated,
    logout,
    deleteAccount,
    isLoggingOut,
    isDeletingAccount,
  } = useAuth()

  const [previewArabic, setPreviewArabic] = useState<string | null>(null)
  const [shareAnnouncement, setShareAnnouncement] = useState('')
  const [isTajwidHelpOpen, setIsTajwidHelpOpen] = useState(false)

  // Dialog Keluar
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const [clearLocalOnLogout, setClearLocalOnLogout] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  // Dialog Hapus Akun
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    getSurahDetail(1)
      .then((res) => {
        if (!ignore && res.surah.ayahs && res.surah.ayahs.length > 0) {
          setPreviewArabic(res.surah.ayahs[0].arabicText)
        }
      })
      .catch(() => {
        if (!ignore) setPreviewArabic(null)
      })
    return () => {
      ignore = true
    }
  }, [])

  const handleThemeChange = (newTheme: string) => {
    const mode = newTheme as ThemeMode
    setTheme(mode)
    updateSettings({ theme: mode })
  }

  const handleCalendarChange = (nextCalendar: string) => {
    updateSettings({ calendarSystem: nextCalendar as CalendarSystem })
  }

  const handleArabSizeChange = (newSize: string) => {
    updateSettings({ arabSize: newSize as ArabSize })
  }

  const handleShareApp = async () => {
    const url = window.location.origin
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'QaryApp',
          text: 'Aplikasi Al-Qur\'an, Jadwal Sholat, Doa Harian, dan Dzikir tanpa iklan.',
          url,
        })
        return
      } catch {
        // Jika pengguna membatalkan share sheet atau gagal, fallback ke salin tautan
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url)
        setShareAnnouncement('Tautan disalin')
        window.setTimeout(() => setShareAnnouncement(''), 3000)
      } catch {
        setShareAnnouncement('Gagal menyalin tautan')
      }
    }
  }

  const handleConfirmLogout = async () => {
    setLogoutError(null)
    try {
      await logout()
      await clearSyncState()
      if (clearLocalOnLogout) {
        await clearLocalBookmarksAndFavorites()
      }
      setIsLogoutDialogOpen(false)
      setClearLocalOnLogout(false)
    } catch (err) {
      if (err instanceof ApiError) {
        setLogoutError(err.message)
      } else {
        setLogoutError('Gagal keluar dari akun, silakan coba lagi')
      }
    }
  }

  const handleConfirmDeleteAccount = async () => {
    setDeleteError(null)
    if (!deletePassword) {
      setDeleteError('Kata sandi wajib diisi untuk menghapus akun')
      return
    }
    try {
      await deleteAccount(deletePassword)
      await clearSyncState()
      setIsDeleteDialogOpen(false)
      setDeletePassword('')
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.message)
      } else {
        setDeleteError('Gagal menghapus akun, silakan coba lagi')
      }
    }
  }

  const previewSizeClass = {
    small: 'text-xl leading-[2.0]',
    medium: 'text-2xl leading-[2.0]',
    large: 'text-3xl leading-[2.0]',
  }[settings.arabSize]

  const locationDisplay = settings.location
    ? `${settings.location.city}, ${settings.location.country}`
    : 'Belum diatur'

  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'

  return (
    <div className="pb-12">
      <Header title="Pengaturan" showBack={true} />

      <div className="sr-only" role="status" aria-live="polite">
        {shareAnnouncement}
      </div>

      <div className="mx-auto max-w-[720px] px-4 pt-4 space-y-6">
        {/* TAMPILAN */}
        <section aria-label="Pengaturan Tampilan">
          <h2 className="mb-2.5 text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Tampilan
          </h2>
          <Card className="divide-y divide-border p-0 overflow-hidden">
            <div className="p-4 space-y-2">
              <span className="block text-sm font-medium text-text">Tema</span>
              <SegmentedControl
                options={themeOptions}
                value={theme}
                onChange={handleThemeChange}
              />
            </div>

            <div className="p-4 space-y-2.5">
              <div>
                <span className="block text-sm font-medium text-text">
                  Sistem kalender Beranda
                </span>
                <span className="text-xs text-text-muted">
                  Format hari &amp; tanggal di pojok kiri atas halaman Beranda
                </span>
              </div>
              <SegmentedControl
                options={calendarOptions}
                value={settings.calendarSystem}
                onChange={handleCalendarChange}
              />
              <p className="rounded-xl bg-bg px-3 py-2 text-xs text-text-muted border border-border/70">
                Pratinjau:{' '}
                <span className="font-medium text-text">
                  {formatHeaderDate(new Date(), settings.calendarSystem)}
                </span>
              </p>
            </div>
          </Card>
        </section>

        {/* NOTIFIKASI */}
        <section aria-label="Notifikasi" className="space-y-3">
          <h2 className="text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Notifikasi
          </h2>

          {/* Notifikasi Non-Sholat (1 Toggle Gabungan) */}
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
                  <BellRing className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-sm font-medium text-text">
                    Notifikasi
                  </span>
                  <span className="block text-xs text-text-muted">
                    Pengingat dzikir pagi &amp; petang, renungan harian, serta pembaruan aplikasi saat dibuka
                  </span>
                </div>
              </div>
              <Switch
                id="settings-general-notifications-switch"
                label="Aktifkan notifikasi umum"
                checked={settings.generalNotifications}
                onChange={(val) => updateSettings({ generalNotifications: val })}
              />
            </div>
          </Card>

          {/* Notifikasi Sholat (identik dengan halaman Jadwal Sholat) */}
          <PrayerReminderSection
            id="pengingat-pengaturan"
            hideHeading
          />
        </section>

        {/* BACAAN */}
        <section aria-label="Pengaturan Bacaan">
          <h2 className="mb-2.5 text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Bacaan
          </h2>
          <Card className="divide-y divide-border p-0 overflow-hidden">
            <div className="p-4 space-y-3">
              <span className="block text-sm font-medium text-text">
                Ukuran teks Arab
              </span>
              <SegmentedControl
                options={arabSizeOptions}
                value={settings.arabSize}
                onChange={handleArabSizeChange}
              />

              {previewArabic && (
                <div className="mt-2 rounded-xl bg-bg p-4 border border-border text-center">
                  <p
                    dir="rtl"
                    className={`font-arabic text-text transition-all duration-150 ${previewSizeClass}`}
                  >
                    {previewArabic}
                  </p>
                  <span className="mt-1 block text-[11px] text-text-muted">
                    Pratinjau: QS. Al-Fatihah: 1
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between p-4 gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-text">
                    Tajwid berwarna
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTajwidHelpOpen(true)}
                    aria-label="Panduan warna tajwid"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-text-muted hover:bg-primary-soft/50 hover:text-primary-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs text-text-muted">
                  Tandai hukum bacaan dengan warna pada teks ayat
                </span>
              </div>
              <Switch
                checked={settings.showTajwid}
                onChange={(val) => updateSettings({ showTajwid: val })}
                label="Aktifkan tajwid berwarna pada teks ayat"
              />
            </div>
          </Card>
        </section>

        {/* PREFERENSI */}
        <section aria-label="Preferensi">
          <h2 className="mb-2.5 text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Preferensi
          </h2>
          <Card className="p-0 overflow-hidden">
            <Link
              to="/lokasi"
              className="flex min-h-[56px] items-center justify-between p-4 transition-colors hover:bg-primary-soft/20 active:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-text-muted shrink-0" />
                <div>
                  <span className="block text-sm font-medium text-text">Lokasi</span>
                  <span className="text-xs text-text-muted">{locationDisplay}</span>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-text-muted shrink-0" />
            </Link>
          </Card>
        </section>

        {/* LAINNYA */}
        <section aria-label="Informasi Aplikasi" className="space-y-3">
          <h2 className="mb-2.5 text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Lainnya
          </h2>
          <Card className="divide-y divide-border p-0 overflow-hidden">
            <button
              type="button"
              onClick={() => void handleShareApp()}
              className="flex w-full min-h-[56px] items-center justify-between p-4 text-left transition-colors hover:bg-primary-soft/20 active:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Share2 className="h-5 w-5 text-text-muted shrink-0" />
                <div>
                  <span className="block text-sm font-medium text-text">
                    Bagikan aplikasi
                  </span>
                  <span className="text-xs text-text-muted">
                    {shareAnnouncement || 'Kirim tautan web'}
                  </span>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-text-muted shrink-0" />
            </button>

            <Link
              to="/profil/sumber-data"
              className="flex min-h-[56px] items-center justify-between p-4 transition-colors hover:bg-primary-soft/20 active:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-text-muted shrink-0" />
                <div>
                  <span className="block text-sm font-medium text-text">
                    Sumber data dan lisensi
                  </span>
                  <span className="text-xs text-text-muted">
                    Atribusi penyedia data, font, dan lisensi terbuka
                  </span>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-text-muted shrink-0" />
            </Link>
          </Card>
        </section>

        {/* AKUN */}
        {isAuthenticated && (
          <section aria-label="Aksi Akun" className="pt-1 space-y-3">
            <Button
              variant="danger"
              size="lg"
              fullWidth
              icon={<LogOut className="h-4 w-4" />}
              onClick={() => setIsLogoutDialogOpen(true)}
            >
              Keluar
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setDeletePassword('')
                  setDeleteError(null)
                  setIsDeleteDialogOpen(true)
                }}
                className="min-h-[44px] px-4 text-xs font-medium text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger rounded-lg cursor-pointer"
              >
                Hapus akun
              </button>
            </div>
          </section>
        )}

        {/* NOMOR VERSI APLIKASI */}
        <div className="pt-2 text-center">
          <p className="text-xs text-text-muted font-mono">
            QaryApp v{appVersion}
          </p>
        </div>
      </div>

      {/* DIALOG KONFIRMASI KELUAR */}
      {isLogoutDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card className="w-full max-w-sm p-5 shadow-xl space-y-4">
            <h3 id="logout-dialog-title" className="text-base font-semibold text-text">
              Keluar dari akun?
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Sinkronisasi akan berhenti. Data Anda di server tetap aman untuk masuk kembali nanti.
            </p>

            <label className="flex items-start gap-2.5 text-xs text-text cursor-pointer select-none">
              <input
                type="checkbox"
                checked={clearLocalOnLogout}
                onChange={(e) => setClearLocalOnLogout(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border accent-primary cursor-pointer"
              />
              <span>Hapus juga bookmark dan favorit dari perangkat ini</span>
            </label>

            {logoutError && (
              <p role="alert" className="text-xs text-danger">
                {logoutError}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setIsLogoutDialogOpen(false)}
                disabled={isLoggingOut}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleConfirmLogout()}
                loading={isLoggingOut}
                disabled={isLoggingOut}
                className="flex-1"
              >
                Keluar
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* DIALOG HAPUS AKUN */}
      {isDeleteDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card className="w-full max-w-sm p-5 shadow-xl space-y-4">
            <h3 id="delete-account-title" className="text-base font-semibold text-danger">
              Hapus akun permanen?
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Akun dan seluruh data tersinkron di server akan dihapus permanen. Bookmark dan
              catatan di perangkat ini tetap ada.
            </p>

            <TextField
              label="Masukkan kata sandi untuk konfirmasi"
              type="password"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              error={deleteError ?? undefined}
              disabled={isDeletingAccount}
            />

            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isDeletingAccount}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleConfirmDeleteAccount()}
                loading={isDeletingAccount}
                disabled={isDeletingAccount}
                className="flex-1"
              >
                Hapus akun
              </Button>
            </div>
          </Card>
        </div>
      )}

      <TajwidLegendModal
        isOpen={isTajwidHelpOpen}
        onClose={() => setIsTajwidHelpOpen(false)}
      />
    </div>
  )
}

export default SettingsPage
