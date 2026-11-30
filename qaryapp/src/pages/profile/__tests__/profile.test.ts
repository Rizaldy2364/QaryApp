// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import {
  getSettings,
  updateSettings,
  SETTINGS_STORAGE_KEY,
} from '../../../lib/storage'
import { formatHeaderDate } from '../../../lib/calendar-format'
import type { AppSettings } from '../../../types'

describe('Pengaturan Tema dan Ukuran Teks Arab di Profil', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('memperbarui tema dan menyimpannya di localStorage', () => {
    const updated = updateSettings({ theme: 'dark' })
    expect(updated.theme).toBe('dark')

    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!) as AppSettings
    expect(parsed.theme).toBe('dark')

    const reloaded = getSettings()
    expect(reloaded.theme).toBe('dark')
  })

  it('memperbarui ukuran teks Arab dan menyimpannya di localStorage', () => {
    const updated = updateSettings({ arabSize: 'large' })
    expect(updated.arabSize).toBe('large')

    const reloaded = getSettings()
    expect(reloaded.arabSize).toBe('large')
  })

  it('memastikan pengaturan bawaan saat penyimpanan kosong', () => {
    const initial = getSettings()
    expect(initial.theme).toBe('system')
    expect(initial.arabSize).toBe('medium')
    expect(initial.calendarSystem).toBe('gregorian')
    expect(initial.reminders.soundEnabled).toBe(true)
    expect(initial.location).toBeNull()
  })

  it('menyimpan pilihan sistem kalender dan pengaturan suara notifikasi', () => {
    const updated = updateSettings({
      calendarSystem: 'hijri',
      reminders: {
        ...getSettings().reminders,
        enabled: true,
        soundEnabled: false,
        mode: 'notification-adzan',
      },
    })
    expect(updated.calendarSystem).toBe('hijri')
    expect(updated.reminders.soundEnabled).toBe(false)
    expect(updated.reminders.mode).toBe('notification-adzan')

    const reloaded = getSettings()
    expect(reloaded.calendarSystem).toBe('hijri')
    expect(reloaded.reminders.soundEnabled).toBe(false)
    expect(reloaded.reminders.mode).toBe('notification-adzan')
  })

  it('memformat tanggal header Beranda untuk kalender Masehi, Hijriah, dan Cina (Kongzili)', () => {
    const sampleDate = new Date('2026-11-30T12:00:00')
    expect(formatHeaderDate(sampleDate, 'gregorian')).toContain('November')
    expect(formatHeaderDate(sampleDate, 'hijri')).toContain('1448')
    expect(formatHeaderDate(sampleDate, 'chinese')).toBe(
      'Senin, 22 Bulan 10, Imlek 2577',
    )

    // Sebelum Tahun Baru Imlek 2026 -> masih tahun Kongzili 2576
    expect(formatHeaderDate(new Date('2026-01-20T12:00:00'), 'chinese')).toBe(
      'Selasa, 2 Bulan 12, Imlek 2576',
    )

    // Bulan kabisat (leap month) pada tahun 2025 -> Bulan 6 (Kabisat)
    expect(formatHeaderDate(new Date('2025-08-01T12:00:00'), 'chinese')).toBe(
      'Jumat, 8 Bulan 6 (Kabisat), Imlek 2576',
    )
  })
})
