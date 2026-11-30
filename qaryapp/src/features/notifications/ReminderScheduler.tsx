import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Volume2, VolumeX } from 'lucide-react'
import { upsertNotificationEntry } from '../../lib/storage'
import { usePrayerTimes } from '../prayer-times/usePrayerTimes'
import { useSettings } from '../settings/useSettings'
import {
  startAdzanSound,
  type AdzanPlaybackHandle,
} from './adzan'
import {
  findMissedPrayersSince,
  findNextPrayerTrigger,
  type ScheduledPrayerTrigger,
} from './scheduler-logic'

async function showSystemPrayerNotification(
  trigger: ScheduledPrayerTrigger,
  cityName: string,
  silent: boolean,
  onClickNavigate: () => void,
): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  if (Notification.permission !== 'granted') return

  const title = `Waktu ${trigger.label}`
  const body = `Telah masuk waktu ${trigger.label} untuk wilayah ${cityName}.`

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration()
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/icon-192.png',
          tag: trigger.id,
          silent,
          data: { url: '/jadwal-sholat' },
        })
        return
      }
    }

    const notif = new Notification(title, {
      body,
      icon: '/icon-192.png',
      tag: trigger.id,
      silent,
    })
    notif.onclick = () => {
      window.focus()
      onClickNavigate()
      notif.close()
    }
  } catch {
    // Abaikan kegagalan API notifikasi peramban
  }
}

export function ReminderScheduler() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { days, timezone } = usePrayerTimes(settings.location)

  const [isPlayingAdzan, setIsPlayingAdzan] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)
  const [activePrayerLabel, setActivePrayerLabel] = useState<string | null>(null)

  const playbackRef = useRef<AdzanPlaybackHandle | null>(null)
  const timerRef = useRef<number | null>(null)
  const lastCheckedAtRef = useRef<Date>(new Date())
  const triggeredIdsRef = useRef<Set<string>>(new Set())

  const stopAdzan = useCallback(() => {
    if (playbackRef.current) {
      playbackRef.current.stop()
      playbackRef.current = null
    }
    setIsPlayingAdzan(false)
    setAutoplayBlocked(false)
  }, [])

  const playAdzan = useCallback(async (prayerLabel?: string) => {
    if (prayerLabel) {
      setActivePrayerLabel(prayerLabel)
    }
    if (playbackRef.current) return

    try {
      const handle = await startAdzanSound(() => {
        playbackRef.current = null
        setIsPlayingAdzan(false)
        setAutoplayBlocked(false)
      })
      playbackRef.current = handle
      setIsPlayingAdzan(true)
      setAutoplayBlocked(false)
    } catch {
      // Kebijakan autoplay / izin audio perangkat menolak pemutaran otomatis
      playbackRef.current = null
      setIsPlayingAdzan(false)
      setAutoplayBlocked(true)
    }
  }, [])

  // Hentikan pemutaran audio eksternal saat pengingat dimatikan
  useEffect(() => {
    if (!settings.reminders.enabled && playbackRef.current) {
      playbackRef.current.stop()
      playbackRef.current = null
      setIsPlayingAdzan(false)
      setAutoplayBlocked(false)
    }
  }, [settings.reminders.enabled])

  const firePrayerTrigger = useCallback(
    async (trigger: ScheduledPrayerTrigger, allowSound: boolean) => {
      if (triggeredIdsRef.current.has(trigger.id)) return
      triggeredIdsRef.current.add(trigger.id)

      const cityName = settings.location?.city ?? 'wilayah Anda'
      await upsertNotificationEntry({
        id: trigger.id,
        type: 'prayer',
        title: `Waktu ${trigger.label}`,
        description: `Telah masuk waktu ${trigger.label} untuk wilayah ${cityName}.`,
        timeLabel: trigger.timeStr,
        createdAt: trigger.triggerAt.toISOString(),
        readAt: null,
        targetRoute: '/jadwal-sholat',
        ref: { prayerName: trigger.prayerName },
      })

      if (!settings.reminders.enabled) return

      const soundEnabled = settings.reminders.soundEnabled ?? true
      await showSystemPrayerNotification(trigger, cityName, !soundEnabled, () => {
        navigate('/jadwal-sholat')
      })

      const isPrayerAdzanEnabled =
        settings.reminders.adzanPrayers?.[trigger.prayerName] ?? true

      if (
        allowSound &&
        soundEnabled &&
        settings.reminders.mode === 'notification-adzan' &&
        isPrayerAdzanEnabled
      ) {
        await playAdzan(trigger.label)
      }
    },
    [
      navigate,
      playAdzan,
      settings.location?.city,
      settings.reminders.adzanPrayers,
      settings.reminders.enabled,
      settings.reminders.mode,
      settings.reminders.soundEnabled,
    ],
  )

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (!settings.reminders.enabled || !days || days.length === 0) {
      return
    }

    const scheduleNext = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }

      const now = new Date()
      lastCheckedAtRef.current = now
      const next = findNextPrayerTrigger(now, days, timezone)
      if (!next) return

      const delayMs = Math.max(250, Math.min(2_147_483_647, next.triggerAt.getTime() - now.getTime()))
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        void firePrayerTrigger(next, true).finally(() => {
          scheduleNext()
        })
      }, delayMs)
    }

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return
      const now = new Date()
      const missed = findMissedPrayersSince(lastCheckedAtRef.current, now, days, timezone)
      for (const item of missed) {
        void firePrayerTrigger(item, item.isRecentWithin2Min)
      }
      scheduleNext()
    }

    scheduleNext()
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [days, firePrayerTrigger, settings.reminders.enabled, timezone])

  useEffect(() => {
    return () => {
      stopAdzan()
    }
  }, [stopAdzan])

  const showPlayingBar = settings.reminders.enabled && isPlayingAdzan
  const showAutoplayBar = settings.reminders.enabled && autoplayBlocked
  const isBarOpen = showPlayingBar || showAutoplayBar

  const titleText = activePrayerLabel
    ? `Waktunya Sholat ${activePrayerLabel}`
    : showPlayingBar
      ? 'Adzan Sedang Berkumandang'
      : 'Pengingat Adzan'

  return (
    <div
      role="region"
      aria-label="Kontrol audio adzan"
      aria-hidden={!isBarOpen}
      className={`fixed top-3 inset-x-0 z-50 mx-auto max-w-md px-4 pointer-events-none transition-all duration-300 ease-out ${
        isBarOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2.5 rounded-3xl border border-emerald-400/25 bg-gradient-to-r from-emerald-950/92 via-emerald-900/90 to-emerald-950/92 px-3.5 py-2.5 text-white shadow-lg backdrop-blur-md ${
          isBarOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {showPlayingBar ? (
          <>
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-amber-300/30 bg-emerald-400/15">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl border border-amber-300/30 animate-ping opacity-40"
                />
                <Volume2 className="h-4 w-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-tight text-white">
                  {titleText}
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-emerald-100/80">
                  Suara adzan sedang diputar
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={stopAdzan}
              aria-label="Hentikan adzan"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-amber-300/35 bg-white/15 px-3 text-xs font-semibold text-white transition-all hover:bg-white/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5 text-amber-300" />
              <span>Hentikan</span>
            </button>
          </>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-amber-300/30 bg-emerald-400/15">
                <Volume2 className="h-4 w-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-tight text-white">
                  {titleText}
                </p>
                <p className="mt-0.5 text-[11px] leading-tight text-emerald-100/80">
                  Ketuk untuk memutar adzan
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => void playAdzan()}
                aria-label="Putar adzan"
                className="inline-flex min-h-[40px] items-center rounded-full bg-amber-400/90 px-4 text-xs font-semibold text-emerald-950 transition-all hover:bg-amber-400 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer"
              >
                Putar
              </button>
              <button
                type="button"
                onClick={stopAdzan}
                aria-label="Tutup pemutar adzan"
                className="inline-flex min-h-[40px] items-center rounded-full px-2.5 text-xs font-medium text-emerald-100/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
