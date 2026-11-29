import { useEffect } from 'react'
import { HelpCircle, X } from 'lucide-react'
import { IconButton } from '../../components/ui/IconButton'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { Switch } from '../../components/ui/Switch'
import type { ArabSize } from '../../types'

export interface ReadingSettingsSheetProps {
  isOpen: boolean
  onClose: () => void
  arabSize: ArabSize
  showTranslation: boolean
  showTransliteration: boolean
  showTajwid: boolean
  onUpdateArabSize: (size: ArabSize) => void
  onUpdateTranslation: (val: boolean) => void
  onUpdateTransliteration: (val: boolean) => void
  onUpdateTajwid: (val: boolean) => void
  onOpenTajwidHelp: () => void
}

export function ReadingSettingsSheet({
  isOpen,
  onClose,
  arabSize,
  showTranslation,
  showTransliteration,
  showTajwid,
  onUpdateArabSize,
  onUpdateTranslation,
  onUpdateTransliteration,
  onUpdateTajwid,
  onOpenTajwidHelp,
}: ReadingSettingsSheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-settings-title"
      className="fixed inset-0 z-50 flex items-end justify-center"
    >
      {/* Latar Belakang Gelap */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel Bottom Sheet */}
      <div className="relative z-10 w-full max-w-[720px] rounded-t-2xl border-t border-border bg-surface p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2
            id="reading-settings-title"
            className="text-base font-semibold text-text"
          >
            Pengaturan Tampilan Baca
          </h2>
          <IconButton
            label="Tutup pengaturan tampilan"
            icon={<X className="h-5 w-5" />}
            onClick={onClose}
          />
        </div>

        <div className="space-y-5">
          {/* Ukuran Teks Arab */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">
              Ukuran Huruf Arab
            </label>
            <SegmentedControl<ArabSize>
              value={arabSize}
              onChange={onUpdateArabSize}
              options={[
                { value: 'small', label: 'Kecil' },
                { value: 'medium', label: 'Sedang' },
                { value: 'large', label: 'Besar' },
              ]}
            />
          </div>

          {/* Toggle Terjemahan */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <div className="text-sm font-medium text-text">
                Terjemahan Bahasa Indonesia
              </div>
              <div className="text-xs text-text-muted">
                Tampilkan arti ayat dalam bahasa Indonesia
              </div>
            </div>
            <Switch
              checked={showTranslation}
              onChange={onUpdateTranslation}
              label="Tampilkan terjemahan bahasa Indonesia"
            />
          </div>

          {/* Toggle Transliterasi */}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <div>
              <div className="text-sm font-medium text-text">
                Transliterasi Latin
              </div>
              <div className="text-xs text-text-muted">
                Tampilkan ejaan fonetik huruf Latin
              </div>
            </div>
            <Switch
              checked={showTransliteration}
              onChange={onUpdateTransliteration}
              label="Tampilkan transliterasi huruf Latin"
            />
          </div>

          {/* Toggle Tajwid Berwarna + Ikon Panduan Warna */}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <div className="pr-3">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-text">
                  Tajwid Berwarna
                </span>
                <button
                  type="button"
                  onClick={onOpenTajwidHelp}
                  aria-label="Panduan warna tajwid"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-text-muted hover:bg-primary-soft/50 hover:text-primary-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </div>
              <div className="text-xs text-text-muted">
                Tandai hukum bacaan dengan warna pada teks ayat
              </div>
            </div>
            <Switch
              checked={showTajwid}
              onChange={onUpdateTajwid}
              label="Aktifkan tajwid berwarna pada teks ayat"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
