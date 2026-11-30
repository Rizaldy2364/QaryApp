import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router'
import {
  Pause,
  Play,
  ChevronRight,
} from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { IconButton } from '../../components/ui/IconButton'
import { LibraryMenuGrid } from '../../components/ui/LibraryMenuGrid'
import { Skeleton } from '../../components/feedback/Skeleton'
import { getSurahDetail } from '../../features/quran/api'
import { loadDoaData } from '../../features/doa/api'
import { usePageTitle } from '../../lib/usePageTitle'
import type { Doa } from '../../types'
import featuredData from '../../data/featured.json'
import { ReflectionCardBackground } from './CarouselBackgrounds'
import { getReflectionTheme, type ReflectionTheme } from './reflectionThemes'

export const AUTO_SLIDE_INTERVAL_MS = 5500

export interface CarouselCardItem {
  id: string
  type: 'verse' | 'doa' | 'wisdom'
  badgeLabel: string
  arabicText?: string
  translationText: string
  sourceOrRef: string
  theme: ReflectionTheme
  actionUrl?: string
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function QuranDoaPage() {
  usePageTitle('Pustaka')
  const [cards, setCards] = useState<CarouselCardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(() => !getInitialReducedMotion())
  const [timerResetKey, setTimerResetKey] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialReducedMotion)

  const carouselRef = useRef<HTMLDivElement>(null)
  const activeIndexRef = useRef(0)
  const isHoveredRef = useRef(false)
  const isInteractingTouchRef = useRef(false)
  const isProgrammaticScrollRef = useRef(false)
  const programmaticTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Pantau perubahan preferensi reduced motion
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  // Muat data untuk carousel
  useEffect(() => {
    let ignore = false

    async function fetchFeaturedItems() {
      try {
        const doaPayload = await loadDoaData()
        const doaMap = new Map<string, Doa>()
        for (const item of doaPayload.doa) {
          doaMap.set(String(item.id), item)
        }

        // Ambil ayat yang valid
        const resolvedVerses: CarouselCardItem[] = []
        for (let i = 0; i < featuredData.verses.length; i++) {
          const v = featuredData.verses[i]
          try {
            const detail = await getSurahDetail(v.surah)
            const targetAyah = detail.surah.ayahs?.find((a) => a.number === v.ayah)
            if (targetAyah) {
              const id = `verse-${v.surah}-${v.ayah}`
              resolvedVerses.push({
                id,
                type: 'verse',
                badgeLabel: 'Ayat Pilihan',
                arabicText: targetAyah.arabicText,
                translationText: targetAyah.translationText,
                sourceOrRef: `QS. ${detail.surah.nameLatin}: ${targetAyah.number}`,
                theme: getReflectionTheme(id),
                actionUrl: `/quran/${v.surah}?ayat=${v.ayah}`,
              })
            }
          } catch {
            // Abaikan ayat yang gagal dimuat dari cache/network
          }
        }

        // Ambil doa
        const resolvedDoas: CarouselCardItem[] = []
        for (let i = 0; i < featuredData.doas.length; i++) {
          const dId = featuredData.doas[i]
          const d = doaMap.get(dId)
          if (d) {
            const doaId = String(d.id)
            resolvedDoas.push({
              id: doaId,
              type: 'doa',
              badgeLabel: 'Doa Pilihan',
              arabicText: d.arabic,
              translationText: d.translation,
              sourceOrRef: d.title,
              theme: getReflectionTheme(doaId),
              actionUrl: `/doa/${doaId}`,
            })
          }
        }

        // Ambil kata mutiara / hikmah (fawaid)
        const resolvedWisdom: CarouselCardItem[] = []
        for (let i = 0; i < featuredData.wordsOfWisdom.length; i++) {
          const wId = featuredData.wordsOfWisdom[i]
          const d = doaMap.get(wId)
          if (d && d.fawaid) {
            const id = `wisdom-${d.id}`
            resolvedWisdom.push({
              id,
              type: 'wisdom',
              badgeLabel: 'Untaian Faidah',
              translationText: d.fawaid,
              sourceOrRef: `Faidah ${d.title}`,
              theme: getReflectionTheme(id),
              actionUrl: `/doa/${d.id}`,
            })
          }
        }

        // Interleave urutan: Ayat, Doa, Faidah, Ayat, Doa, Faidah...
        const interleaved: CarouselCardItem[] = []
        const maxLen = Math.max(
          resolvedVerses.length,
          resolvedDoas.length,
          resolvedWisdom.length,
        )

        for (let i = 0; i < maxLen; i++) {
          if (i < resolvedVerses.length) interleaved.push(resolvedVerses[i])
          if (i < resolvedDoas.length) interleaved.push(resolvedDoas[i])
          if (i < resolvedWisdom.length) interleaved.push(resolvedWisdom[i])
        }

        if (!ignore) {
          setCards(interleaved)
          setLoading(false)
        }
      } catch {
        if (!ignore) {
          setCards([])
          setLoading(false)
        }
      }
    }

    fetchFeaturedItems()

    return () => {
      ignore = true
    }
  }, [])

  // Fungsi scroll ke kartu tertentu
  const scrollToIndex = useCallback((index: number, resetTimer = false) => {
    activeIndexRef.current = index
    setActiveIndex(index)

    if (resetTimer) {
      setTimerResetKey((k) => k + 1)
    }

    const container = carouselRef.current
    if (!container) return
    const cardEl = container.children[index] as HTMLElement | undefined
    if (cardEl) {
      isProgrammaticScrollRef.current = true
      if (programmaticTimeoutRef.current) {
        clearTimeout(programmaticTimeoutRef.current)
      }
      programmaticTimeoutRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false
      }, 650)

      if (typeof container.scrollTo === 'function') {
        container.scrollTo({
          left: Math.max(0, cardEl.offsetLeft - 16),
          behavior: 'smooth',
        })
      }
    }
  }, [])

  // Bersihkan timeout scroll terprogram saat unmount
  useEffect(() => {
    return () => {
      if (programmaticTimeoutRef.current) {
        clearTimeout(programmaticTimeoutRef.current)
      }
    }
  }, [])

  // Auto-slide setiap 5.5 detik saat mode Play aktif
  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    if (loading || cards.length <= 1 || !isPlaying || prefersReducedMotion) {
      return
    }

    timerRef.current = setInterval(() => {
      if (
        isHoveredRef.current ||
        isInteractingTouchRef.current ||
        document.hidden
      ) {
        return
      }

      const next = (activeIndexRef.current + 1) % cards.length
      scrollToIndex(next)
    }, AUTO_SLIDE_INTERVAL_MS)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [cards.length, isPlaying, loading, prefersReducedMotion, scrollToIndex, timerResetKey])

  // Sinkronisasi index aktif saat scroll manual & reset timer interval
  const handleScroll = () => {
    if (isProgrammaticScrollRef.current) return
    if (!carouselRef.current || cards.length === 0) return
    const container = carouselRef.current
    const scrollLeft = container.scrollLeft
    let closestIdx = 0
    let minDiff = Infinity

    for (let i = 0; i < container.children.length; i++) {
      const el = container.children[i] as HTMLElement
      const diff = Math.abs(el.offsetLeft - 16 - scrollLeft)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = i
      }
    }

    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx
      setActiveIndex(closestIdx)
      setTimerResetKey((k) => k + 1)
    }
  }

  return (
    <div className="pb-24 lg:pb-8">
      <Header
        title="Pustaka"
        subtitle="Baca, renungkan, dan amalkan"
      />

      <div className="mx-auto max-w-[720px] px-4 pt-4">
        {/* Seksi Renungan Hari Ini / Carousel */}
        {loading ? (
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-6 w-12" />
            </div>
            <Skeleton className="h-[234px] w-full rounded-2xl" />
          </div>
        ) : cards.length > 0 ? (
          <section
            aria-roledescription="carousel"
            aria-label="Renungan Hari Ini"
            className="mb-8"
            onMouseEnter={() => {
              isHoveredRef.current = true
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false
            }}
            onTouchStart={() => {
              isInteractingTouchRef.current = true
            }}
            onTouchEnd={() => {
              isInteractingTouchRef.current = false
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
                Renungan hari ini
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted" data-testid="carousel-counter">
                  {activeIndex + 1}/{cards.length}
                </span>
                <IconButton
                  label={isPlaying ? 'Jeda carousel otomatis' : 'Putar carousel otomatis'}
                  icon={
                    isPlaying ? (
                      <Pause className="h-4 w-4 text-text" />
                    ) : (
                      <Play className="h-4 w-4 text-text" />
                    )
                  }
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="h-8 w-8 min-h-[44px] min-w-[44px] rounded-full"
                />
              </div>
            </div>

            {/* Scroll-snap container */}
            <div
              ref={carouselRef}
              onScroll={handleScroll}
              className="flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-2"
              tabIndex={0}
              aria-live="polite"
            >
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${card.badgeLabel}: slide ${idx + 1} dari ${cards.length}`}
                  className="relative flex h-[234px] w-[calc(100vw-48px)] max-w-[calc(720px-32px)] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl p-5 shadow-xs select-none"
                >
                  {/* Background Visual Tematik + Gradient Overlay */}
                  <ReflectionCardBackground theme={card.theme} />

                  {/* Top Badge */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-block rounded-full border border-white/15 bg-emerald-950/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-[2px] shadow-xs">
                      {card.badgeLabel}
                    </span>
                  </div>

                  {/* Isi Konten */}
                  <div className="relative z-10 mt-2.5 flex flex-1 flex-col justify-between gap-3 text-white">
                    <div className="min-h-0">
                      {card.arabicText ? (
                        <p
                          dir="rtl"
                          className="font-arabic text-right text-base leading-relaxed line-clamp-2 text-art-cream drop-shadow-xs"
                        >
                          {card.arabicText}
                        </p>
                      ) : null}
                      <p
                        className={`mt-1.5 mb-1 leading-relaxed text-art-cream/95 ${
                          card.type === 'wisdom'
                            ? 'italic text-sm line-clamp-4'
                            : 'text-xs line-clamp-3'
                        }`}
                      >
                        &ldquo;{card.translationText}&rdquo;
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-medium text-art-gold drop-shadow-xs truncate max-w-[68%]">
                        {card.sourceOrRef}
                      </span>
                      {card.actionUrl && (
                        <Link
                          to={card.actionUrl}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-white hover:text-art-gold transition-colors"
                        >
                          Lihat detail
                          <ChevronRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Indikator Titik */}
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {cards.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Buka slide ${idx + 1}`}
                  onClick={() => scrollToIndex(idx, true)}
                  className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                    activeIndex === idx
                      ? 'w-6 bg-primary'
                      : 'w-2 bg-border hover:bg-text-muted/40'
                  }`}
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Seksi Jelajahi: 4 Kotak (2x2) Al-Qur'an, Doa, Dzikir, dan Hadits */}
        <section aria-label="Jelajahi Konten" className="mb-6">
          <h2 className="mb-3 text-[13px] leading-5 font-semibold text-text uppercase tracking-wider">
            Jelajahi
          </h2>
          <LibraryMenuGrid />
        </section>
      </div>
    </div>
  )
}
export default QuranDoaPage
