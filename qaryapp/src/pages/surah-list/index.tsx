import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { BookOpen, ChevronRight, Play, Search } from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { LastReadBackdrop } from '../../components/ui/LastReadBackdrop'
import { Tabs } from '../../components/ui/Tabs'
import { SearchField } from '../../components/ui/SearchField'
import { Card } from '../../components/ui/Card'
import { Skeleton } from '../../components/feedback/Skeleton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { OfflineBanner } from '../../components/feedback/OfflineBanner'
import { getSurahList } from '../../features/quran/api'
import { matchSurah } from '../../features/quran/lib/search'
import { RubElHizbBadge } from '../../features/quran/RubElHizbBadge'
import {
  getAllMushafPagesMeta,
  getSurahNameByNumber,
  JUZ_LIST,
  TOTAL_MUSHAF_PAGES,
} from '../../features/quran/mushaf'
import { getLastRead } from '../../lib/storage'
import { usePageTitle } from '../../lib/usePageTitle'
import type { Surah } from '../../features/quran/types'

type QuranTab = 'surah' | 'juz' | 'page'

const PAGE_BATCH_SIZE = 60

export default function SurahListPage() {
  usePageTitle("Al-Qur'an")
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTab = ((): QuranTab => {
    const t = searchParams.get('tab')
    if (t === 'juz' || t === 'page') return t
    return 'surah'
  })()

  const [activeTab, setActiveTab] = useState<QuranTab>(initialTab)
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [visiblePageCount, setVisiblePageCount] = useState(PAGE_BATCH_SIZE)
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isStaleCache, setIsStaleCache] = useState(false)

  const lastRead = useMemo(() => getLastRead(), [])
  const allPagesMeta = useMemo(() => getAllMushafPagesMeta(), [])

  const handleTabChange = (tabId: string) => {
    const next: QuranTab =
      tabId === 'juz' || tabId === 'page' ? tabId : 'surah'
    setActiveTab(next)
    setSearchParams({ tab: next }, { replace: true })
  }

  useEffect(() => {
    let ignore = false
    getSurahList()
      .then((result) => {
        if (!ignore) {
          setSurahs(result.surahs)
          setIsStaleCache(result.isStale && !navigator.onLine)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setIsError(true)
          setErrorMessage(
            err instanceof Error ? err.message : 'Gagal memuat daftar surah',
          )
          setIsLoading(false)
        }
      })
    return () => {
      ignore = true
    }
  }, [])

  const handleRetry = () => {
    setIsLoading(true)
    setIsError(false)
    getSurahList()
      .then((result) => {
        setSurahs(result.surahs)
        setIsStaleCache(result.isStale && !navigator.onLine)
        setIsLoading(false)
      })
      .catch((err) => {
        setIsError(true)
        setErrorMessage(
          err instanceof Error ? err.message : 'Gagal memuat daftar surah',
        )
        setIsLoading(false)
      })
  }

  const filteredSurahs = useMemo(() => {
    if (!searchQuery.trim()) return surahs
    return surahs.filter((s) => matchSurah(s, searchQuery))
  }, [surahs, searchQuery])

  const filteredJuz = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return JUZ_LIST
    return JUZ_LIST.filter(
      (j) =>
        `juz ${j.juzNumber}`.includes(q) ||
        String(j.juzNumber) === q ||
        j.startSurahName.toLowerCase().includes(q) ||
        j.endSurahName.toLowerCase().includes(q),
    )
  }, [searchQuery])

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return allPagesMeta
    return allPagesMeta.filter(
      (p) =>
        String(p.pageNumber).includes(q) ||
        `halaman ${p.pageNumber}`.includes(q) ||
        `juz ${p.juzNumber}`.includes(q) ||
        p.surahName.toLowerCase().includes(q),
    )
  }, [allPagesMeta, searchQuery])

  const displayedPages = useMemo(() => {
    if (searchQuery.trim()) return filteredPages
    return filteredPages.slice(0, visiblePageCount)
  }, [filteredPages, searchQuery, visiblePageCount])

  const lastReadSurahName = lastRead
    ? surahs.find((s) => s.number === lastRead.surahNumber)?.nameLatin ||
      getSurahNameByNumber(lastRead.surahNumber)
    : null

  const lastReadHref = lastRead
    ? lastRead.pageNumber
      ? `/quran/page/${lastRead.pageNumber}`
      : `/quran/${lastRead.surahNumber}?ayat=${lastRead.ayahNumber}`
    : '/quran/1'

  return (
    <div className="min-h-screen pb-14">
      <div className="w-full border-b border-border bg-transparent">
        <Header title="Al-Qur'an" subtitle="Mushaf & Terjemahan" showBack={true} />
        <div className="mx-auto max-w-[720px]">
          <Tabs
            tabs={[
              { id: 'surah', label: 'Surat' },
              { id: 'juz', label: 'Juz' },
              { id: 'page', label: 'Page' },
            ]}
            activeTab={activeTab}
            onChange={handleTabChange}
            className="border-b-0 bg-transparent"
          />
        </div>
      </div>

      <main className="mx-auto max-w-[720px] px-4 pt-4">
        {isStaleCache && (
          <div className="mb-4">
            <OfflineBanner />
          </div>
        )}

        {/* Kartu Terakhir Dibaca (Last Read) */}
        <section aria-label="Terakhir Dibaca" className="mb-5">
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 p-5 text-white shadow-md">
            <LastReadBackdrop />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85">
                  <BookOpen size={14} className="text-gold shrink-0" />
                  <span>Terakhir Dibaca</span>
                </div>

                <h2 className="mt-2 truncate text-lg font-bold tracking-tight text-white">
                  {lastRead
                    ? lastRead.pageNumber
                      ? `Halaman ${lastRead.pageNumber}`
                      : lastReadSurahName
                    : 'Al-Fatihah'}
                </h2>
                <p className="mt-0.5 truncate text-xs text-white/80">
                  {lastRead
                    ? lastRead.pageNumber
                      ? `${lastReadSurahName} · Ayat ${lastRead.ayahNumber}`
                      : `Ayat ${lastRead.ayahNumber}`
                    : 'Mulai baca dari Surah pembuka'}
                </p>

                <Link
                  to={lastReadHref}
                  className="mt-3.5 inline-flex items-center gap-1 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-[#1A1C1A] shadow-sm transition-transform hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Lanjut Baca</span>
                  <ChevronRight size={14} />
                </Link>
              </div>

              {/* Ilustrasi SVG Mushaf di sisi kanan dengan glassmorphism */}
              <div
                aria-hidden="true"
                className="shrink-0 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur-md"
              >
                <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none">
                  <path
                    d="M10 16C10 13.7909 11.7909 12 14 12H28C30.2091 12 32 13.7909 32 16V50C32 48.3431 30.6569 47 29 47H14C11.7909 47 10 45.2091 10 43V16Z"
                    fill="#F7F5EC"
                    fillOpacity="0.92"
                  />
                  <path
                    d="M54 16C54 13.7909 52.2091 12 50 12H36C33.7909 12 32 13.7909 32 16V50C32 48.3431 33.3431 47 35 47H50C52.2091 47 54 45.2091 54 43V16Z"
                    fill="#E8E4D3"
                    fillOpacity="0.92"
                  />
                  <path d="M16 21H26M16 27H26M16 33H24" stroke="#1F7A4D" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M38 21H48M38 27H48M40 33H48" stroke="#1F7A4D" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="32" cy="14" r="3" fill="#E0B863" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* Pencarian */}
        <div className="mb-4">
          <SearchField
            label={
              activeTab === 'surah'
                ? 'Cari surah berdasarkan nama Latin, arti, atau nomor'
                : activeTab === 'juz'
                  ? 'Cari juz atau nama surah'
                  : 'Cari nomor halaman, juz, atau surah'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'surah'
                ? 'Cari surat atau nomor...'
                : activeTab === 'juz'
                  ? 'Cari juz (1-30) atau surat...'
                  : 'Cari halaman (1-604) atau surat...'
            }
          />
        </div>

        {/* Konten Tab */}
        <div key={activeTab} className="animate-tab-enter">
          {activeTab === 'surah' && (
            <>
              {isLoading ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Card key={i} className="flex items-center gap-3.5 rounded-2xl p-3.5">
                      <Skeleton className="h-10 w-10 rounded-xl" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                      <Skeleton className="h-9 w-9 rounded-full" />
                    </Card>
                  ))}
                </div>
              ) : isError ? (
                <ErrorState
                  title="Tidak Dapat Memuat Surah"
                  description={errorMessage || 'Terjadi kesalahan saat memuat daftar surah.'}
                  onRetry={handleRetry}
                />
              ) : filteredSurahs.length === 0 ? (
                <EmptyState
                  icon={<Search size={32} strokeWidth={1.75} />}
                  title="Surah Tidak Ditemukan"
                  description={`Tidak ada surah yang cocok dengan pencarian "${searchQuery}".`}
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredSurahs.map((surah) => (
                    <Link
                      key={surah.number}
                      to={`/quran/${surah.number}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-border bg-surface px-3.5 py-3 shadow-xs transition-all hover:border-primary/40 hover:bg-surface-elevated active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <RubElHizbBadge label={surah.number} />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[15px] font-semibold text-text">
                            {surah.nameLatin}
                          </span>
                          <span
                            dir="rtl"
                            lang="ar"
                            className="shrink-0 font-arab text-xl text-text leading-none"
                          >
                            {surah.nameArabic}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-text-muted">
                          {surah.translation} · {surah.totalAyahs} ayat · {surah.revelationPlace}
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink transition-colors group-hover:bg-primary group-hover:text-primary-fg"
                      >
                        <Play size={14} className="ml-0.5 fill-current" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'juz' && (
            <>
              {filteredJuz.length === 0 ? (
                <EmptyState
                  icon={<Search size={32} strokeWidth={1.75} />}
                  title="Juz Tidak Ditemukan"
                  description={`Tidak ada juz yang cocok dengan "${searchQuery}".`}
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredJuz.map((juz) => (
                    <Link
                      key={juz.juzNumber}
                      to={`/quran/juz/${juz.juzNumber}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-border bg-surface px-3.5 py-3 shadow-xs transition-all hover:border-primary/40 hover:bg-surface-elevated active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <RubElHizbBadge label={juz.juzNumber} />

                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold text-text">
                          Juz {juz.juzNumber}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-text-muted">
                          {juz.startSurahName} {juz.startAyah} – {juz.endSurahName} {juz.endAyah} · Hal. {juz.startPage}–{juz.endPage}
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink transition-colors group-hover:bg-primary group-hover:text-primary-fg"
                      >
                        <BookOpen size={15} />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'page' && (
            <>
              {displayedPages.length === 0 ? (
                <EmptyState
                  icon={<Search size={32} strokeWidth={1.75} />}
                  title="Halaman Tidak Ditemukan"
                  description={`Tidak ada halaman yang cocok dengan "${searchQuery}".`}
                />
              ) : (
                <div className="space-y-2.5">
                  {displayedPages.map((page) => (
                    <Link
                      key={page.pageNumber}
                      to={`/quran/page/${page.pageNumber}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-border bg-surface px-3.5 py-3 shadow-xs transition-all hover:border-primary/40 hover:bg-surface-elevated active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <RubElHizbBadge label={page.pageNumber} />

                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold text-text">
                          Halaman {page.pageNumber}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-text-muted">
                          {page.surahName} · Juz {page.juzNumber}
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-ink transition-colors group-hover:bg-primary group-hover:text-primary-fg"
                      >
                        <BookOpen size={15} />
                      </span>
                    </Link>
                  ))}

                  {!searchQuery.trim() && visiblePageCount < filteredPages.length && (
                    <div className="pt-2 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisiblePageCount((prev) =>
                            Math.min(TOTAL_MUSHAF_PAGES, prev + PAGE_BATCH_SIZE),
                          )
                        }
                        className="rounded-full border border-border bg-surface px-5 py-2 text-xs font-semibold text-primary hover:bg-surface-elevated cursor-pointer"
                      >
                        Muat Halaman Berikutnya ({visiblePageCount}/{TOTAL_MUSHAF_PAGES})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
