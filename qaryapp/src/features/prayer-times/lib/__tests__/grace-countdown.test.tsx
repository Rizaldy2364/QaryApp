// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PrayerHeroCard } from '../../components/PrayerHeroCard'
import { getPrayerTheme } from '../prayer-theme'
import {
  formatGraceCountdown,
  getNextPrayerLabelAfter,
} from '../prayer-calculations'

describe('Jeda 15 Menit & Hitung Mundur Real-Time', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-30T04:45:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('memformat sisa jeda 15 menit (MM:SS) dan menentukan sholat berikutnya dengan benar', () => {
    const now = new Date('2026-11-30T04:45:00Z')
    const graceEnd = new Date(now.getTime() + 15 * 60 * 1000)

    expect(formatGraceCountdown(graceEnd, now)).toBe('15:00')
    expect(formatGraceCountdown(graceEnd, new Date(now.getTime() + 1000))).toBe('14:59')
    expect(formatGraceCountdown(graceEnd, new Date(now.getTime() + 14 * 60 * 1000 + 50 * 1000))).toBe('00:10')

    expect(getNextPrayerLabelAfter('dzuhur')).toBe('Ashar')
    expect(getNextPrayerLabelAfter('isya')).toBe('Subuh')
  })

  it('menghitung mundur per detik pada PrayerHeroCard beserta teks info jeda 15 menit dan memanggil onGraceExpire', async () => {
    const graceEndsAt = new Date(Date.now() + 3000)
    const onGraceExpire = vi.fn()

    render(
      <MemoryRouter>
        <PrayerHeroCard
          theme={getPrayerTheme('dzuhur')}
          cityName="Jakarta"
          formattedDate="Senin, 30 November 2026"
          prayerTime="11:45"
          countdownText="Jeda sholat"
          isGracePeriod={true}
          graceEndsAt={graceEndsAt}
          graceNextPrayerLabel="Ashar"
          onGraceExpire={onGraceExpire}
        />
      </MemoryRouter>,
    )

    expect(screen.getByTestId('grace-countdown').textContent).toBe('00:03')
    expect(
      screen.getByText(/Waktu jeda 15 menit \(adzan, iqomah & sholat\) sebelum hitung mundur Ashar/i),
    ).toBeTruthy()

    await act(async () => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByTestId('grace-countdown').textContent).toBe('00:02')
    expect(onGraceExpire).not.toHaveBeenCalled()

    await act(async () => {
      vi.advanceTimersByTime(2000)
    })
    expect(onGraceExpire).toHaveBeenCalledTimes(1)
  })
})
