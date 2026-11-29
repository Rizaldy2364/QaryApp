import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import { getMushafPageByVerseKey, getSurahList } from '../api'
import { matchSurah } from '../lib/search'
import { getAllMushafPagesMeta, TOTAL_MUSHAF_PAGES } from '../mushaf'
import { cn } from '../../../lib/utils'
import type { Surah } from '../types'

type GoToTab = 'ayat' | 'halaman'

interface MushafGoToModalProps {
  isOpen: boolean
  currentPage: number
  onClose: () => void
  onNavigatePage: (pageNumber: number) => void
}

export function MushafGoToModal({
  isOpen,
  currentPage,
  onClose,
  onNavigatePage,
}: MushafGoToModalProps) {
  if (!isOpen) return null
  return (
    <MushafGoToModalContent
      key={currentPage}
      currentPage={currentPage}
      onClose={onClose}
      onNavigatePage={onNavigatePage}
    />
  )
}

function MushafGoToModalContent({
  currentPage,
  onClose,
  onNavigatePage,
}: Omit<MushafGoToModalProps, 'isOpen'>) {
  const [activeTab, setActiveTab] = useState<GoToTab>('ayat')
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [surahQuery, setSurahQuery] = useState('')
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null)
  const [isSurahDropdownOpen, setIsSurahDropdownOpen] = useState(false)
  const [ayahInput, setAyahInput] = useState('1')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [selectedPage, setSelectedPage] = useState(currentPage)
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false)

  const pageListRef = useRef<HTMLDivElement | null>(null)
  const allPagesMeta = useMemo(() => getAllMushafPagesMeta(), [])

  // Muat daftar 114 surah saat modal dibuka
  useEffect(() => {
    let ignore = false
    getSurahList()
      .then((res) => {
        if (!ignore) setSurahs(res.surahs)
      })
      .catch(() => {
        // Abaikan jika gagal memuat
      })
    return () => {
      ignore = true
    }
  }, [])

  // Tutup dengan Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // Gulir otomatis ke halaman terpilih saat dropdown Halaman dibuka
  useEffect(() => {
    if (!isPageDropdownOpen || !pageListRef.current) return
    const activeEl = pageListRef.current.querySelector<HTMLElement>(
      `[data-page="${selectedPage}"]`,
    )
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [isPageDropdownOpen, selectedPage])

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim()
    if (!q) return surahs
    return surahs.filter((s) => matchSurah(s, q))
  }, [surahs, surahQuery])

  const parsedAyah = useMemo(() => {
    const num = Number(ayahInput)
    if (!Number.isFinite(num) || num < 1) return 1
    if (selectedSurah && num > selectedSurah.totalAyahs) {
      return selectedSurah.totalAyahs
    }
    return Math.floor(num)
  }, [ayahInput, selectedSurah])

  const handleSelectSurah = (surah: Surah) => {
    setSelectedSurah(surah)
    setSurahQuery(`${surah.number}. ${surah.nameLatin}`)
    setIsSurahDropdownOpen(false)
    setAyahInput((prev) => {
      const n = Number(prev)
      if (!Number.isFinite(n) || n < 1) return '1'
      if (n > surah.totalAyahs) return String(surah.totalAyahs)
      return String(Math.floor(n))
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return

    if (activeTab === 'halaman') {
      const clamped = Math.max(1, Math.min(TOTAL_MUSHAF_PAGES, selectedPage))
      onNavigatePage(clamped)
      onClose()
      return
    }

    if (!selectedSurah) return
    setIsSubmitting(true)
    try {
      const pageNumber = await getMushafPageByVerseKey(
        selectedSurah.number,
        parsedAyah,
      )
      onNavigatePage(pageNumber)
      onClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mushaf-goto-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-14 backdrop-blur-[2px] sm:items-center sm:pt-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-xl"
      >
        <h2
          id="mushaf-goto-title"
          className="text-center text-base font-bold text-text"
        >
          Pergi Ke
        </h2>

        {/* Segmented Control Kapsul: Ayat & Halaman */}
        <div
          role="tablist"
          aria-label="Mode navigasi cepat"
          className="mt-3.5 grid grid-cols-2 rounded-full border border-border bg-surface-elevated p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ayat'}
            onClick={() => {
              setActiveTab('ayat')
              setIsPageDropdownOpen(false)
            }}
            className={cn(
              'rounded-full py-1.5 text-xs font-semibold transition-all cursor-pointer',
              activeTab === 'ayat'
                ? 'bg-primary text-primary-fg shadow-xs'
                : 'text-text-muted hover:text-text',
            )}
          >
            Ayat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'halaman'}
            onClick={() => {
              setActiveTab('halaman')
              setIsSurahDropdownOpen(false)
            }}
            className={cn(
              'rounded-full py-1.5 text-xs font-semibold transition-all cursor-pointer',
              activeTab === 'halaman'
                ? 'bg-primary text-primary-fg shadow-xs'
                : 'text-text-muted hover:text-text',
            )}
          >
            Halaman
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {activeTab === 'ayat' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_92px] gap-2.5 sm:grid-cols-[1fr_104px]">
                {/* Kolom Kiri: Input Surat */}
                <div>
                  <label
                    htmlFor="goto-surah-input"
                    className="mb-1.5 block text-xs font-semibold text-text"
                  >
                    Surat
                  </label>
                  <input
                    id="goto-surah-input"
                    type="text"
                    autoFocus
                    autoComplete="off"
                    value={surahQuery}
                    onChange={(e) => {
                      const val = e.target.value
                      setSurahQuery(val)
                      setSelectedSurah(null)
                      setIsSurahDropdownOpen(val.trim().length > 0)
                    }}
                    placeholder="Cari surat..."
                    className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                {/* Kolom Kanan: Input Ayat */}
                <div>
                  <label
                    htmlFor="goto-ayah-input"
                    className="mb-1.5 block text-xs font-semibold text-text"
                  >
                    Ayat
                  </label>
                  <input
                    id="goto-ayah-input"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={selectedSurah?.totalAyahs ?? 286}
                    value={ayahInput}
                    onChange={(e) => {
                      const raw = e.target.value
                      if (raw === '') {
                        setAyahInput('')
                        return
                      }
                      const num = Number(raw)
                      if (!Number.isFinite(num)) return
                      if (selectedSurah && num > selectedSurah.totalAyahs) {
                        setAyahInput(String(selectedSurah.totalAyahs))
                        return
                      }
                      setAyahInput(raw)
                    }}
                    onBlur={() => {
                      const num = Number(ayahInput)
                      if (!Number.isFinite(num) || num < 1) {
                        setAyahInput('1')
                      } else if (
                        selectedSurah &&
                        num > selectedSurah.totalAyahs
                      ) {
                        setAyahInput(String(selectedSurah.totalAyahs))
                      } else {
                        setAyahInput(String(Math.floor(num)))
                      }
                    }}
                    className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  {selectedSurah && (
                    <p className="mt-1 text-[10px] text-text-muted">
                      Maks. {selectedSurah.totalAyahs}
                    </p>
                  )}
                </div>
              </div>

              {/* Daftar Saran Surat (di dalam aliran layout dengan animasi smooth, hanya tampil saat mengetik) */}
              {(() => {
                const showSurahDropdown =
                  isSurahDropdownOpen && surahQuery.trim().length > 0
                return (
                  <div
                    role="listbox"
                    aria-label="Saran nama surat"
                    aria-hidden={!showSurahDropdown}
                    className={cn(
                      'overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface-elevated shadow-sm transition-all duration-200 origin-top',
                      showSurahDropdown
                        ? 'mt-1.5 max-h-48 p-1 opacity-100 scale-y-100'
                        : 'pointer-events-none mt-0 max-h-0 border-transparent p-0 opacity-0 scale-y-95',
                    )}
                  >
                    {filteredSurahs.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-text-muted">
                        Surat tidak ditemukan
                      </div>
                    ) : (
                      filteredSurahs.map((surah) => {
                        const isSelected = selectedSurah?.number === surah.number
                        return (
                          <button
                            key={surah.number}
                            type="button"
                            role="option"
                            tabIndex={showSurahDropdown ? 0 : -1}
                            aria-selected={isSelected}
                            onClick={() => handleSelectSurah(surah)}
                            className={cn(
                              'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                              isSelected
                                ? 'bg-primary-soft/75 font-semibold text-primary-ink dark:bg-primary/25 dark:text-primary'
                                : 'text-text hover:bg-primary-soft/50',
                            )}
                          >
                            <span className="truncate font-semibold">
                              {surah.number}. {surah.nameLatin}
                            </span>
                            <span className="shrink-0 text-[11px] text-text-muted">
                              {surah.totalAyahs} ayat
                            </span>
                          </button>
                        )
                      })
                    )}
                  </div>
                )
              })()}
            </div>
          ) : (
            <div className="relative">
              <span className="mb-1.5 block text-xs font-semibold text-text">
                Halaman
              </span>
              <button
                type="button"
                aria-expanded={isPageDropdownOpen}
                onClick={() => setIsPageDropdownOpen((prev) => !prev)}
                className="flex h-11 w-full items-center justify-between rounded-xl border border-border bg-bg px-3.5 text-sm font-semibold text-text transition-colors hover:border-primary/45 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
              >
                <span>Halaman {selectedPage}</span>
                <ChevronDown
                  size={18}
                  className={cn(
                    'text-text-muted transition-transform duration-200',
                    isPageDropdownOpen && 'rotate-180 text-primary',
                  )}
                />
              </button>

              {/* Dropdown Scrollable 1-604 dengan Transisi Smooth */}
              <div
                ref={pageListRef}
                role="listbox"
                aria-label="Pilih halaman 1 sampai 604"
                className={cn(
                  'mt-1.5 overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface-elevated p-1 shadow-md transition-all duration-200 origin-top',
                  isPageDropdownOpen
                    ? 'max-h-56 opacity-100 scale-y-100'
                    : 'pointer-events-none max-h-0 border-transparent p-0 opacity-0 scale-y-95',
                )}
              >
                {allPagesMeta.map((page) => {
                  const isSelected = page.pageNumber === selectedPage
                  return (
                    <button
                      key={page.pageNumber}
                      type="button"
                      data-page={page.pageNumber}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedPage(page.pageNumber)
                        setIsPageDropdownOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-primary-soft/75 font-semibold text-primary-ink dark:bg-primary/25 dark:text-primary'
                          : 'text-text hover:bg-primary-soft/40',
                      )}
                    >
                      <span>Halaman {page.pageNumber}</span>
                      <span className="truncate text-[11px] text-text-muted">
                        {page.surahName} · Juz {page.juzNumber}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Tombol Batal & OK */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 items-center justify-center rounded-xl border border-border bg-surface text-sm font-semibold text-text transition-colors hover:bg-surface-elevated cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={(activeTab === 'ayat' && !selectedSurah) || isSubmitting}
              className="flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-fg transition-opacity hover:opacity-95 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Memuat...' : 'OK'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
