// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { SettingsPage } from '../index'
import { getSettings, updateSettings } from '../../../lib/storage'
import { DEFAULT_APP_SETTINGS } from '../../../types'

vi.mock('../../../app/theme-context', () => ({
  useTheme: () => ({
    theme: 'light',
    resolvedTheme: 'light',
    setTheme: vi.fn(),
  }),
}))

vi.mock('../../../features/auth/useAuth', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    logout: vi.fn(),
    deleteAccount: vi.fn(),
    isLoggingOut: false,
    isDeletingAccount: false,
  }),
}))

vi.mock('../../../features/quran/api', () => ({
  getSurahDetail: vi.fn(async () => ({
    surah: { number: 1, nameLatin: 'Al-Fatihah', ayahs: [] },
  })),
}))

vi.mock('../../../features/notifications/adzan', () => ({
  checkAdzanAvailable: vi.fn(async () => false),
  startAdzanSound: vi.fn(),
}))

describe('Seksi NOTIFIKASI di Halaman Pengaturan', () => {
  beforeEach(() => {
    localStorage.clear()
    updateSettings(DEFAULT_APP_SETTINGS)
    Object.defineProperty(window, 'Notification', {
      configurable: true,
      value: {
        permission: 'granted',
        requestPermission: vi.fn(async () => 'granted'),
      },
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('menampilkan 1 toggle Notifikasi di atas Pengingat Waktu Sholat dan animasi detail sholat sesuai status toggle', () => {
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    )

    const section = screen.getByRole('region', { name: 'Notifikasi' })
    expect(section.textContent).toContain('Notifikasi')

    const generalTitle = screen.getByText(
      'Pengingat dzikir pagi & petang, renungan harian, serta pembaruan aplikasi saat dibuka',
    )
    const prayerText = screen.getByText('Pengingat Waktu Sholat')

    // Urutan DOM: Notifikasi umum berada di atas Pengingat Waktu Sholat
    expect(
      generalTitle.compareDocumentPosition(prayerText) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    // Toggle Notifikasi umum menyimpan generalNotifications ke localStorage
    const generalSwitch = screen.getByRole('switch', {
      name: 'Aktifkan notifikasi umum',
    })
    fireEvent.click(generalSwitch)
    expect(getSettings().generalNotifications).toBe(true)

    // Saat OFF: wrapper detail tersembunyi dengan animasi grid-rows-[0fr] & aria-hidden="true"
    const detailWrapper = screen.getByTestId('pengingat-pengaturan-detail')
    expect(detailWrapper.getAttribute('aria-hidden')).toBe('true')
    expect(detailWrapper.className).toContain('grid-rows-[0fr]')
    expect(detailWrapper.className).toContain('invisible')

    // Klik toggle Pengingat Waktu Sholat -> ON -> detail muncul dengan transisi halus
    const prayerSwitch = screen.getByRole('switch', {
      name: 'Aktifkan pengingat waktu sholat',
    })
    fireEvent.click(prayerSwitch)

    expect(detailWrapper.getAttribute('aria-hidden')).toBe('false')
    expect(detailWrapper.className).toContain('grid-rows-[1fr]')
    expect(detailWrapper.className).toContain('opacity-100')

    // Pindah mode ke "Notifikasi + Adzan" -> bagian Uji suara adzan muncul halus
    const adzanTestWrapper = screen.getByTestId('pengingat-pengaturan-adzan-test')
    expect(adzanTestWrapper.getAttribute('aria-hidden')).toBe('true')
    expect(adzanTestWrapper.className).toContain('grid-rows-[0fr]')

    const adzanRadio = screen.getByRole('radio', { name: 'Notifikasi + Adzan' })
    fireEvent.click(adzanRadio)
    expect(adzanTestWrapper.getAttribute('aria-hidden')).toBe('false')
    expect(adzanTestWrapper.className).toContain('grid-rows-[1fr]')
    expect(adzanTestWrapper.className).toContain('opacity-100')

    // Matikan suara saat notifikasi masuk -> bagian Uji suara adzan menghilang halus
    const soundSwitch = screen.getByRole('switch', {
      name: 'Aktifkan suara saat notifikasi masuk',
    })
    fireEvent.click(soundSwitch)
    expect(adzanTestWrapper.getAttribute('aria-hidden')).toBe('true')
    expect(adzanTestWrapper.className).toContain('grid-rows-[0fr]')
    expect(adzanTestWrapper.className).toContain('invisible')

    // Nyalakan suara kembali -> bagian Uji suara adzan muncul kembali
    fireEvent.click(soundSwitch)
    expect(adzanTestWrapper.getAttribute('aria-hidden')).toBe('false')
    expect(adzanTestWrapper.className).toContain('grid-rows-[1fr]')

    // Klik lagi -> OFF -> detail menghilang dengan transisi halus
    fireEvent.click(prayerSwitch)
    expect(detailWrapper.getAttribute('aria-hidden')).toBe('true')
    expect(detailWrapper.className).toContain('grid-rows-[0fr]')
    expect(detailWrapper.className).toContain('invisible')
  })
})
