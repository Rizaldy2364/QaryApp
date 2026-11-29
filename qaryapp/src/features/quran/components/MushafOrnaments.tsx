import { useId, type ReactNode } from 'react'
import { toArabicIndicNumber } from '../mushaf'

interface MushafPageFrameProps {
  pageNumber: number
  leftLabel?: string
  rightLabel?: string
  children: ReactNode
}

/**
 * Bingkai lembaran Mushaf dengan pola geometris Islam SVG, 2 lencana info
 * di garis bingkai atas (nama surat & juz), serta lencana nomor halaman
 * di bagian tengah bawah, menggunakan palet hijau QaryApp (light & dark mode).
 */
export function MushafPageFrame({
  pageNumber,
  leftLabel,
  rightLabel,
  children,
}: MushafPageFrameProps) {
  const uid = useId().replace(/:/g, '')
  const patternId = `mushaf-geo-${uid}`

  return (
    <article
      aria-label={`Lembaran Mushaf halaman ${pageNumber}`}
      className="relative overflow-hidden rounded-2xl border-2 border-primary/35 bg-[#F7F3E8] px-2 pt-4 pb-2 shadow-sm dark:border-primary/40 dark:bg-[#0B1912] sm:px-3 sm:pt-5 sm:pb-3"
    >
      {/* Pola Geometris Islam SVG Halus di Latar Bingkai */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-primary/15 dark:text-primary/20"
      >
        <defs>
          <pattern
            id={patternId}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
            />
            <circle cx="12" cy="12" r="1.3" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      {/* Bingkai Dalam Lembaran Mushaf */}
      <div
        style={{ containerType: 'inline-size' }}
        className="relative rounded-xl border border-primary/30 bg-[#FAF7F0]/95 px-3 pt-5 pb-4 shadow-inner dark:border-primary/35 dark:bg-[#0D1E15]/95 sm:px-5 sm:pt-6 sm:pb-5"
      >
        {/* 2 Lencana Kecil Menempel di Garis Bingkai Atas */}
        {leftLabel && (
          <div className="absolute -top-3 left-5 z-10 max-w-[46%] rounded-full border border-primary/40 bg-[#FAF7F0] px-2.5 py-0.5 shadow-2xs dark:border-primary/45 dark:bg-[#0D1E15] sm:left-7">
            <span className="block truncate text-[11px] font-semibold leading-tight text-primary-ink dark:text-primary">
              {leftLabel}
            </span>
          </div>
        )}
        {rightLabel && (
          <div className="absolute -top-3 right-5 z-10 rounded-full border border-primary/40 bg-[#FAF7F0] px-2.5 py-0.5 shadow-2xs dark:border-primary/45 dark:bg-[#0D1E15] sm:right-7">
            <span className="block whitespace-nowrap text-[11px] font-semibold leading-tight text-primary-ink dark:text-primary">
              {rightLabel}
            </span>
          </div>
        )}

        {/* Ornamen 4 Sudut */}
        <CornerOrnament className="top-1 left-1" />
        <CornerOrnament className="top-1 right-1 rotate-90" />
        <CornerOrnament className="bottom-1 left-1 -rotate-90" />
        <CornerOrnament className="bottom-1 right-1 rotate-180" />

        {children}

        {/* Lencana Nomor Halaman Arab-Indic di Bawah Tengah Bingkai */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-transparent to-primary/50"
          />
          <div
            aria-label={`Halaman ${pageNumber}`}
            className="relative inline-flex h-7 min-w-[3.5rem] items-center justify-center px-3"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 84 32"
              className="pointer-events-none absolute inset-0 h-full w-full text-primary"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M10 3H74L81 16L74 29H10L3 16L10 3Z"
                fill="currentColor"
                fillOpacity="0.12"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <circle cx="8.5" cy="16" r="1.5" fill="currentColor" />
              <circle cx="75.5" cy="16" r="1.5" fill="currentColor" />
            </svg>
            <span className="relative font-arab text-sm font-bold leading-none text-primary-ink dark:text-primary">
              {toArabicIndicNumber(pageNumber)}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-l from-transparent to-primary/50"
          />
        </div>
      </div>
    </article>
  )
}

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute h-5 w-5 text-primary/45 dark:text-primary/50 ${className}`}
      fill="none"
    >
      <path
        d="M2 18V5C2 3.34 3.34 2 5 2H18"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M6 12V6H12" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6 6L11 11" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="6" cy="6" r="1.5" fill="currentColor" />
    </svg>
  )
}

interface MushafSurahHeaderProps {
  nameArabic: string
  surahNumber: number
  totalAyahs: number
}

/**
 * Banner Kepala Surat berornamen klasik ala Mushaf cetak dalam palet hijau QaryApp:
 * kanan = urutan surat, tengah = nama surat Arab, kiri = jumlah ayat.
 */
export function MushafSurahHeader({
  nameArabic,
  surahNumber,
  totalAyahs,
}: MushafSurahHeaderProps) {
  const formattedArabicTitle =
    nameArabic.trim().startsWith('سورة') || nameArabic.trim().startsWith('سُورَة')
      ? nameArabic.trim()
      : `سُورَةُ ${nameArabic.trim()}`

  return (
    <div
      dir="rtl"
      className="relative my-3 flex items-center justify-between gap-1.5 overflow-hidden rounded-xl border-2 border-primary/45 bg-gradient-to-r from-primary/12 via-primary-soft/55 to-primary/12 px-2 py-2 dark:border-primary/45 dark:from-primary/20 dark:via-primary/10 dark:to-primary/20 sm:px-3 sm:py-2.5"
    >
      {/* Bingkai SVG dekoratif tipis di dalam banner */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 56"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-primary/35 dark:text-primary/35"
        fill="none"
      >
        <rect
          x="3"
          y="3"
          width="394"
          height="50"
          rx="8"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 3"
        />
      </svg>

      {/* Medalion Kanan: Urutan Surat */}
      <div className="relative flex shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-[#FAF7F0]/95 px-2 py-1 dark:border-primary/40 dark:bg-[#0D1E15]/95">
        <span className="font-arab text-[11px] sm:text-xs font-semibold leading-tight text-primary-ink dark:text-primary">
          ترتيبها {toArabicIndicNumber(surahNumber)}
        </span>
      </div>

      {/* Tengah: Nama Surat Kaligrafi Arab */}
      <div className="relative min-w-0 flex-1 text-center">
        <h2
          lang="ar"
          className="truncate font-arab text-lg sm:text-2xl font-bold leading-relaxed text-primary-ink dark:text-primary"
        >
          {formattedArabicTitle}
        </h2>
      </div>

      {/* Medalion Kiri: Jumlah Ayat */}
      <div className="relative flex shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-[#FAF7F0]/95 px-2 py-1 dark:border-primary/40 dark:bg-[#0D1E15]/95">
        <span className="font-arab text-[11px] sm:text-xs font-semibold leading-tight text-primary-ink dark:text-primary">
          آياتها {toArabicIndicNumber(totalAyahs)}
        </span>
      </div>
    </div>
  )
}

/**
 * Ornamen penanda akhir ayat berbentuk bintang/mutiara hijau QaryApp dengan angka Arab-Indic.
 */
export function MushafAyahEndMarker({ ayahNumber }: { ayahNumber: number }) {
  return (
    <span
      aria-label={`Ayat ${ayahNumber}`}
      className="relative mx-0.5 inline-flex h-[1.15em] min-w-[1.15em] shrink-0 items-center justify-center align-middle"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="h-[1.15em] w-[1.15em] text-primary"
        fill="none"
      >
        <circle
          cx="16"
          cy="16"
          r="12"
          stroke="currentColor"
          strokeWidth="1.7"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <circle cx="16" cy="2.5" r="1.4" fill="currentColor" />
        <circle cx="16" cy="29.5" r="1.4" fill="currentColor" />
        <circle cx="2.5" cy="16" r="1.4" fill="currentColor" />
        <circle cx="29.5" cy="16" r="1.4" fill="currentColor" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-arab text-[0.48em] font-bold leading-none text-primary-ink dark:text-primary">
        {toArabicIndicNumber(ayahNumber)}
      </span>
    </span>
  )
}
