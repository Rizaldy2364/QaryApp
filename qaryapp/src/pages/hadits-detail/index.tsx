import { useEffect, useId, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import {
  getHaditsArbainByNumber,
  saveLastReadHadits,
} from '../../features/hadits/api'
import { useSettings } from '../../features/settings/useSettings'
import { usePageTitle } from '../../lib/usePageTitle'
import { cn } from '../../lib/utils'
import type { HaditsArbainItem } from '../../features/hadits/types'

const TOTAL_ARBAIN_HADITS = 42

export default function HaditsDetailPage() {
  const { number: numberParam } = useParams<{ number: string }>()
  const navigate = useNavigate()
  const uid = useId().replace(/:/g, '')
  const patternId = `hadits-detail-geo-${uid}`
  const { settings, updateSettings } = useSettings()

  const parsedNumber = useMemo(() => {
    const num = Number(numberParam)
    if (!Number.isFinite(num) || num < 1 || num > TOTAL_ARBAIN_HADITS) {
      return 1
    }
    return Math.floor(num)
  }, [numberParam])

  const [hadits, setHadits] = useState<HaditsArbainItem | null>(null)
  const [errorState, setErrorState] = useState<{
    num: number
    message: string
  } | null>(null)

  const isError = errorState?.num === parsedNumber
  const isLoading = !isError && hadits?.number !== parsedNumber

  usePageTitle(
    hadits && hadits.number === parsedNumber
      ? `Hadits ke-${parsedNumber}: ${hadits.title}`
      : `Hadits ke-${parsedNumber}`,
  )

  useEffect(() => {
    let ignore = false
    getHaditsArbainByNumber(parsedNumber)
      .then((item) => {
        if (!ignore) {
          setErrorState(null)
          setHadits(item)
          saveLastReadHadits(item.number, item.title)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setErrorState({
            num: parsedNumber,
            message:
              err instanceof Error
                ? err.message
                : `Gagal memuat Hadits ke-${parsedNumber}.`,
          })
        }
      })
    return () => {
      ignore = true
    }
  }, [parsedNumber])

  const handleRetry = () => {
    setErrorState(null)
    getHaditsArbainByNumber(parsedNumber)
      .then((item) => {
        setHadits(item)
        saveLastReadHadits(item.number, item.title)
      })
      .catch((err) =>
        setErrorState({
          num: parsedNumber,
          message:
            err instanceof Error
              ? err.message
              : `Gagal memuat Hadits ke-${parsedNumber}.`,
        }),
      )
  }

  const arabSizeClass = {
    small: 'text-[24px] leading-[2.15]',
    medium: 'text-[28px] leading-[2.2]',
    large: 'text-[34px] leading-[2.25]',
  }[settings.arabSize]

  const arabSizeLabel = {
    small: 'Kecil',
    medium: 'Sedang',
    large: 'Besar',
  }[settings.arabSize]

  const arabToggleScaleClass = {
    small: 'scale-90 text-xs',
    medium: 'scale-100 text-sm',
    large: 'scale-115 text-base',
  }[settings.arabSize]

  const handleCycleArabSize = () => {
    const nextSize =
      settings.arabSize === 'small'
        ? 'medium'
        : settings.arabSize === 'medium'
          ? 'large'
          : 'small'
    updateSettings({ arabSize: nextSize })
  }

  const goToHadits = (nextNumber: number) => {
    if (nextNumber < 1 || nextNumber > TOTAL_ARBAIN_HADITS) return
    navigate(`/hadits/${nextNumber}`, { replace: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen pb-12">
      <Header
        title={`Hadits ke-${parsedNumber}`}
        showBack={true}
        rightAction={
          <button
            type="button"
            onClick={handleCycleArabSize}
            aria-label={`Ubah ukuran teks Arab (saat ini: ${arabSizeLabel})`}
            title={`Ukuran teks Arab: ${arabSizeLabel}`}
            className="flex h-10 w-10 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border/80 bg-surface font-semibold text-text transition-colors hover:bg-primary-soft/40 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span
              className={cn(
                'inline-block leading-none tracking-tight transition-all duration-200',
                arabToggleScaleClass,
              )}
            >
              Aa
            </span>
          </button>
        }
      />

      <main className="mx-auto max-w-[720px] px-4 pt-3">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        ) : isError || !hadits ? (
          <ErrorState
            title={`Gagal Memuat Hadits ke-${parsedNumber}`}
            description={errorState?.message || 'Terjadi kesalahan jaringan.'}
            onRetry={handleRetry}
          />
        ) : (
          <div key={parsedNumber} className="space-y-4 animate-tab-enter">
            {/* Hero Banner Judul Hadits (Gradien Emerald Lembut + Motif Geometris Tipis) */}
            <section
              aria-label={`Judul Hadits ke-${hadits.number}`}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1F7A4D] via-[#18643E] to-[#114A2E] p-5 text-white shadow-xs dark:from-[#164E33] dark:via-[#113D28] dark:to-[#0C2B1C]"
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full text-white opacity-10"
              >
                <defs>
                  <pattern
                    id={patternId}
                    width="28"
                    height="28"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M14 2L17 11L26 14L17 17L14 26L11 17L2 14L11 11Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
              </svg>

              <div className="relative z-10 space-y-2">
                <span className="inline-flex items-center rounded-full border border-[#E0B863]/35 bg-[#E0B863]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F6DFA4]">
                  HADITS ARBA&apos;IN #{hadits.number}
                </span>
                <h2 className="text-lg sm:text-xl font-semibold leading-snug text-white">
                  {hadits.title}
                </h2>
                {hadits.narrator && (
                  <p className="text-xs text-white/75">{hadits.narrator}</p>
                )}
              </div>
            </section>

            {/* Kartu Teks Arab + Ornamen Pemisah Emas Lembut */}
            {hadits.arabic && (
              <div className="rounded-2xl border border-black/5 bg-surface p-5 shadow-2xs dark:border-white/10 sm:p-6">
                {/* Ornamen Pemisah Tipis */}
                <div
                  aria-hidden="true"
                  className="mb-4 flex items-center justify-center gap-2.5"
                >
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/45" />
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3.5 w-3.5 text-gold/75"
                    fill="none"
                  >
                    <path
                      d="M8 1L10 6L15 8L10 10L8 15L6 10L1 8L6 6Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/45" />
                </div>

                <div
                  dir="rtl"
                  lang="ar"
                  className={cn(
                    'w-full text-right font-arab text-text select-text',
                    arabSizeClass,
                  )}
                >
                  {hadits.arabic}
                </div>
              </div>
            )}

            {/* Kartu Terjemahan Bahasa Indonesia */}
            {hadits.translation && (
              <div className="rounded-2xl border border-black/5 bg-surface p-4 shadow-2xs dark:border-white/10 sm:p-5 space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  Terjemahan
                </h3>
                <p className="text-[15px] leading-relaxed text-text/90">
                  {hadits.translation}
                </p>
              </div>
            )}

            {/* Navigasi Sebelumnya / Berikutnya (Tidak Diubah) */}
            <nav
              aria-label="Navigasi hadits"
              className="flex items-center justify-between gap-3 pt-2"
            >
              <button
                type="button"
                disabled={parsedNumber <= 1}
                onClick={() => goToHadits(parsedNumber - 1)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:bg-surface-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
                <span>Sebelumnya</span>
              </button>

              <span className="shrink-0 text-xs font-semibold tabular-nums text-text-muted">
                {parsedNumber} / {TOTAL_ARBAIN_HADITS}
              </span>

              <button
                type="button"
                disabled={parsedNumber >= TOTAL_ARBAIN_HADITS}
                onClick={() => goToHadits(parsedNumber + 1)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-fg transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Berikutnya</span>
                <ChevronRight size={16} />
              </button>
            </nav>
          </div>
        )}
      </main>
    </div>
  )
}
