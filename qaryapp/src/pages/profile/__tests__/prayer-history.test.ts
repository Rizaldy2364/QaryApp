// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createElement } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { PrayerHistoryCalendar } from '../PrayerHistoryCalendar'
import type { PrayerName } from '../../../types'
import {
  getPrayerLogs,
  getPrayerLogsByMonth,
  markPrayer,
  unmarkPrayer,
} from '../../../lib/storage'

describe('Penyimpanan & Pembacaan Riwayat Sholat Kalender', () => {
  beforeEach(async () => {
    const prayers = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const
    for (const date of ['2026-11-29', '2026-11-30', '2026-12-01']) {
      for (const p of prayers) {
        await unmarkPrayer(date, p)
      }
    }
  })

  it('mengelompokkan catatan sholat berdasarkan tanggal dalam bulan yang dipilih', async () => {
    await markPrayer('2026-11-29', 'subuh')
    await markPrayer('2026-11-29', 'maghrib')
    await markPrayer('2026-11-30', 'subuh')
    await markPrayer('2026-11-30', 'dzuhur')
    await markPrayer('2026-11-30', 'ashar')
    await markPrayer('2026-11-30', 'maghrib')
    await markPrayer('2026-11-30', 'isya')
    await markPrayer('2026-12-01', 'subuh')

    const novLogs = await getPrayerLogsByMonth(2026, 11)
    expect(novLogs['2026-11-29']).toEqual(expect.arrayContaining(['subuh', 'maghrib']))
    expect(novLogs['2026-11-29']).toHaveLength(2)
    expect(novLogs['2026-11-30']).toHaveLength(5)
    expect(novLogs['2026-12-01']).toBeUndefined()

    const decLogs = await getPrayerLogsByMonth(2026, 12)
    expect(decLogs['2026-12-01']).toEqual(['subuh'])
  })

  it('menghapus tanda sholat dari kalender dan menyinkronkan getPrayerLogs', async () => {
    await markPrayer('2026-11-30', 'subuh')
    await markPrayer('2026-11-30', 'dzuhur')
    await unmarkPrayer('2026-11-30', 'subuh')

    const novLogs = await getPrayerLogsByMonth(2026, 11)
    expect(novLogs['2026-11-30']).toEqual(['dzuhur'])

    const dayLogs = await getPrayerLogs('2026-11-30')
    expect(dayLogs.map((l) => l.prayer)).toEqual(['dzuhur'])
  })

  it('menonaktifkan pil sholat yang belum masuk waktunya pada hari ini', () => {
    const onTogglePrayer = vi.fn()
    render(
      createElement(PrayerHistoryCalendar, {
        year: 2026,
        month: 11,
        todayDateStr: '2026-11-30',
        selectedDate: '2026-11-30',
        logsByDate: { '2026-11-30': ['subuh'] },
        disabledPrayers: new Set<PrayerName>(['maghrib', 'isya']),
        onSelectDate: vi.fn(),
        onChangeMonth: vi.fn(),
        onTogglePrayer,
      }),
    )

    const isyaBtn = screen.getByRole('button', { name: 'Isya (belum masuk waktu)' }) as HTMLButtonElement
    expect(isyaBtn.disabled).toBe(true)
    fireEvent.click(isyaBtn)
    expect(onTogglePrayer).not.toHaveBeenCalled()

    const dzuhurBtn = screen.getByRole('button', { name: 'Dzuhur' }) as HTMLButtonElement
    expect(dzuhurBtn.disabled).toBe(false)
    fireEvent.click(dzuhurBtn)
    expect(onTogglePrayer).toHaveBeenCalledWith('2026-11-30', 'dzuhur')
  })
})
