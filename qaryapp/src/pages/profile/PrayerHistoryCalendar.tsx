import { Check, ChevronLeft, ChevronRight, Circle } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { FIVE_PRAYERS } from '../../features/prayer-times/lib/prayer-calculations'
import type { PrayerName } from '../../types'

const WEEKDAY_INITIALS = ['M', 'S', 'S', 'R', 'K', 'J', 'S']

interface PrayerHistoryCalendarProps {
  year: number
  month: number // 1..12
  todayDateStr: string // YYYY-MM-DD
  selectedDate: string // YYYY-MM-DD
  logsByDate: Record<string, PrayerName[]>
  disabledPrayers?: Set<PrayerName>
  onSelectDate: (dateStr: string) => void
  onChangeMonth: (year: number, month: number) => void
  onTogglePrayer: (dateStr: string, prayer: PrayerName) => void
}

function formatMonthYear(year: number, month: number): string {
  const d = new Date(year, month - 1, 1)
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(d)
}

function formatSelectedDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dateObj = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(dateObj)
}

export function PrayerHistoryCalendar({
  year,
  month,
  todayDateStr,
  selectedDate,
  logsByDate,
  disabledPrayers,
  onSelectDate,
  onChangeMonth,
  onTogglePrayer,
}: PrayerHistoryCalendarProps) {
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay() // 0 (Minggu) .. 6 (Sabtu)
  const daysInMonth = new Date(year, month, 0).getDate()
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`

  const handlePrevMonth = () => {
    if (month === 1) {
      onChangeMonth(year - 1, 12)
    } else {
      onChangeMonth(year, month - 1)
    }
  }

  const handleNextMonth = () => {
    if (month === 12) {
      onChangeMonth(year + 1, 1)
    } else {
      onChangeMonth(year, month + 1)
    }
  }

  const [todayY, todayM] = todayDateStr.split('-').map(Number)
  const isCurrentOrFutureMonth = year > todayY || (year === todayY && month >= todayM)

  const selectedLogs = logsByDate[selectedDate] ?? []
  const selectedCount = selectedLogs.length

  const cells: Array<{ day: number | null; dateStr: string | null }> = []
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ day: null, dateStr: null })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      dateStr: `${monthPrefix}-${String(day).padStart(2, '0')}`,
    })
  }

  return (
    <Card className="p-4 sm:p-5">
      {/* Header Kalender */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-text">Riwayat Sholat</h2>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted hover:bg-surface-elevated hover:text-text active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="min-w-[116px] text-center text-xs font-semibold text-text capitalize">
            {formatMonthYear(year, month)}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            disabled={isCurrentOrFutureMonth}
            aria-label="Bulan berikutnya"
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isCurrentOrFutureMonth
                ? 'text-text-muted/35 cursor-not-allowed'
                : 'text-text-muted hover:bg-surface-elevated hover:text-text active:scale-95 cursor-pointer'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Nama Hari: M S S R K J S */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEKDAY_INITIALS.map((label, idx) => (
          <span
            key={idx}
            className="text-[11px] font-bold text-text py-1"
          >
            {label}
          </span>
        ))}
      </div>

      {/* Grid Tanggal */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.dateStr) {
            return <div key={`empty-${idx}`} className="h-10" aria-hidden="true" />
          }

          const dateStr = cell.dateStr
          const isFuture = dateStr > todayDateStr
          const isSelected = dateStr === selectedDate
          const isToday = dateStr === todayDateStr
          const count = logsByDate[dateStr]?.length ?? 0

          let dotClass = 'bg-transparent'
          if (count >= 5) {
            dotClass = isSelected ? 'bg-white' : 'bg-emerald-500'
          } else if (count >= 1) {
            dotClass = isSelected ? 'bg-amber-200' : 'bg-amber-400'
          }

          return (
            <button
              key={dateStr}
              type="button"
              disabled={isFuture}
              onClick={() => onSelectDate(dateStr)}
              aria-label={`${formatSelectedDateLabel(dateStr)}, ${count} dari 5 sholat`}
              aria-pressed={isSelected}
              className={`flex h-10 flex-col items-center justify-center rounded-full text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isFuture
                  ? 'opacity-30 text-text-muted cursor-not-allowed'
                  : isSelected
                    ? 'bg-primary text-primary-fg font-semibold shadow-xs cursor-pointer'
                    : isToday
                      ? 'bg-primary/12 text-primary font-semibold hover:bg-primary/20 cursor-pointer'
                      : 'text-text hover:bg-surface-elevated cursor-pointer'
              }`}
            >
              <span className="leading-none">{cell.day}</span>
              <span
                aria-hidden="true"
                className={`mt-1 h-1.5 w-1.5 rounded-full transition-colors ${dotClass}`}
              />
            </button>
          )
        })}
      </div>

      {/* Panel Detail 5 Sholat */}
      <div className="mt-3.5 border-t border-border/70 pt-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-text">
            {formatSelectedDateLabel(selectedDate)}
          </span>
          <span className="text-[11px] font-medium text-text-muted tabular-nums">
            {selectedCount}/5 selesai
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {FIVE_PRAYERS.map(({ name, label }) => {
            const isMarked = selectedLogs.includes(name)
            const isDisabled =
              selectedDate > todayDateStr || Boolean(disabledPrayers?.has(name))
            return (
              <button
                key={name}
                type="button"
                disabled={isDisabled}
                aria-pressed={isMarked}
                aria-label={
                  isDisabled ? `${label} (belum masuk waktu)` : label
                }
                title={isDisabled ? `${label} belum masuk waktu` : undefined}
                onClick={() => onTogglePrayer(selectedDate, name)}
                className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isDisabled
                    ? 'opacity-45 cursor-not-allowed border-border/60 bg-surface/60 text-text-muted'
                    : isMarked
                      ? 'active:scale-95 cursor-pointer border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'active:scale-95 cursor-pointer border-border bg-surface text-text-muted hover:border-primary/40 hover:text-text'
                }`}
              >
                {isMarked ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[2.5]" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-text-muted/60 shrink-0" />
                )}
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
