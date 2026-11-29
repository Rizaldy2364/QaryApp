import { Fragment, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowUp,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Settings2,
} from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { IconButton } from '../../components/ui/IconButton'
import { Skeleton } from '../../components/feedback/Skeleton'
import { ErrorState } from '../../components/feedback/ErrorState'
import { getJuzDetail } from '../../features/quran/api'
import { getJuzInfo } from '../../features/quran/mushaf'
import { ReadingSettingsSheet } from '../../features/quran/ReadingSettingsSheet'
import { TajwidLegendModal } from '../../features/quran/TajwidLegendModal'
import { parseTajwidSegments, TAJWID_RULE_MAP } from '../../features/quran/tajwid'
import { useBookmarks } from '../../features/bookmarks/useBookmarks'
import { useSettings } from '../../features/settings/useSettings'
import { saveLastRead } from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import { cn } from '../../lib/utils'
import type { JuzDetailData } from '../../features/quran/types'

export default function JuzDetailPage() {
  const { juzNumber: juzParam } = useParams<{ juzNumber: string }>()
  const navigate = useNavigate()
  const { settings, updateSettings } = useSettings()
  const { isBookmarked, toggleBookmark } = useBookmarks()

  const parsedJuz = useMemo(() => {
    const num = Number(juzParam)
    if (!Number.isFinite(num) || num < 1 || num > 30) return 1
    return Math.floor(num)
  }, [juzParam])

  const juzMeta = useMemo(() => getJuzInfo(parsedJuz), [parsedJuz])
  usePageTitle(`Juz ${parsedJuz}`)

  const [juzData, setJuzData] = useState<JuzDetailData | null>(null)
  const [errorState, setErrorState] = useState<{
    juz: number
    message: string
  } | null>(null)
  const [markedKey, setMarkedKey] = useState<string | null>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isTajwidHelpOpen, setIsTajwidHelpOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 300)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isError = errorState?.juz === parsedJuz
  const errorMessage = isError ? errorState.message : ''
  const isLoading = !isError && juzData?.juzNumber !== parsedJuz

  useEffect(() => {
    let ignore = false

    getJuzDetail(parsedJuz)
      .then((data) => {
        if (ignore) return
        setErrorState(null)
        setJuzData(data)

        const firstSegment = data.segments[0]
        const firstAyah = firstSegment?.ayahs[0]
        if (firstSegment && firstAyah) {
          saveLastRead(firstSegment.surah.number, firstAyah.number)
        }
      })
      .catch((err) => {
        if (ignore) return
        setErrorState({
          juz: parsedJuz,
          message:
            err instanceof Error
              ? err.message
              : `Gagal memuat Juz ${parsedJuz}. Periksa koneksi internet Anda.`,
        })
      })

    return () => {
      ignore = true
    }
  }, [parsedJuz])

  const handleRetry = () => {
    setErrorState(null)
    getJuzDetail(parsedJuz)
      .then((data) => {
        setJuzData(data)
      })
      .catch((err) => {
        setErrorState({
          juz: parsedJuz,
          message:
            err instanceof Error ? err.message : `Gagal memuat Juz ${parsedJuz}.`,
        })
      })
  }

  const handleMarkLastRead = (surahNumber: number, ayahNumber: number) => {
    saveLastRead(surahNumber, ayahNumber)
    setMarkedKey(`${surahNumber}:${ayahNumber}`)
  }

  const handleBack = () => {
    if (
      window.history.state &&
      typeof window.history.state.idx === 'number' &&
      window.history.state.idx > 0
    ) {
      navigate(-1)
    } else {
      navigate('/quran?tab=juz', { replace: true })
    }
  }

  const goToJuz = (nextJuz: number) => {
    if (nextJuz < 1 || nextJuz > 30) return
    navigate(`/quran/juz/${nextJuz}`, { replace: true })
  }

  const arabSizeClass = {
    small: 'text-2xl leading-[2.2]',
    medium: 'text-3xl leading-[2.2]',
    large: 'text-4xl leading-[2.2]',
  }[settings.arabSize]

  return (
    <div className="min-h-screen pb-10 bg-bg text-text">
      {/* Header Tipis Mode Baca Juz */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[760px] items-center justify-between gap-2 px-3 sm:px-4">
          <button
            type="button"
            aria-label="Kembali ke daftar juz"
            onClick={handleBack}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-text hover:bg-primary-soft/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-sm font-semibold text-text">
              Juz {parsedJuz}
            </h1>
            <p className="truncate text-[11px] text-text-muted">
              {juzMeta.startSurahName} {juzMeta.startAyah} – {juzMeta.endSurahName}{' '}
              {juzMeta.endAyah}
            </p>
          </div>

          <IconButton
            label="Pengaturan tampilan baca"
            icon={<Settings2 className="h-5 w-5" />}
            onClick={() => setIsSettingsOpen(true)}
          />
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-4 pt-4">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full rounded-2xl" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="p-5 space-y-3">
                <Skeleton className="h-7 w-full" />
                <Skeleton className="h-7 w-4/5 ml-auto" />
                <Skeleton className="h-4 w-full" />
              </Card>
            ))}
          </div>
        ) : isError || !juzData ? (
          <ErrorState
            title={`Gagal Memuat Juz ${parsedJuz}`}
            description={errorMessage}
            onRetry={handleRetry}
          />
        ) : (
          <div className="space-y-6">
            {juzData.segments.map((segment) => (
              <section
                key={segment.surah.number}
                aria-label={`Surah ${segment.surah.nameLatin}`}
                className="space-y-3"
              >
                {/* Banner Pemisah Nama Surat */}
                <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-[#1F7A4D] via-[#175F3B] to-[#0D3B24] dark:from-[#164A31] dark:via-[#103825] dark:to-[#092116] px-5 py-4 text-center text-white shadow-sm">
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-arab text-2xl font-bold leading-relaxed"
                  >
                    {segment.surah.nameArabic}
                  </div>
                  <div className="text-sm font-semibold">
                    {segment.surah.number}. {segment.surah.nameLatin}
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/80">
                    {segment.surah.translation} · {segment.surah.revelationPlace} ·{' '}
                    {segment.ayahs.length} ayat di Juz {parsedJuz}
                  </div>
                  {segment.showBasmalah && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="mt-3 border-t border-white/15 pt-3 font-arab text-2xl leading-relaxed text-gold"
                    >
                      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                    </p>
                  )}
                </div>

                {/* Daftar Ayat dalam Surat */}
                <div className="space-y-3">
                  {segment.ayahs.map((ayah) => {
                    const bookmarked = isBookmarked(
                      segment.surah.number,
                      ayah.number,
                    )
                    const key = `${segment.surah.number}:${ayah.number}`
                    const isMarked = markedKey === key

                    return (
                      <Card
                        key={key}
                        className="p-4 sm:p-5 transition-colors"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary-ink">
                            {segment.surah.number}:{ayah.number}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkLastRead(
                                  segment.surah.number,
                                  ayah.number,
                                )
                              }
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                                isMarked
                                  ? 'bg-primary text-primary-fg'
                                  : 'bg-bg text-text-muted hover:text-text border border-border',
                              )}
                            >
                              {isMarked && <Check size={12} />}
                              <span>
                                {isMarked ? 'Terakhir dibaca' : 'Tandai baca'}
                              </span>
                            </button>

                            <IconButton
                              label={
                                bookmarked
                                  ? `Hapus bookmark ${key}`
                                  : `Bookmark ${key}`
                              }
                              icon={
                                <Bookmark
                                  className={cn(
                                    'h-4 w-4 transition-colors',
                                    bookmarked
                                      ? 'fill-gold text-gold'
                                      : 'text-text-muted hover:text-text',
                                  )}
                                />
                              }
                              onClick={() =>
                                void toggleBookmark(
                                  segment.surah.number,
                                  ayah.number,
                                )
                              }
                            />
                          </div>
                        </div>

                        <div
                          dir="rtl"
                          lang="ar"
                          className={cn(
                            'w-full text-right font-arab text-text',
                            arabSizeClass,
                          )}
                        >
                          {settings.showTajwid
                            ? parseTajwidSegments(ayah.arabicText).map(
                                (seg, idx) =>
                                  seg.rule ? (
                                    <span
                                      key={idx}
                                      className={
                                        TAJWID_RULE_MAP[seg.rule].textClass
                                      }
                                    >
                                      {seg.text}
                                    </span>
                                  ) : (
                                    <Fragment key={idx}>{seg.text}</Fragment>
                                  ),
                              )
                            : ayah.arabicText}
                        </div>

                        {settings.showTransliteration && ayah.latinText && (
                          <p className="mt-3 text-sm italic leading-relaxed text-primary-ink/90">
                            {ayah.latinText}
                          </p>
                        )}

                        {settings.showTranslation && ayah.translationText && (
                          <p className="mt-2.5 border-t border-border/60 pt-2.5 text-[15px] leading-relaxed text-text-muted">
                            {ayah.translationText}
                          </p>
                        )}
                      </Card>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Navigasi Juz Sebelumnya / Berikutnya */}
        <nav
          aria-label="Navigasi Juz"
          className="mt-6 flex items-center justify-between gap-3"
        >
          <button
            type="button"
            disabled={parsedJuz <= 1}
            onClick={() => goToJuz(parsedJuz - 1)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-text transition-colors hover:border-primary/40 hover:bg-surface-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
            <span>Juz Sebelumnya</span>
          </button>

          <span className="shrink-0 text-xs font-semibold tabular-nums text-text-muted">
            {parsedJuz} / 30
          </span>

          <button
            type="button"
            disabled={parsedJuz >= 30}
            onClick={() => goToJuz(parsedJuz + 1)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-fg transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Juz Berikutnya</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      </main>

      {/* Bubble Panah Kembali ke Atas (di bawah header) */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Kembali ke atas"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        className={cn(
          'fixed top-16 left-1/2 -translate-x-1/2 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-transparent border border-primary/45 text-primary backdrop-blur-xs hover:bg-primary/10 active:scale-95 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer',
          showScrollTop
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-90 -translate-y-2 pointer-events-none',
        )}
      >
        <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
      </button>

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
