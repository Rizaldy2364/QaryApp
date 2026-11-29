import { Fragment, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, ChevronLeft, ChevronRight, Settings2 } from 'lucide-react'
import { IconButton } from '../../components/ui/IconButton'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import { getMushafPage, prefetchMushafPage } from '../../features/quran/api'
import {
  MushafAyahEndMarker,
  MushafPageFrame,
  MushafSurahHeader,
} from '../../features/quran/components/MushafOrnaments'
import {
  getMushafPageMeta,
  TOTAL_MUSHAF_PAGES,
} from '../../features/quran/mushaf'
import { ReadingSettingsSheet } from '../../features/quran/ReadingSettingsSheet'
import { TajwidLegendModal } from '../../features/quran/TajwidLegendModal'
import { useSettings } from '../../features/settings/useSettings'
import { saveLastRead } from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import { cn } from '../../lib/utils'
import type { MushafPageData, MushafSurahMeta } from '../../features/quran/types'

const ALLAH_NORMALIZED_FORMS = new Set([
  'الله',
  'لله',
  'بالله',
  'والله',
  'تالله',
  'فالله',
  'أبالله',
  'ءالله',
])

function isAllahWord(text: string): boolean {
  const normalized = text
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0671/g, 'ا')
    .trim()
  return ALLAH_NORMALIZED_FORMS.has(normalized)
}

export default function MushafPageView() {
  const { pageNumber: pageParam } = useParams<{ pageNumber: string }>()
  const navigate = useNavigate()
  const { settings, updateSettings } = useSettings()

  const parsedPage = useMemo(() => {
    const num = Number(pageParam)
    if (!Number.isFinite(num) || num < 1 || num > TOTAL_MUSHAF_PAGES) {
      return 1
    }
    return Math.floor(num)
  }, [pageParam])

  const fallbackMeta = useMemo(() => getMushafPageMeta(parsedPage), [parsedPage])

  const [pageData, setPageData] = useState<MushafPageData | null>(null)
  const [errorState, setErrorState] = useState<{
    page: number
    message: string
  } | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isTajwidHelpOpen, setIsTajwidHelpOpen] = useState(false)

  const isError = errorState?.page === parsedPage
  const errorMessage = isError ? errorState.message : ''
  const isLoading = !isError && pageData?.pageNumber !== parsedPage

  const pageTitle =
    pageData && pageData.pageNumber === parsedPage
      ? `Halaman ${parsedPage} · ${pageData.surahs.map((s) => s.nameLatin).join(', ')}`
      : `Halaman ${parsedPage} · ${fallbackMeta.surahName}`
  usePageTitle(pageTitle)

  useEffect(() => {
    let ignore = false

    getMushafPage(parsedPage)
      .then((res) => {
        if (ignore) return
        setErrorState(null)
        setPageData(res.page)

        saveLastRead(
          res.page.firstSurahNumber,
          res.page.firstAyahNumber,
          undefined,
          parsedPage,
        )

        // Prefetch halaman sebelum & sesudah agar navigasi instan
        prefetchMushafPage(parsedPage + 1)
        prefetchMushafPage(parsedPage - 1)
      })
      .catch((err) => {
        if (ignore) return
        setErrorState({
          page: parsedPage,
          message:
            err instanceof Error
              ? err.message
              : 'Gagal memuat halaman mushaf. Periksa koneksi internet Anda.',
        })
      })

    return () => {
      ignore = true
    }
  }, [parsedPage])

  const handleRetry = () => {
    setErrorState(null)
    getMushafPage(parsedPage)
      .then((res) => {
        setPageData(res.page)
      })
      .catch((err) => {
        setErrorState({
          page: parsedPage,
          message:
            err instanceof Error ? err.message : 'Gagal memuat halaman mushaf.',
        })
      })
  }

  const handleBack = () => {
    if (
      window.history.state &&
      typeof window.history.state.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      navigate(-1)
    } else {
      navigate('/quran?tab=page', { replace: true })
    }
  }

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > TOTAL_MUSHAF_PAGES) return
    navigate(`/quran/page/${nextPage}`, { replace: true })
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (!touch) return
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    if (!touch) return
    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    // Abaikan jika gerakan lebih dominan vertikal (scroll)
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return
    if (dx < 0 && parsedPage < TOTAL_MUSHAF_PAGES) {
      goToPage(parsedPage + 1)
    } else if (dx > 0 && parsedPage > 1) {
      goToPage(parsedPage - 1)
    }
  }

  // Skala font adaptif dengan clamp agar 15 baris muat rapi di layar mobile 360px-430px
  const arabSizeClass = {
    small: 'text-[clamp(1.05rem,4.2vw,1.35rem)] leading-[2.05]',
    medium: 'text-[clamp(1.18rem,4.7vw,1.55rem)] leading-[2.1]',
    large: 'text-[clamp(1.32rem,5.2vw,1.8rem)] leading-[2.15]',
  }[settings.arabSize]

  const firstSurahName = pageData?.surahs[0]?.nameLatin || fallbackMeta.surahName
  const headerSurahNames = pageData
    ? pageData.surahs.map((s) => s.nameLatin).join(' · ')
    : fallbackMeta.surahName
  const headerJuz = pageData ? pageData.juzNumber : fallbackMeta.juzNumber

  const surahMetaMap = useMemo(() => {
    const map = new Map<number, MushafSurahMeta>()
    if (pageData) {
      for (const s of pageData.surahs) {
        map.set(s.number, s)
      }
    }
    return map
  }, [pageData])

  const isOpeningPage = parsedPage <= 2

  return (
    <div
      className="min-h-screen flex flex-col bg-bg text-text pb-6"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Header Tipis Mode Mushaf */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[760px] items-center justify-between gap-2 px-3 sm:px-4">
          <button
            type="button"
            aria-label="Kembali ke daftar halaman"
            onClick={handleBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-text hover:bg-primary-soft/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-sm font-semibold text-text">
              {headerSurahNames}
            </h1>
            <p className="text-[11px] text-text-muted">
              Juz {headerJuz} · Halaman {parsedPage} dari {TOTAL_MUSHAF_PAGES}
            </p>
          </div>

          <IconButton
            label="Pengaturan tampilan baca"
            icon={<Settings2 className="h-5 w-5" />}
            onClick={() => setIsSettingsOpen(true)}
          />
        </div>
      </header>

      {/* Lembaran Mushaf */}
      <main className="mx-auto w-full max-w-[760px] flex-1 px-2.5 sm:px-4 pt-3">
        {/* 3 Kartu Info Kecil di Atas Bingkai Mushaf */}
        <section
          aria-label="Informasi halaman mushaf"
          className="mb-2.5 grid grid-cols-3 gap-2"
        >
          <div className="flex flex-col items-center justify-center rounded-xl border border-gold/35 bg-surface px-2 py-1.5 text-center shadow-2xs dark:border-gold/25">
            <span className="text-[9px] font-medium uppercase tracking-wider text-text-muted">
              Surat
            </span>
            <span className="mt-0.5 w-full truncate text-xs font-semibold text-primary-ink dark:text-gold">
              {firstSurahName}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-gold/45 bg-primary-soft/45 px-2 py-1.5 text-center shadow-2xs dark:border-gold/30 dark:bg-primary/15">
            <span className="text-[9px] font-medium uppercase tracking-wider text-text-muted">
              Halaman
            </span>
            <span className="mt-0.5 text-xs font-bold tabular-nums text-text">
              {parsedPage} / {TOTAL_MUSHAF_PAGES}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-gold/35 bg-surface px-2 py-1.5 text-center shadow-2xs dark:border-gold/25">
            <span className="text-[9px] font-medium uppercase tracking-wider text-text-muted">
              Bagian
            </span>
            <span className="mt-0.5 text-xs font-semibold text-primary-ink dark:text-gold">
              Juz {headerJuz}
            </span>
          </div>
        </section>

        {isLoading ? (
          <div className="rounded-2xl border-2 border-gold/40 bg-[#FAF6EA] p-4 sm:p-7 space-y-3 dark:bg-[#0D1A13]">
            <Skeleton className="mx-auto h-12 w-full rounded-xl" />
            {Array.from({ length: 12 }).map((_, idx) => (
              <Skeleton key={idx} className="h-6 w-full" />
            ))}
          </div>
        ) : isError || !pageData ? (
          <ErrorState
            title={`Gagal Memuat Halaman ${parsedPage}`}
            description={errorMessage}
            onRetry={handleRetry}
          />
        ) : (
          <MushafPageFrame pageNumber={parsedPage}>
            <div
              className={cn(
                'select-text',
                isOpeningPage
                  ? 'flex min-h-[360px] flex-col justify-center space-y-1.5 sm:min-h-[440px]'
                  : 'space-y-1',
              )}
            >
              {pageData.lines.map((line, lineIdx) => {
                const surahMeta = surahMetaMap.get(line.surahNumber)
                const showSurahBanner = Boolean(line.startsAtSurahHead && surahMeta)
                const showBasmalah =
                  showSurahBanner &&
                  line.surahNumber !== 1 &&
                  line.surahNumber !== 9
                const shouldCenterLine =
                  isOpeningPage ||
                  (Boolean(line.isEndOfSurah) && line.words.length <= 4)

                return (
                  <Fragment key={`${line.surahNumber}-${line.lineNumber}-${lineIdx}`}>
                    {showSurahBanner && surahMeta && (
                      <MushafSurahHeader
                        nameArabic={surahMeta.nameArabic || surahMeta.nameLatin}
                        surahNumber={surahMeta.number}
                        totalAyahs={surahMeta.totalAyahs}
                      />
                    )}

                    {showBasmalah && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mb-1.5 text-center font-arab text-[clamp(1.1rem,4.5vw,1.5rem)] leading-[1.9] text-text"
                      >
                        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                      </p>
                    )}

                    <div
                      dir="rtl"
                      lang="ar"
                      className={cn(
                        'flex flex-wrap items-center font-arab text-text',
                        arabSizeClass,
                        shouldCenterLine
                          ? 'justify-center gap-x-2'
                          : 'justify-between gap-x-1',
                      )}
                    >
                      {line.words.map((word) =>
                        word.isAyahEnd ? (
                          <MushafAyahEndMarker
                            key={word.id}
                            ayahNumber={word.ayahNumber}
                          />
                        ) : (
                          <span
                            key={word.id}
                            className={cn(
                              'whitespace-nowrap',
                              isAllahWord(word.text) &&
                                'text-[#9A6B16] dark:text-gold',
                            )}
                          >
                            {word.text}
                          </span>
                        ),
                      )}
                    </div>
                  </Fragment>
                )
              })}
            </div>
          </MushafPageFrame>
        )}
      </main>

      {/* Navigasi Halaman Sebelumnya / Berikutnya */}
      <nav
        aria-label="Navigasi halaman mushaf"
        className="mx-auto mt-4 flex w-full max-w-[760px] items-center justify-between gap-3 px-2.5 sm:px-4"
      >
        <button
          type="button"
          disabled={parsedPage <= 1}
          onClick={() => goToPage(parsedPage - 1)}
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:bg-surface-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
          <span>Sebelumnya</span>
        </button>

        <span className="shrink-0 text-xs font-semibold tabular-nums text-text-muted">
          {parsedPage} / {TOTAL_MUSHAF_PAGES}
        </span>

        <button
          type="button"
          disabled={parsedPage >= TOTAL_MUSHAF_PAGES}
          onClick={() => goToPage(parsedPage + 1)}
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-fg transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Berikutnya</span>
          <ChevronRight size={16} />
        </button>
      </nav>

      <ReadingSettingsSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        arabSize={settings.arabSize}
        showTranslation={settings.showTranslation}
        showTransliteration={settings.showTransliteration}
        showTajwid={settings.showTajwid}
        onUpdateArabSize={(size) => updateSettings({ arabSize: size })}
        onUpdateTranslation={(val) => updateSettings({ showTranslation: val })}
        onUpdateTransliteration={(val) =>
          updateSettings({ showTransliteration: val })
        }
        onUpdateTajwid={(val) => updateSettings({ showTajwid: val })}
        onOpenTajwidHelp={() => setIsTajwidHelpOpen(true)}
      />

      <TajwidLegendModal
        isOpen={isTajwidHelpOpen}
        onClose={() => setIsTajwidHelpOpen(false)}
      />
    </div>
  )
}
