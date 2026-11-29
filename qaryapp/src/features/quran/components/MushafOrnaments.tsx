import { useId, type ReactNode } from 'react'
import { toArabicIndicNumber } from '../mushaf'

interface MushafPageFrameProps {
  pageNumber: number
  children: ReactNode
}

/**
 * Bingkai lembaran Mushaf dengan pola geometris Islam SVG dan lencana nomor halaman
 * di bagian tengah bawah, mengikuti palet warna QaryApp (light & dark mode).
 */
export function MushafPageFrame({ pageNumber, children }: MushafPageFrameProps) {
  const uid = useId().replace(/:/g, '')
  const patternId = `mushaf-geo-${uid}`

  return (
    <article
      aria-label={`Lembaran Mushaf halaman ${pageNumber}`}
      className="relative overflow-hidden rounded-2xl border-2 border-gold/60 bg-[#FAF6EA] p-2 shadow-sm dark:border-gold/40 dark:bg-[#0D1A13] sm:p-3"
    >
      {/* Pola Geometris Islam SVG Halus di Latar Bingkai */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-gold/20 dark:text-gold/15"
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
      <div className="relative rounded-xl border border-primary/25 bg-[#FAF6EA]/95 px-2.5 py-4 shadow-inner dark:border-gold/30 dark:bg-[#0D1A13]/95 sm:px-6 sm:py-6">
        {/* Ornamen 4 Sudut */}
        <CornerOrnament className="top-1 left-1" />
        <CornerOrnament className="top-1 right-1 rotate-90" />
        <CornerOrnament className="bottom-1 left-1 -rotate-90" />
        <CornerOrnament className="bottom-1 right-1 rotate-180" />

        {children}

        {/* Lencana Nomor Halaman Arab-Indic di Bawah Tengah Bingkai */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-r from-transparent to-gold/65"
          />
          <div
            aria-label={`Halaman ${pageNumber}`}
            className="relative inline-flex h-8 min-w-[3.75rem] items-center justify-center px-3"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 84 32"
              className="pointer-events-none absolute inset-0 h-full w-full text-gold"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M10 3H74L81 16L74 29H10L3 16L10 3Z"
                fill="currentColor"
                fillOpacity="0.14"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <circle cx="8.5" cy="16" r="1.5" fill="currentColor" />
              <circle cx="75.5" cy="16" r="1.5" fill="currentColor" />
            </svg>
            <span className="relative font-arab text-base font-bold leading-none text-primary-ink dark:text-gold">
              {toArabicIndicNumber(pageNumber)}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="h-px w-10 bg-gradient-to-l from-transparent to-gold/65"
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
      className={`pointer-events-none absolute h-5 w-5 text-gold/75 dark:text-gold/55 ${className}`}
      fill="none"
    >
      <path
        d="M2 18V5C2 3.34 3.34 2 5 2H18"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6 12V6H12"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M6 6L11 11"
        stroke="currentColor"
        strokeWidth="0.9"
      />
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
 * Banner Kepala Surat berornamen klasik ala Mushaf cetak:
 * kanan = urutan surat, tengah = nama surat Arab, kiri = jumlah ayat.
 */
export function MushafSurahHeader({
  nameArabic,
  surahNumber,
  totalAyahs,
}: MushafSurahHeaderProps) {
  const formattedArabicTitle = nameArabic.trim().startsWith('سورة') ||
    nameArabic.trim().startsWith('سُورَة')
    ? nameArabic.trim()
    : `سُورَةُ ${nameArabic.trim()}`

  return (
    <div
      dir="rtl"
      className="relative my-3 flex items-center justify-between gap-1.5 overflow-hidden rounded-xl border-2 border-gold/55 bg-gradient-to-r from-primary/10 via-gold/15 to-primary/10 px-2 py-2 dark:border-gold/40 dark:from-primary/20 dark:via-gold/10 dark:to-primary/20 sm:px-3 sm:py-2.5"
    >
      {/* Bingkai SVG dekoratif tipis di dalam banner */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 56"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full text-gold/40 dark:text-gold/30"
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
      <div className="relative flex shrink-0 items-center justify-center rounded-lg border border-gold/50 bg-[#FAF6EA]/90 px-2 py-1 dark:border-gold/35 dark:bg-[#0D1A13]/90">
        <span className="font-arab text-[11px] sm:text-xs font-semibold leading-tight text-primary-ink dark:text-gold">
          ترتيبها {toArabicIndicNumber(surahNumber)}
        </span>
      </div>

      {/* Tengah: Nama Surat Kaligrafi Arab */}
      <div className="relative min-w-0 flex-1 text-center">
        <h2
          lang="ar"
          className="truncate font-arab text-lg sm:text-2xl font-bold leading-relaxed text-primary-ink dark:text-gold"
        >
          {formattedArabicTitle}
        </h2>
      </div>

      {/* Medalion Kiri: Jumlah Ayat */}
      <div className="relative flex shrink-0 items-center justify-center rounded-lg border border-gold/50 bg-[#FAF6EA]/90 px-2 py-1 dark:border-gold/35 dark:bg-[#0D1A13]/90">
        <span className="font-arab text-[11px] sm:text-xs font-semibold leading-tight text-primary-ink dark:text-gold">
          آياتها {toArabicIndicNumber(totalAyahs)}
        </span>
      </div>
    </div>
  )
}

/**
 * Ornamen penanda akhir ayat berbentuk bintang/mutiara dengan angka Arab-Indic.
 */
export function MushafAyahEndMarker({ ayahNumber }: { ayahNumber: number }) {
  return (
    <span
      aria-label={`Ayat ${ayahNumber}`}
      className="relative mx-0.5 inline-flex h-[1.3em] min-w-[1.3em] shrink-0 items-center justify-center align-middle"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="h-[1.25em] w-[1.25em] text-gold"
        fill="none"
      >
        <circle
          cx="16"
          cy="16"
          r="12"
          stroke="currentColor"
          strokeWidth="1.7"
          fill="currentColor"
          fillOpacity="0.13"
        />
        <circle cx="16" cy="2.5" r="1.4" fill="currentColor" />
        <circle cx="16" cy="29.5" r="1.4" fill="currentColor" />
        <circle cx="2.5" cy="16" r="1.4" fill="currentColor" />
        <circle cx="29.5" cy="16" r="1.4" fill="currentColor" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-arab text-[0.52em] font-bold leading-none text-primary-ink dark:text-gold">
        {toArabicIndicNumber(ayahNumber)}
      </span>
    </span>
  )
}
