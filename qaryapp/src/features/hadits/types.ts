export interface HaditsArbainItem {
  number: number
  title: string
  arabic: string
  translation: string
  narrator?: string
}

export interface MyQuranHaditsRawItem {
  no?: number | string
  number?: number | string
  judul?: string
  title?: string
  arab?: string
  arabic?: string
  indo?: string
  id?: string
  terjemah?: string
  perawi?: string
  riwayat?: string
  sumber?: string
}

export interface MyQuranHaditsListResponse {
  status?: boolean
  data?: MyQuranHaditsRawItem[] | MyQuranHaditsRawItem
}
