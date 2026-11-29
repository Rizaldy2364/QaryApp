import { cn } from '../../lib/utils'

interface RubElHizbBadgeProps {
  label: string | number
  className?: string
}

/**
 * Ornamen bintang segi delapan (Rub el-Hizb) untuk nomor Surah, Juz, atau Halaman.
 */
export function RubElHizbBadge({ label, className }: RubElHizbBadgeProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex h-10 w-10 shrink-0 items-center justify-center text-primary',
        className,
      )}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Kotak 1 */}
        <rect
          x="8.5"
          y="8.5"
          width="23"
          height="23"
          rx="2.5"
          className="fill-primary-soft/60 stroke-primary/60"
          strokeWidth="1.4"
        />
        {/* Kotak 2 diputar 45 derajat membentuk bintang segi delapan */}
        <rect
          x="8.5"
          y="8.5"
          width="23"
          height="23"
          rx="2.5"
          transform="rotate(45 20 20)"
          className="fill-primary-soft/50 stroke-primary/60"
          strokeWidth="1.4"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums text-primary-ink">
        {label}
      </span>
    </div>
  )
}
