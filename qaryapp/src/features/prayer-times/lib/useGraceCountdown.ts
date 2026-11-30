import { useEffect, useRef, useState } from 'react'
import { formatGraceCountdown } from './prayer-calculations'

/**
 * Mengembalikan string hitung mundur jeda 15 menit (`MM:SS`) yang diperbarui tiap detik,
 * serta memanggil `onExpire` tepat saat jeda berakhir.
 */
export function useGraceCountdown(
  graceEndsAt: Date | null | undefined,
  onExpire?: () => void,
): string {
  const [, setTick] = useState(0)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!graceEndsAt) return

    const interval = window.setInterval(() => {
      setTick((t) => t + 1)
      if (Date.now() >= graceEndsAt.getTime()) {
        onExpireRef.current?.()
        window.clearInterval(interval)
      }
    }, 1000)

    return () => window.clearInterval(interval)
  }, [graceEndsAt])

  return graceEndsAt ? formatGraceCountdown(graceEndsAt) : ''
}
