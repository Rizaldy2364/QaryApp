import { cn } from '../../lib/utils'

export interface SegmentOption<T extends string = string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  return (
    <div
      role="radiogroup"
      className={cn(
        'relative flex h-10 w-full items-center rounded-[10px] border border-border bg-surface p-1',
        className,
      )}
    >
      {/* Indikator pil aktif yang bergeser halus */}
      {options.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 rounded-[8px] bg-primary-soft transition-transform duration-250 ease-out motion-reduce:transition-none"
          style={{
            width: `calc((100% - 8px) / ${options.length})`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
      )}

      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative z-10 flex flex-1 h-full items-center justify-center rounded-[8px] text-xs transition-colors duration-200 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              isSelected
                ? 'text-primary-ink font-medium'
                : 'text-text-muted hover:text-text',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
