import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { Heart } from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { Card } from '../../components/ui/Card'
import { IconButton } from '../../components/ui/IconButton'
import { Skeleton } from '../../components/feedback/Skeleton'
import { loadDoaData } from '../../features/doa/api'
import { DoaHeaderIllustration } from '../../features/doa/components/DoaHeaderIllustration'
import { useDoaFavorites } from '../../features/doa/useDoaFavorites'
import { useSettings } from '../../features/settings/useSettings'
import { usePageTitle } from '../../lib/usePageTitle'
import NotFoundPage from '../not-found'
import { cn } from '../../lib/utils'
import type { Doa, DoaCategory } from '../../types'

export default function DoaDetailPage() {
  const { doaId } = useParams<{ doaId: string }>()
  const { settings } = useSettings()
  const { isFavorite, toggleFavorite, feedbackMessage } = useDoaFavorites()

  const [doa, setDoa] = useState<Doa | null>(null)
  const [categories, setCategories] = useState<DoaCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  usePageTitle(doa ? doa.title : 'Detail Doa')

  useEffect(() => {
    let ignore = false
    loadDoaData()
      .then((data) => {
        if (!ignore) {
          setCategories(data.categories)
          const found = data.doa.find((d) => String(d.id) === String(doaId))
          if (found) {
            setDoa(found)
          } else {
            setIsError(true)
          }
          setIsLoading(false)
        }
      })
      .catch(() => {
        if (!ignore) {
          setIsError(true)
          setIsLoading(false)
        }
      })
    return () => {
      ignore = true
    }
  }, [doaId])

  const categoryName = useMemo(() => {
    if (!doa) return ''
    const found = categories.find((c) => c.id === doa.categoryId)
    return found ? found.name : doa.categoryId
  }, [doa, categories])

  const arabSizeClass = {
    small: 'text-2xl leading-[2.2]',
    medium: 'text-3xl leading-[2.2]',
    large: 'text-4xl leading-[2.2]',
  }[settings.arabSize]

  const isFav = doa ? isFavorite(doa.id) : false

  return (
    <div className="min-h-screen pb-12">
      {/* Area aria-live untuk notifikasi pembaca layar */}
      <div className="sr-only" role="status" aria-live="polite">
        {feedbackMessage}
      </div>

      <Header
        title={doa ? doa.title : 'Detail Doa'}
        showBack={true}
        rightAction={
          doa ? (
            <IconButton
              label={isFav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
              icon={
                <Heart
                  className={cn(
                    'h-5 w-5 transition-colors',
                    isFav
                      ? 'fill-gold text-gold'
                      : 'text-text-muted hover:text-text',
                  )}
                />
              }
              onClick={() => toggleFavorite(doa.id)}
            />
          ) : undefined
        }
      />

      <main className="mx-auto max-w-[720px] px-4 pt-4">
        {isLoading ? (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : isError || !doa ? (
          <NotFoundPage />
        ) : (
          <div key={doa.id} className="space-y-4 animate-tab-enter">
            {/* Hero Card Doa Berujung Membulat + Ilustrasi SVG Tematik */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1F7A4D] via-[#176340] to-[#0B2E20] p-5 text-white shadow-md">
              <DoaHeaderIllustration
                categoryId={doa.categoryId}
                doaTitle={doa.title}
              />
              <div className="relative z-10 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-black/20 px-3 py-1 text-xs font-medium text-[#F7F5EC] backdrop-blur-xs">
                    {categoryName}
                  </span>
                  {import.meta.env.DEV && doa.reviewStatus === 'unreviewed' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-danger/80 text-white font-medium">
                      Belum ditinjau (Dev Mode)
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-xs">
                  {doa.title}
                </h2>
              </div>
            </div>

            {/* Kartu Teks Arab */}
            <Card className="p-5">
              <div
                dir="rtl"
                lang="ar"
                className={cn(
                  'w-full text-right font-arab text-text',
                  arabSizeClass,
                )}
              >
                {doa.arabic}
              </div>
            </Card>

            {/* Kartu Transliterasi Latin (Bila ada) */}
            {doa.transliteration && (
              <Card className="p-4 bg-surface">
                <div className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                  Transliterasi
                </div>
                <div className="text-sm italic text-primary-ink/90 leading-relaxed">
                  {doa.transliteration}
                </div>
              </Card>
            )}

            {/* Kartu Terjemahan / Artinya */}
            <Card className="p-4 bg-surface">
              <div className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-1.5">
                Artinya
              </div>
              <div className="text-[15px] leading-relaxed text-text">
                {doa.translation}
              </div>
            </Card>

            {/* Keterangan Sumber / Dalil (Penyimpangan kecil yang informatif) */}
            {doa.source && (
              <div className="px-1 text-xs leading-normal text-text-muted">
                Sumber: {doa.source}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
