// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { QuranDoaPage, AUTO_SLIDE_INTERVAL_MS } from '../index'

vi.mock('../../../features/quran/api', () => ({
  getSurahDetail: vi.fn(async (surahNumber: number) => ({
    surah: {
      number: surahNumber,
      nameLatin: `Surah ${surahNumber}`,
      ayahs: [
        { number: 286, arabicText: 'عربي', translationText: 'Terjemahan 286' },
        { number: 28, arabicText: 'عربي', translationText: 'Terjemahan 28' },
        { number: 152, arabicText: 'عربي', translationText: 'Terjemahan 152' },
        { number: 5, arabicText: 'عربي', translationText: 'Terjemahan 5' },
        { number: 139, arabicText: 'عربي', translationText: 'Terjemahan 139' },
      ],
    },
  })),
}))

vi.mock('../../../features/doa/api', () => ({
  loadDoaData: vi.fn(async () => ({
    categories: [],
    doa: [
      { id: 'doa-4', title: 'Doa 4', arabic: 'دعاء', translation: 'Arti 4', fawaid: 'Faidah 4' },
      { id: 'doa-32', title: 'Doa 32', arabic: 'دعاء', translation: 'Arti 32', fawaid: 'Faidah 32' },
      { id: 'doa-5', title: 'Doa 5', arabic: 'دعاء', translation: 'Arti 5', fawaid: 'Faidah 5' },
      { id: 'doa-10', title: 'Doa 10', arabic: 'دعاء', translation: 'Arti 10', fawaid: 'Faidah 10' },
      { id: 'doa-33', title: 'Doa 33', arabic: 'دعاء', translation: 'Arti 33', fawaid: 'Faidah 33' },
      { id: 'doa-30', title: 'Doa 30', arabic: 'دعاء', translation: 'Arti 30', fawaid: 'Faidah 30' },
      { id: 'doa-1', title: 'Doa 1', arabic: 'دعاء', translation: 'Arti 1', fawaid: 'Faidah 1' },
      { id: 'doa-21', title: 'Doa 21', arabic: 'دعاء', translation: 'Arti 21', fawaid: 'Faidah 21' },
    ],
  })),
}))

describe('Renungan Hari Ini Auto-Slide (Play & Pause)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Element.prototype.scrollTo = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('berpindah otomatis saat mode Play aktif dan berhenti saat Pause diklik', async () => {
    render(
      <MemoryRouter>
        <QuranDoaPage />
      </MemoryRouter>,
    )

    // Tunggu efek async fetchFeaturedItems selesai
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    const counter = screen.getByTestId('carousel-counter')
    expect(counter.textContent).toBe('1/13')

    // Saat Play aktif, tombol menampilkan aria-label Jeda
    const toggleBtn = screen.getByRole('button', { name: 'Jeda carousel otomatis' })
    expect(toggleBtn).toBeTruthy()

    // Maju 1 interval -> slide ke-2
    await act(async () => {
      vi.advanceTimersByTime(AUTO_SLIDE_INTERVAL_MS)
    })
    expect(screen.getByTestId('carousel-counter').textContent).toBe('2/13')

    // Maju 1 interval lagi -> slide ke-3
    await act(async () => {
      vi.advanceTimersByTime(AUTO_SLIDE_INTERVAL_MS)
    })
    expect(screen.getByTestId('carousel-counter').textContent).toBe('3/13')

    // Klik Pause -> berhenti berpindah meski waktu berjalan
    fireEvent.click(toggleBtn)
    const playBtn = screen.getByRole('button', { name: 'Putar carousel otomatis' })
    expect(playBtn).toBeTruthy()

    await act(async () => {
      vi.advanceTimersByTime(AUTO_SLIDE_INTERVAL_MS * 3)
    })
    expect(screen.getByTestId('carousel-counter').textContent).toBe('3/13')

    // Klik Play kembali -> fokus pada tombol tidak memblokir auto-slide
    fireEvent.click(playBtn)
    expect(screen.getByRole('button', { name: 'Jeda carousel otomatis' })).toBeTruthy()

    await act(async () => {
      vi.advanceTimersByTime(AUTO_SLIDE_INTERVAL_MS)
    })
    expect(screen.getByTestId('carousel-counter').textContent).toBe('4/13')
  })
})
