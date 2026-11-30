import { useState, useEffect, useRef } from 'react'
import { AlertCircle, Bell } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Switch } from '../../components/ui/Switch'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { useSettings } from '../settings/useSettings'
import {
  checkAdzanAvailable,
  startAdzanSound,
  type AdzanPlaybackHandle,
} from './adzan'
import type { ReminderMode } from '../../types'

interface PrayerReminderSectionProps {
  id?: string
  className?: string
  headingClassName?: string
  hideHeading?: boolean
}

export function PrayerReminderSection({
  id = 'pengingat',
  className = '',
  headingClassName = 'text-sm font-semibold text-text uppercase tracking-wider',
  hideHeading = false,
}: PrayerReminderSectionProps) {
  const { settings, updateSettings } = useSettings()

  const [adzanAvailable, setAdzanAvailable] = useState<boolean | null>(null)
  const [isTestingAdzan, setIsTestingAdzan] = useState(false)
  const [adzanTestError, setAdzanTestError] = useState<string | null>(null)
  const adzanPreviewRef = useRef<AdzanPlaybackHandle | null>(null)
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false)
  const [permissionFeedback, setPermissionFeedback] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    checkAdzanAvailable().then((available) => {
      if (!ignore) {
        setAdzanAvailable(available)
      }
    })
    return () => {
      ignore = true
      adzanPreviewRef.current?.stop()
      adzanPreviewRef.current = null
    }
  }, [])

  const handleToggleReminder = (nextEnabled: boolean) => {
    setPermissionFeedback(null)

    if (!nextEnabled) {
      setShowPermissionPrompt(false)
      updateSettings({
        reminders: { ...settings.reminders, enabled: false },
      })
      return
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionFeedback(
        'Peramban ini tidak mendukung notifikasi sistem. Anda tetap dapat melihat riwayat pengingat di halaman Notifikasi.',
      )
      return
    }

    if (Notification.permission === 'granted') {
      setShowPermissionPrompt(false)
      updateSettings({
        reminders: { ...settings.reminders, enabled: true },
      })
      return
    }

    if (Notification.permission === 'denied') {
      setShowPermissionPrompt(false)
      setPermissionFeedback(
        'Izin notifikasi diblokir. Aktifkan melalui ikon gembok atau pengaturan situs pada bilah alamat peramban Anda, lalu coba lagi.',
      )
      return
    }

    setShowPermissionPrompt(true)
  }

  const handleRequestNotificationPermission = async () => {
    try {
      const result = await Notification.requestPermission()
      setShowPermissionPrompt(false)
      if (result === 'granted') {
        setPermissionFeedback(null)
        updateSettings({
          reminders: { ...settings.reminders, enabled: true },
        })
      } else {
        setPermissionFeedback(
          'Izin notifikasi tidak diberikan. Untuk mengaktifkannya nanti, buka pengaturan izin situs di peramban Anda.',
        )
        updateSettings({
          reminders: { ...settings.reminders, enabled: false },
        })
      }
    } catch {
      setShowPermissionPrompt(false)
      setPermissionFeedback('Gagal meminta izin notifikasi dari peramban.')
    }
  }

  const handleModeChange = (nextMode: string) => {
    updateSettings({
      reminders: {
        ...settings.reminders,
        mode: nextMode as ReminderMode,
      },
    })
  }

  const handleToggleSound = (nextSound: boolean) => {
    updateSettings({
      reminders: {
        ...settings.reminders,
        soundEnabled: nextSound,
      },
    })
  }

  const handleToggleTestAdzan = async () => {
    setAdzanTestError(null)
    if (isTestingAdzan && adzanPreviewRef.current) {
      adzanPreviewRef.current.stop()
      adzanPreviewRef.current = null
      setIsTestingAdzan(false)
      return
    }
    try {
      const handle = await startAdzanSound(() => {
        adzanPreviewRef.current = null
        setIsTestingAdzan(false)
      })
      adzanPreviewRef.current = handle
      setIsTestingAdzan(true)
    } catch {
      setIsTestingAdzan(false)
      setAdzanTestError('Peramban tidak dapat memutar suara adzan pada perangkat ini.')
    }
  }

  const soundEnabled = settings.reminders.soundEnabled ?? true
  const showAdzanTest =
    settings.reminders.mode === 'notification-adzan' && soundEnabled

  return (
    <section id={id} aria-label="Pengingat Sholat" className={className}>
      {!hideHeading && (
        <div className="mb-3 flex items-center justify-between">
          <h2 className={headingClassName}>Pengingat Sholat</h2>
        </div>
      )}

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink">
              <Bell className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-medium text-text">
                Pengingat Waktu Sholat
              </span>
              <span className="block text-xs text-text-muted">
                {settings.reminders.enabled ? 'Aktif saat aplikasi terbuka' : 'Nonaktif'}
              </span>
            </div>
          </div>

          <Switch
            id={`${id}-reminder-switch`}
            label="Aktifkan pengingat waktu sholat"
            checked={settings.reminders.enabled}
            onChange={handleToggleReminder}
          />
        </div>

        {showPermissionPrompt && (
          <div className="rounded-xl border border-primary/25 bg-primary-soft p-3.5 space-y-3">
            <p className="text-xs leading-relaxed text-text">
              QaryApp memerlukan izin notifikasi peramban agar dapat menampilkan pengingat tepat
              saat masuk waktu sholat ketika aplikasi sedang terbuka.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowPermissionPrompt(false)}
                className="flex-1"
              >
                Nanti saja
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleRequestNotificationPermission()}
                className="flex-1"
              >
                Izinkan Notifikasi
              </Button>
            </div>
          </div>
        )}

        {permissionFeedback && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-xs text-danger"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{permissionFeedback}</span>
          </div>
        )}
      </Card>

      {/* Detail notifikasi dengan animasi buka-tutup yang halus */}
      <div
        aria-hidden={!settings.reminders.enabled}
        data-testid={`${id}-detail`}
        className={`grid transition-[grid-template-rows,opacity,transform,margin] duration-300 ease-out motion-reduce:transition-none ${
          settings.reminders.enabled
            ? 'mt-3 grid-rows-[1fr] opacity-100 translate-y-0'
            : 'mt-0 grid-rows-[0fr] opacity-0 -translate-y-2 pointer-events-none invisible'
        }`}
      >
        <div className="overflow-hidden">
          <Card className="p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block text-xs font-medium text-text">
                  Suara saat notifikasi masuk
                </span>
                <span className="block text-[11px] text-text-muted">
                  {soundEnabled
                    ? 'Suara aktif saat pengingat masuk'
                    : 'Hening tanpa suara saat notifikasi masuk'}
                </span>
              </div>
              <Switch
                id={`${id}-sound-switch`}
                label="Aktifkan suara saat notifikasi masuk"
                checked={soundEnabled}
                onChange={handleToggleSound}
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-border/60">
              <span className="block text-xs font-medium text-text">Mode pengingat</span>
              <SegmentedControl
                options={[
                  { value: 'notification', label: 'Notifikasi saja' },
                  { value: 'notification-adzan', label: 'Notifikasi + Adzan' },
                ]}
                value={settings.reminders.mode}
                onChange={handleModeChange}
              />
              <div
                aria-hidden={!showAdzanTest}
                data-testid={`${id}-adzan-test`}
                className={`grid transition-[grid-template-rows,opacity,transform,margin] duration-300 ease-out motion-reduce:transition-none ${
                  showAdzanTest
                    ? 'mt-2.5 grid-rows-[1fr] opacity-100 translate-y-0'
                    : 'mt-0 grid-rows-[0fr] opacity-0 -translate-y-1.5 pointer-events-none invisible'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <p className="text-xs text-text-muted">
                      {adzanAvailable
                        ? 'Menggunakan audio adzan (/audio/adzan.mp3). Ketuk ikon speaker pada tiap waktu sholat untuk memilih.'
                        : 'Menggunakan nada pengingat adzan bawaan. Ketuk ikon speaker pada tiap waktu sholat untuk memilih.'}
                    </p>
                    <Button
                      variant="outline"
                      tabIndex={settings.reminders.enabled && showAdzanTest ? 0 : -1}
                      onClick={() => void handleToggleTestAdzan()}
                      className="h-9 px-3 text-xs"
                    >
                      {isTestingAdzan ? 'Hentikan suara' : 'Uji suara adzan'}
                    </Button>
                  </div>
                </div>
              </div>
              {adzanTestError && (
                <p role="alert" className="text-xs text-danger">
                  {adzanTestError}
                </p>
              )}
            </div>

            <p className="text-xs leading-relaxed text-text-muted pt-1 border-t border-border/60">
              Pengingat hanya berbunyi saat QaryApp sedang terbuka. Untuk pengingat saat aplikasi
              tertutup, tunggu versi aplikasi Android.
            </p>
          </Card>
        </div>
      </div>
    </section>
  )
}
