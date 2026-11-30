import { describe, it, expect } from 'vitest'
import { matchHadits, parseHaditsArbainResponse } from '../api'

describe('Hadits Arba\'in parser & search', () => {
  it('mem-parsing respons MyQuran v2 dan mengurutkan berdasarkan nomor hadits', () => {
    const mockResponse = {
      status: true,
      data: [
        {
          no: '2',
          judul: 'Iman, Islam, dan Ihsan',
          arab: 'بَيْنَمَا نَحْنُ عِنْدَ رَسُولِ اللَّهِ',
          indo: 'Suatu hari ketika kami duduk di dekat Rasulullah...',
        },
        {
          no: '1',
          judul: 'Niat dan Ikhlas',
          arab: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
          indo: 'Sesungguhnya setiap amalan tergantung pada niatnya...',
        },
      ],
    }

    const parsed = parseHaditsArbainResponse(mockResponse)
    expect(parsed).toHaveLength(2)
    expect(parsed[0].number).toBe(1)
    expect(parsed[0].title).toBe('Niat dan Ikhlas')
    expect(parsed[1].number).toBe(2)
    expect(parsed[1].title).toBe('Iman, Islam, dan Ihsan')
  })

  it('mengabaikan item tidak valid atau respons kosong', () => {
    expect(parseHaditsArbainResponse(null)).toEqual([])
    expect(parseHaditsArbainResponse({ status: false, data: [] })).toEqual([])
    expect(
      parseHaditsArbainResponse({
        data: [{ no: '0', judul: 'Invalid' }, { no: '3', judul: 'Kosong' }],
      }),
    ).toEqual([])
  })

  it('matchHadits memfilter berdasarkan nomor, judul, maupun terjemahan', () => {
    const item = {
      number: 1,
      title: 'Niat dan Ikhlas',
      arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
      translation: 'Sesungguhnya setiap amalan tergantung pada niatnya.',
    }

    expect(matchHadits(item, '1')).toBe(true)
    expect(matchHadits(item, 'ikhlas')).toBe(true)
    expect(matchHadits(item, 'amalan')).toBe(true)
    expect(matchHadits(item, 'puasa')).toBe(false)
  })
})
