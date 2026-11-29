import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type TouchEvent,
} from 'react'
import { useNavigate, useParams } from 'react-router'
import { ArrowLeft, FileInput, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../app/theme-context'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import {
  getMushafPage,
  loadMushafPageFont,
  prefetchMushafPage,
} from '../../features/quran/api'
import { MushafGoToModal } from '../../features/quran/components/MushafGoToModal'
import {
  MushafAyahEndMarker,
  MushafPageFrame,
  MushafSurahHeader,
} from '../../features/quran/components/MushafOrnaments'
import {
  getMushafPageMeta,
  TOTAL_MUSHAF_PAGES,
} from '../../features/quran/mushaf'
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
  const { resolvedTheme, setTheme } = useTheme()

  const parsedPage = useMemo(() => {
    const num = Number(pageParam)
    if (!Number.isFinite(num) || num < 1 || num > TOTAL_MUSHAF_PAGES) {
      return 1
    }
    return Math.floor(num)
  }, [pageParam])

  const fallbackMeta = useMemo(() => getMushafPageMeta(parsedPage), [parsedPage])

  const [pageData, setPageData] = useState<MushafPageData | null>(null)
  const [fontState, setFontState] = useState<{
    page: number
    fontFamily: string | null
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    page: number
    message: string
  } | null>(null)
  const [isGoToOpen, setIsGoToOpen] = useState(false)
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null)

  const isError = errorState?.page === parsedPage
  const errorMessage = isError ? errorState.message : ''
  const isLoading =
    !isError &&
    (pageData?.pageNumber !== parsedPage || fontState?.page !== parsedPage)
  const loadedFontFamily =
    fontState?.page === parsedPage ? fontState.fontFamily : null

  const pageTitle =
    pageData && pageData.pageNumber === parsedPage
      ? `Halaman ${parsedPage} · ${pageData.surahs.map((s) => s.nameLatin).join(', ')}`
      : `Halaman ${parsedPage} · ${fallbackMeta.surahName}`
  usePageTitle(pageTitle)

  useEffect(() => {
    let ignore = false

    Promise.all([getMushafPage(parsedPage), loadMushafPageFont(parsedPage)])
      .then(([res, fontFamily]) => {
        if (ignore) return
        setErrorState(null)
        setPageData(res.page)
        setFontState({ page: parsedPage, fontFamily })

        saveLastRead(
          res.page.firstSurahNumber,
          res.page.firstAyahNumber,
          undefined,
          parsedPage,
        )

        // Prefetch data & font WOFF2 halaman sebelum dan sesudah agar swipe instan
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
    Promise.all([getMushafPage(parsedPage), loadMushafPageFont(parsedPage)])
      .then(([res, fontFamily]) => {
        setPageData(res.page)
        setFontState({ page: parsedPage, fontFamily })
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

  const goToPage = useCallback(
    (nextPage: number) => {
      if (nextPage < 1 || nextPage > TOTAL_MUSHAF_PAGES) return
      navigate(`/quran/page/${nextPage}`, { replace: true })
    },
    [navigate],
  )

  // Navigasi keyboard ArrowLeft / ArrowRight untuk desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGoToOpen) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowRight' && parsedPage < TOTAL_MUSHAF_PAGES) {
        goToPage(parsedPage + 1)
      } else if (e.key === 'ArrowLeft' && parsedPage > 1) {
        goToPage(parsedPage - 1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [parsedPage, goToPage, isGoToOpen])

  const handleSwipeComplete = (endX: number, endY: number) => {
    if (!gestureStartRef.current) return
    const dx = endX - gestureStartRef.current.x
    const dy = endY - gestureStartRef.current.y
    gestureStartRef.current = null

    // Threshold minimal 50px & dominan horizontal agar tidak bentrok dengan scroll vertikal
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return
    window.getSelection()?.removeAllRanges()

    // Geser ke kiri -> halaman selanjutnya; geser ke kanan -> halaman sebelumnya
    if (dx > 0 && parsedPage < TOTAL_MUSHAF_PAGES) {
      goToPage(parsedPage + 1)
    } else if (dx < 0 && parsedPage > 1) {
      goToPage(parsedPage - 1)
    }
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (!touch) return
    gestureStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0]
    if (!touch) return
    handleSwipeComplete(touch.clientX, touch.clientY)
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    gestureStartRef.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    handleSwipeComplete(e.clientX, e.clientY)
  }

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
  const useQcfFont = Boolean(loadedFontFamily)

  return (
    <div
      className="min-h-screen flex flex-col bg-bg text-text pb-6 touch-pan-y select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        gestureStartRef.current = null
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        gestureStartRef.current = null
      }}
    >
      {/* Header Tipis Mode Mushaf (Tanpa Pengatur Ukuran Font agar 15 Baris Konsisten) */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[680px] items-center justify-between gap-2 px-3 sm:px-4">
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

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Pergi ke ayat atau halaman"
              onClick={() => setIsGoToOpen(true)}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-text hover:bg-primary-soft/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <FileInput size={20} />
            </button>

            <button
              type="button"
              aria-label={
                resolvedTheme === 'dark'
                  ? 'Ubah ke mode terang'
                  : 'Ubah ke mode gelap'
              }
              onClick={() =>
                setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
              }
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-text hover:bg-primary-soft/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {resolvedTheme === 'dark' ? (
                <Sun
                  size={20}
                  className="transition-transform duration-200 rotate-0"
                />
              ) : (
                <Moon
                  size={20}
                  className="transition-transform duration-200 rotate-0"
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Lembaran Mushaf */}
      <main className="mx-auto w-full max-w-[680px] flex-1 px-2 sm:px-4 pt-3.5">
        {isLoading ? (
          <div className="rounded-2xl border-2 border-primary/35 bg-[#F7F3E8] p-4 sm:p-6 space-y-3 dark:border-primary/40 dark:bg-[#0B1912]">
            <Skeleton className="mx-auto h-12 w-full rounded-xl" />
            {Array.from({ length: 14 }).map((_, idx) => (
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
          <div key={parsedPage} className="animate-tab-enter">
            <MushafPageFrame
              pageNumber={parsedPage}
              leftLabel={firstSurahName}
              rightLabel={`Juz ${headerJuz}`}
            >
              <div
                className={cn(
                  'select-none',
                  isOpeningPage
                    ? 'flex min-h-[360px] flex-col justify-center space-y-1.5 sm:min-h-[440px]'
                    : 'space-y-0.5',
                )}
              >
                {pageData.lines.map((line, lineIdx) => {
                  const surahMeta = surahMetaMap.get(line.surahNumber)
                  const showSurahBanner = Boolean(
                    line.startsAtSurahHead && surahMeta,
                  )
                  const showBasmalah =
                    showSurahBanner &&
                    line.surahNumber !== 1 &&
                    line.surahNumber !== 9
                  const shouldCenterLine =
                    isOpeningPage ||
                    (Boolean(line.isEndOfSurah) && line.words.length <= 4)

                  return (
                    <Fragment
                      key={`${line.surahNumber}-${line.lineNumber}-${lineIdx}`}
                    >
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
                          className="mb-1 text-center font-arab text-[clamp(15px,4.5cqi,24px)] leading-[1.9] text-text"
                        >
                          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                        </p>
                      )}

                      <div
                        dir="rtl"
                        lang="ar"
                        style={
                          useQcfFont && loadedFontFamily
                            ? { fontFamily: `'${loadedFontFamily}', serif` }
                            : undefined
                        }
                        className={cn(
                          'flex w-full flex-nowrap items-center whitespace-nowrap text-text',
                          useQcfFont
                            ? 'text-[clamp(14px,5.05cqi,28px)] leading-[1.82]'
                            : 'font-arab text-[clamp(13.5px,4.35cqi,23px)] leading-[2.05]',
                          shouldCenterLine
                            ? 'justify-center gap-x-1.5'
                            : 'justify-between',
                        )}
                      >
                        {line.words.map((word) => {
                          const isAllah = isAllahWord(word.text)

                          if (useQcfFont) {
                            return (
                              <span
                                key={word.id}
                                aria-label={
                                  word.isAyahEnd
                                    ? `Ayat ${word.ayahNumber}`
                                    : undefined
                                }
                                className={cn(
                                  'shrink-0',
                                  (word.isAyahEnd || isAllah) &&
                                  'text-primary-ink dark:text-primary',
                                )}
                              >
                                {word.codeV1}
                              </span>
                            )
                          }

                          return word.isAyahEnd ? (
                            <MushafAyahEndMarker
                              key={word.id}
                              ayahNumber={word.ayahNumber}
                            />
                          ) : (
                            <span
                              key={word.id}
                              className={cn(
                                'shrink-0',
                                isAllah && 'text-primary-ink dark:text-primary',
                              )}
                            >
                              {word.text}
                            </span>
                          )
                        })}
                      </div>
                    </Fragment>
                  )
                })}
              </div>
            </MushafPageFrame>
          </div>
        )}
      </main>

      <MushafGoToModal
        isOpen={isGoToOpen}
        currentPage={parsedPage}
        onClose={() => setIsGoToOpen(false)}
        onNavigatePage={goToPage}
      />
    </div>
  )
}
