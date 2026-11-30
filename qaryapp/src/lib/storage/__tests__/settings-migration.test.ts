import { describe, expect, it } from 'vitest'
import { migrateAppSettings } from '../index'

describe('migrateAppSettings', () => {
  it('mengisi default reminders { enabled: false, mode: "notification" } untuk pengaturan lama', () => {
    const legacy = {
      theme: 'dark' as const,
      arabSize: 'large' as const,
      showTranslation: false,
      showTransliteration: true,
      location: null,
    }

    const migrated = migrateAppSettings(legacy)
    expect(migrated.theme).toBe('dark')
    expect(migrated.arabSize).toBe('large')
    expect(migrated.calendarSystem).toBe('gregorian')
    expect(migrated.reminders).toEqual({
      enabled: false,
      soundEnabled: true,
      mode: 'notification',
      adzanPrayers: {
        subuh: true,
        dzuhur: true,
        ashar: true,
        maghrib: true,
        isya: true,
      },
    })
  })

  it('mempertahankan pengaturan reminders yang valid bila sudah ada', () => {
    const migrated = migrateAppSettings({
      reminders: {
        enabled: true,
        soundEnabled: false,
        mode: 'notification-adzan',
        adzanPrayers: {
          subuh: true,
          dzuhur: false,
          ashar: true,
          maghrib: true,
          isya: false,
        },
      },
    })
    expect(migrated.reminders).toEqual({
      enabled: true,
      soundEnabled: false,
      mode: 'notification-adzan',
      adzanPrayers: {
        subuh: true,
        dzuhur: false,
        ashar: true,
        maghrib: true,
        isya: false,
      },
    })
  })
})
