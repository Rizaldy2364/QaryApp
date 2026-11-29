import { Fragment, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, ChevronLeft, ChevronRight, Settings2 } from 'lucide-react'
import { IconButton } from '../../components/ui/IconButton'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import { getMushafPage, prefetchMushafPage } from '../../features/quran/api'
import {
  getMushafPageMeta,
  toArabicIndicNumber,
  TOTAL_MUSHAF_PAGES,
} from '../../features/quran/mushaf'
import { ReadingSettingsSheet } from '../../features/quran/ReadingSettingsSheet'
import { TajwidLegendModal } from '../../features/quran/TajwidLegendModal'
import { useSettings } from '../../features/settings/useSettings'
import { saveLastRead } from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import { cn } from '../../lib/utils'
import type { MushafAyah, MushafPageData } from '../../features/quran/types'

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

        const firstAyah = res.page.ayahs[0]
        if (firstAyah) {
          saveLastRead(
            firstAyah.surahNumber,
            firstAyah.numberInSurah,
            undefined,
            parsedPage,
          )
        }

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

  const arabSizeClass = {
    small: 'text-[22px] leading-[2.25]',
    medium: 'text-[26px] leading-[2.3]',
    large: 'text-[31px] leading-[2.35]',
  }[settings.arabSize]

  const headerSurahNames = pageData
    ? pageData.surahs.map((s) => s.nameLatin).join(' · ')
    : fallbackMeta.surahName
  const headerJuz = pageData ? pageData.juzNumber : fallbackMeta.juzNumber

  // Kelompokkan ayat berurutan berdasarkan surah agar pergantian surah di tengah halaman rapi
  const surahSegments = useMemo(() => {
    if (!pageData) return []
    const segments: Array<{
      surahNumber: number
      surahNameArabic: string
      surahNameLatin: string
      showHeader: boolean
      showBasmalah: boolean
      ayahs: MushafAyah[]
    }> = []

    for (const ayah of pageData.ayahs) {
      const current = segments[segments.length - 1]
      if (!current || current.surahNumber !== ayah.surahNumber) {
        const startsAtFirstAyah = ayah.numberInSurah === 1
        segments.push({
          surahNumber: ayah.surahNumber,
          surahNameArabic: ayah.surahNameArabic,
          surahNameLatin: ayah.surahNameLatin,
          showHeader: startsAtFirstAyah,
          showBasmalah:
            startsAtFirstAyah && ayah.surahNumber !== 1 && ayah.surahNumber !== 9,
          ayahs: [ayah],
        })
      } else {
        current.ayahs.push(ayah)
      }
    }
    return segments
  }, [pageData])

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
      <main className="mx-auto w-full max-w-[760px] flex-1 px-3 sm:px-4 pt-4">
        {isLoading ? (
          <div className="rounded-2xl border-2 border-gold/30 bg-[#FAF6EA] dark:bg-[#101E17] p-6 space-y-4">
            <Skeleton className="mx-auto h-10 w-48 rounded-xl" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-11/12" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-10/12" />
          </div>
        ) : isError || !pageData ? (
          <ErrorState
            title={`Gagal Memuat Halaman ${parsedPage}`}
            description={errorMessage}
            onRetry={handleRetry}
          />
        ) : (
          <article
            aria-label={`Lembaran Mushaf halaman ${parsedPage}`}
            className="rounded-2xl border-2 border-gold/35 bg-[#FAF6EA] dark:bg-[#101E17] p-2 sm:p-3 shadow-sm"
          >
            {/* Bingkai Dalam Tipis Khas Mushaf */}
            <div className="rounded-xl border border-gold/25 px-4 py-5 sm:px-7 sm:py-7">
              <div className="space-y-5">
                {surahSegments.map((segment) => (
                  <section key={`${segment.surahNumber}-${segment.ayahs[0]?.numberInSurah}`}>
                    {segment.showHeader && (
                      <div className="mb-4 rounded-xl border border-gold/40 bg-gold/10 dark:bg-gold/10 px-4 py-2.5 text-center">
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arab text-2xl font-bold text-text"
                        >
                          {segment.surahNameArabic}
                        </div>
                        <div className="text-[11px] font-medium text-text-muted">
                          {segment.surahNameLatin}
                        </div>
                      </div>
                    )}

                    {segment.showBasmalah && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="mb-4 text-center font-arab text-2xl leading-loose text-text"
                      >
                        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                      </p>
                    )}

                    <p
                      dir="rtl"
                      lang="ar"
                      className={cn(
                        'font-arab text-justify text-text select-text',
                        arabSizeClass,
                      )}
                    >
                      {segment.ayahs.map((ayah) => (
                        <Fragment key={ayah.number}>
                          <span>{ayah.text}</span>{' '}
                          <span
                            aria-label={`Ayat ${ayah.numberInSurah}`}
                            className="inline-flex items-center justify-center mx-1 align-middle text-[0.72em] font-semibold text-primary-ink dark:text-gold"
                          >
                            ﴿{toArabicIndicNumber(ayah.numberInSurah)}﴾
                          </span>{' '}
                        </Fragment>
                      ))}
                    </p>
                  </section>
                ))}
              </div>

              {/* Nomor Halaman di Bawah Lembaran Mushaf */}
              <div className="mt-6 flex justify-center">
                <span className="inline-flex items-center rounded-full border border-gold/30 bg-gold/10 px-3.5 py-0.5 text-xs font-semibold tabular-nums text-text-muted">
                  {parsedPage}
                </span>
              </div>
            </div>
          </article>
        )}
      </main>

      {/* Navigasi Halaman Sebelumnya / Berikutnya */}
      <nav
        aria-label="Navigasi halaman mushaf"
        className="mx-auto mt-4 flex w-full max-w-[760px] items-center justify-between gap-3 px-3 sm:px-4"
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
