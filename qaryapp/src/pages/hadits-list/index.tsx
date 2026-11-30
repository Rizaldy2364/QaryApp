import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BookOpen, ChevronRight, ScrollText, Search } from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { SearchField } from '../../components/ui/SearchField'
import { Skeleton } from '../../components/feedback/Skeleton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { ErrorState } from '../../components/feedback/ErrorState'
import { OfflineBanner } from '../../components/feedback/OfflineBanner'
import {
  getHaditsArbainList,
  getLastReadHadits,
  matchHadits,
} from '../../features/hadits/api'
import { usePageTitle } from '../../lib/usePageTitle'
import { cn } from '../../lib/utils'
import type { HaditsArbainItem } from '../../features/hadits/types'

function SoftOctagonBadge({ number }: { number: number }) {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className="h-10 w-10 text-primary/25 dark:text-primary/35"
        fill="none"
      >
        <rect
          x="6.5"
          y="6.5"
          width="27"
          height="27"
          rx="4"
          className="fill-primary/10 dark:fill-primary/15"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <rect
          x="6.5"
          y="6.5"
          width="27"
          height="27"
          rx="4"
          transform="rotate(45 20 20)"
          className="fill-primary/10 dark:fill-primary/15"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums text-primary-ink dark:text-primary">
        {number}
      </span>
    </div>
  )
}

export default function HaditsListPage() {
  usePageTitle("Hadits Arba'in")
  const uid = useId().replace(/:/g, '')
  const patternId = `hadits-hero-geo-${uid}`

  const [items, setItems] = useState<HaditsArbainItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isStaleCache, setIsStaleCache] = useState(false)
  const [lastRead] = useState(() => getLastReadHadits())

  useEffect(() => {
    let ignore = false
    getHaditsArbainList()
      .then((res) => {
        if (!ignore) {
          setItems(res.items)
          setIsStaleCache(res.isStale && !navigator.onLine)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setIsError(true)
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar Hadits Arba'in",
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
    getHaditsArbainList()
      .then((res) => {
        setItems(res.items)
        setIsStaleCache(res.isStale && !navigator.onLine)
        setIsLoading(false)
      })
      .catch((err) => {
        setIsError(true)
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar Hadits Arba'in",
        )
        setIsLoading(false)
      })
  }

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items
    return items.filter((item) => matchHadits(item, searchQuery))
  }, [items, searchQuery])

  const continueTarget = useMemo(() => {
    if (lastRead) return lastRead
    const first = items[0]
    if (first) return { number: first.number, title: first.title }
    return null
  }, [lastRead, items])

  return (
    <div className="min-h-screen pb-12">
      <Header
        title="Hadits Arba'in"
        subtitle="42 Hadits · Imam Nawawi"
        showBack={true}
      />

      <main className="mx-auto max-w-[720px] px-4 pt-3 space-y-4">
        {isStaleCache && <OfflineBanner />}

        {/* Hero Card Kitab (Lembut & Ringan) */}
        <section
          aria-label="Kitab Al-Arba'in An-Nawawiyah"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1F7A4D] via-[#18643E] to-[#114A2E] p-5 text-white shadow-xs dark:from-[#164E33] dark:via-[#113D28] dark:to-[#0C2B1C]"
        >
          {/* Motif Geometris Tipis (opacity-10) */}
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

          {/* Watermark Ilustrasi Kitab Terbuka Halus di Sisi Kanan */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 96"
            className="pointer-events-none absolute -right-2 -bottom-2 h-28 w-32 text-white/12"
            fill="none"
          >
            <path
              d="M14 22C14 18.7 16.7 16 20 16H52C56.4 16 60 19.6 60 24V78C60 74.7 57.3 72 54 72H20C16.7 72 14 69.3 14 66V22Z"
              fill="currentColor"
            />
            <path
              d="M106 22C106 18.7 103.3 16 100 16H68C63.6 16 60 19.6 60 24V78C60 74.7 62.7 72 66 72H100C103.3 72 106 69.3 106 66V22Z"
              fill="currentColor"
              fillOpacity="0.8"
            />
            <path
              d="M26 30H48M26 40H48M26 50H42"
              stroke="#0D3B24"
              strokeOpacity="0.35"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M72 30H94M72 40H94M78 50H94"
              stroke="#0D3B24"
              strokeOpacity="0.35"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center rounded-full border border-[#E0B863]/35 bg-[#E0B863]/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F6DFA4]">
              KITAB PILIHAN · IMAM NAWAWI
            </span>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Al-Arba&apos;in An-Nawawiyah
              </h2>
              <p className="mt-0.5 text-xs text-white/80">
                42 Hadits Pokok Ajaran Islam
              </p>
            </div>

            {continueTarget && (
              <div className="pt-0.5">
                <Link
                  to={`/hadits/${continueTarget.number}`}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <BookOpen size={13} className="shrink-0 text-[#F6DFA4]" />
                  <span className="truncate">
                    {lastRead ? 'Lanjutkan' : 'Mulai'}: Hadits #{continueTarget.number} ·{' '}
                    {continueTarget.title}
                  </span>
                  <ChevronRight size={14} className="shrink-0" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Pencarian Cepat */}
        <SearchField
          label="Cari hadits berdasarkan nomor, judul, atau terjemahan"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nomor, judul, atau isi hadits..."
        />

        {/* Label Seksi */}
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            DAFTAR HADITS
          </h3>
          {!isLoading && !isError && (
            <span className="text-[11px] text-text-muted">
              {filteredItems.length} hadits
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 rounded-2xl border border-black/5 bg-surface p-4 shadow-2xs dark:border-white/10"
              >
                <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Gagal Memuat Hadits"
            description={
              errorMessage || "Terjadi kesalahan saat memuat Hadits Arba'in."
            }
            onRetry={handleRetry}
          />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={<Search size={32} strokeWidth={1.75} />}
            title="Hadits Tidak Ditemukan"
            description={`Tidak ada hadits yang cocok dengan "${searchQuery}".`}
          />
        ) : (
          <div className="space-y-2.5" role="list" aria-label="Daftar 42 Hadits Arba'in">
            {filteredItems.map((item) => {
              const isLastRead = lastRead?.number === item.number
              return (
                <Link
                  key={item.number}
                  to={`/hadits/${item.number}`}
                  role="listitem"
                  className={cn(
                    'flex items-center gap-3.5 rounded-2xl border border-black/5 p-3.5 shadow-2xs transition-all hover:border-primary/30 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-white/10',
                    isLastRead
                      ? 'bg-primary-soft/25 dark:bg-primary/10'
                      : 'bg-surface hover:bg-surface-elevated',
                  )}
                >
                  <SoftOctagonBadge number={item.number} />

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[15px] font-semibold text-text">
                      {item.title}
                    </h2>
                    {item.translation && (
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-text-muted">
                        {item.translation}
                      </p>
                    )}
                  </div>

                  <ChevronRight size={17} className="shrink-0 text-text-muted/80" />
                </Link>
              )
            })}
          </div>
        )}

        {!isLoading && !isError && items.length > 0 && (
          <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-text-muted">
            <ScrollText size={14} className="text-primary shrink-0" />
            <span>Kitab Al-Arba&apos;in An-Nawawiyah</span>
          </div>
        )}
      </main>
    </div>
  )
}
