import type { CalendarSystem } from '../types'

/**
 * Memformat hari, tanggal, bulan, dan tahun untuk header Beranda
 * sesuai sistem kalender pilihan pengguna (Masehi, Hijriah, atau Cina/Kongzili).
 */
export function formatHeaderDate(
  date: Date,
  calendarSystem: CalendarSystem = 'gregorian',
): string {
  try {
    if (calendarSystem === 'hijri') {
      return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date)
    }

    if (calendarSystem === 'chinese') {
      const parts = new Intl.DateTimeFormat('id-ID-u-ca-chinese', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).formatToParts(date)

      const weekday = parts.find((p) => p.type === 'weekday')?.value ?? ''
      const day = parts.find((p) => p.type === 'day')?.value ?? ''
      const rawMonth = parts.find((p) => p.type === 'month')?.value ?? ''
      const relatedYearStr =
        parts.find((p) => String(p.type) === 'relatedYear')?.value ??
        parts.find((p) => p.type === 'year')?.value ??
        ''

      const relatedYear = Number(relatedYearStr)
      if (weekday && day && rawMonth && Number.isFinite(relatedYear) && relatedYear > 0) {
        const isLeapMonth = /bis$/i.test(rawMonth) || /kabisat/i.test(rawMonth)
        const monthNumber = rawMonth.replace(/\D/g, '') || rawMonth
        const monthLabel = isLeapMonth
          ? `Bulan ${monthNumber} (Kabisat)`
          : `Bulan ${monthNumber}`
        const kongziliYear = relatedYear + 551

        return `${weekday}, ${day} ${monthLabel}, Imlek ${kongziliYear}`
      }
    }
  } catch {
    // Fallback ke kalender Masehi bila locale kalender tidak didukung lingkungan
  }

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
