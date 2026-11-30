import { useState, useEffect, useMemo, useRef } from 'react'
import { useSearchParams, Link } from 'react-router'
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  History,
  MapPin,
  Search,
} from 'lucide-react'
import { Header } from '../../components/layout/Header'
import { SearchField } from '../../components/ui/SearchField'
import { ListRow } from '../../components/ui/ListRow'
import { Skeleton } from '../../components/feedback/Skeleton'
import { EmptyState } from '../../components/feedback/EmptyState'
import { useSettings } from '../../features/settings/useSettings'
import { useGeolocation } from '../../features/location/useGeolocation'
import { searchCities, type GeocodingResult } from '../../features/location/api'
import {
  LocationHeroMap,
  type MapFlyTarget,
} from '../../features/location/LocationHeroMap'
import {
  getRecentLocations,
  addRecentLocation,
  clearRecentLocations,
} from '../../lib/storage'
import { findCountryCodeByName, getCountryName } from '../../data/countries'
import { usePageTitle } from '../../lib/usePageTitle'
import type { UserLocation } from '../../types'

const SEARCH_COUNTRY_STORAGE_KEY = 'qaryapp:search-country'
const COUNTRY_TOAST_SESSION_KEY = 'qaryapp:country-toast'

const COUNTRY_CENTERS: Record<string, [number, number]> = {
  ID: [-2.5, 118.0],
  MY: [4.2, 101.9],
  SG: [1.35, 103.82],
  BN: [4.53, 114.73],
  SA: [23.89, 45.08],
  AE: [23.42, 53.85],
  QA: [25.35, 51.18],
  KW: [29.31, 47.48],
  OM: [21.47, 55.98],
  BH: [26.07, 50.56],
  TR: [38.96, 35.24],
  EG: [26.82, 30.8],
  JO: [30.59, 36.24],
  MA: [31.79, -7.09],
  PK: [30.38, 69.35],
  IN: [20.59, 78.96],
  BD: [23.68, 90.36],
  US: [37.09, -95.71],
  GB: [55.38, -3.44],
  AU: [-25.27, 133.78],
  JP: [36.2, 138.25],
  KR: [35.91, 127.77],
  NL: [52.13, 5.29],
  DE: [51.17, 10.45],
  FR: [46.23, 2.21],
  TH: [15.87, 100.99],
  PH: [12.88, 121.77],
  VN: [14.06, 108.28],
}

function getSavedSearchCountryCode(fallbackCountryName?: string | null): string {
  try {
    const stored = window.localStorage.getItem(SEARCH_COUNTRY_STORAGE_KEY)
    if (stored && stored.trim().length === 2) {
      return stored.trim().toUpperCase()
    }
  } catch {
    // Abaikan jika localStorage dibatasi
  }
  return findCountryCodeByName(fallbackCountryName) ?? 'ID'
}

export default function LocationPage() {
  usePageTitle('Pilih Lokasi')
  const [searchParams] = useSearchParams()
  const { settings, setLocation } = useSettings()
  const { requestLocation, status: geoStatus, errorMessage: geoError } = useGeolocation()

  const countryParam = searchParams.get('negara')
  const countryCode = (
    countryParam || getSavedSearchCountryCode(settings.location?.country)
  ).toUpperCase()
  const countryName = getCountryName(countryCode)

  const [toastMessage, setToastMessage] = useState<string | null>(() => {
    try {
      const pending = window.sessionStorage.getItem(COUNTRY_TOAST_SESSION_KEY)
      if (pending) {
        window.sessionStorage.removeItem(COUNTRY_TOAST_SESSION_KEY)
        return pending
      }
    } catch {
      // Abaikan jika sessionStorage dibatasi
    }
    return null
  })

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => {
      setToastMessage(null)
    }, 3500)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const currentLocation = settings.location
  const [cityOverrideTarget, setCityOverrideTarget] =
    useState<MapFlyTarget | null>(null)
  const [asyncCountryTarget, setAsyncCountryTarget] = useState<{
    code: string
    target: MapFlyTarget
  } | null>(null)

  // Saat user kembali dari pemilih negara dengan kode di luar daftar cepat, cari pusat negara via geocoding
  useEffect(() => {
    if (!countryParam || COUNTRY_CENTERS[countryCode]) return
    let ignore = false
    searchCities(countryName, countryCode)
      .then((res) => {
        if (!ignore && res[0]) {
          setAsyncCountryTarget({
            code: countryCode,
            target: {
              lat: res[0].latitude,
              lng: res[0].longitude,
              zoom: 4,
              mode: 'country',
            },
          })
        }
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [countryParam, countryCode, countryName])

  const mapTarget = useMemo<MapFlyTarget>(() => {
    if (cityOverrideTarget) {
      return cityOverrideTarget
    }
    if (countryParam) {
      const known = COUNTRY_CENTERS[countryCode]
      if (known) {
        return { lat: known[0], lng: known[1], zoom: 4, mode: 'country' }
      }
      if (asyncCountryTarget?.code === countryCode) {
        return asyncCountryTarget.target
      }
    }
    if (currentLocation?.coordinates) {
      return {
        lat: currentLocation.coordinates.latitude,
        lng: currentLocation.coordinates.longitude,
        zoom: 11,
        mode: 'city',
      }
    }
    return { lat: -6.2088, lng: 106.8456, zoom: 11, mode: 'city' }
  }, [
    cityOverrideTarget,
    countryParam,
    countryCode,
    asyncCountryTarget,
    currentLocation,
  ])

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  const [recentLocations, setRecentLocations] = useState<UserLocation[]>(() =>
    getRecentLocations(),
  )

  const abortControllerRef = useRef<AbortController | null>(null)
  const hasSearchQuery = query.trim().length >= 2

  // Debounced search kota (300ms, minimal 2 karakter)
  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      return
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    const controller = new AbortController()
    abortControllerRef.current = controller

    const timer = setTimeout(async () => {
      setIsSearching(true)
      setSearchError(null)

      try {
        const data = await searchCities(trimmed, countryCode, controller.signal)
        setResults(data)
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setSearchError('Gagal mencari kota. Silakan coba lagi.')
        }
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, countryCode])

  const handleSelectLocation = (loc: UserLocation) => {
    setLocation(loc)
    addRecentLocation(loc)
    setRecentLocations(getRecentLocations())
    setQuery('')

    if (loc.coordinates) {
      setCityOverrideTarget({
        lat: loc.coordinates.latitude,
        lng: loc.coordinates.longitude,
        zoom: 11,
        mode: 'city',
      })
    }

    const matchedCode = findCountryCodeByName(loc.country)
    if (matchedCode) {
      try {
        window.localStorage.setItem(SEARCH_COUNTRY_STORAGE_KEY, matchedCode)
      } catch {
        // Abaikan jika penyimpanan dibatasi
      }
    }

    setToastMessage(`Kota ${loc.city} berhasil dipilih`)
  }

  const handleUseGps = async () => {
    try {
      const loc = await requestLocation()
      handleSelectLocation(loc)
    } catch {
      // Kesalahan ditangani melalui state geoError
    }
  }

  const handleClearRecent = () => {
    clearRecentLocations()
    setRecentLocations([])
  }

  const displayResults = hasSearchQuery ? results : []

  return (
    <div className="space-y-4 pb-8">
      <Header title="Pilih Lokasi" showBack={true} />

      <div className="mx-auto max-w-[720px] space-y-5 px-4 pt-2">
        {/* Hero Card Lokasi Aktif dengan Mini-Map Leaflet Dinamis */}
        <LocationHeroMap
          currentLocation={currentLocation}
          mapTarget={mapTarget}
          isRequestingGps={geoStatus === 'requesting'}
          onRequestGps={handleUseGps}
        />

        {geoError && (
          <p className="rounded-xl bg-danger/10 p-3 text-xs text-danger">
            {geoError}
          </p>
        )}

        {/* 1 Baris Sejajar: Cari Kota (Kiri) & Pemilih Negara (Kanan) */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <SearchField
                label={`Cari kota di ${countryName}`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kota..."
              />
            </div>

            <Link
              to={`/lokasi/negara?negara=${countryCode}`}
              aria-label={`Ubah negara pencarian (${countryName})`}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text shadow-2xs transition-colors hover:border-primary/45 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Globe size={15} className="text-primary shrink-0" />
              <span>{countryCode}</span>
              <ChevronDown size={14} className="text-text-muted shrink-0" />
            </Link>
          </div>

          {/* Keadaan Memuat Pencarian */}
          {isSearching && (
            <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
              <Skeleton height={20} width="60%" />
              <Skeleton height={14} width="80%" />
              <Skeleton height={14} width="50%" />
            </div>
          )}

          {/* Keadaan Error Pencarian */}
          {searchError && (
            <p className="rounded-lg bg-danger/10 p-3 text-xs text-danger text-center">
              {searchError}
            </p>
          )}

          {/* Hasil Pencarian */}
          {!isSearching && hasSearchQuery && displayResults.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-border bg-surface divide-y divide-border/60">
              {displayResults.map((item) => {
                const sub = [item.admin1, item.country].filter(Boolean).join(', ')

                return (
                  <ListRow
                    key={item.id}
                    title={item.name}
                    subtitle={sub}
                    leftElement={<MapPin size={16} className="text-text-muted" />}
                    onClick={() =>
                      handleSelectLocation({
                        city: item.name,
                        country: item.country || countryName,
                        coordinates: {
                          latitude: item.latitude,
                          longitude: item.longitude,
                        },
                        source: 'manual',
                      })
                    }
                  />
                )
              })}
            </div>
          )}

          {/* Hasil Pencarian Kosong */}
          {!isSearching && hasSearchQuery && displayResults.length === 0 && (
            <EmptyState
              icon={<Search size={28} />}
              title="Kota Tidak Ditemukan"
              description={`Tidak ditemukan kota "${query}" di ${countryName}. Coba periksa ejaan atau ubah pilihan negara.`}
            />
          )}

          {/* Saat Kolom Kosong: Tampilkan Terakhir Dipilih */}
          {!hasSearchQuery && (
            <div>
              {recentLocations.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1 text-xs text-text-muted">
                    <div className="flex items-center gap-1.5">
                      <History size={14} />
                      <span>Terakhir dipilih</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearRecent}
                      className="font-medium text-text-muted hover:text-danger transition-colors cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-xl border border-border bg-surface divide-y divide-border/60">
                    {recentLocations.map((item, idx) => {
                      const isActive =
                        Boolean(currentLocation) &&
                        item.city.toLowerCase() ===
                          currentLocation?.city.toLowerCase() &&
                        item.country.toLowerCase() ===
                          currentLocation?.country.toLowerCase()

                      return (
                        <ListRow
                          key={`${item.city}-${idx}`}
                          title={item.city}
                          subtitle={item.country}
                          leftElement={
                            isActive ? (
                              <CheckCircle2
                                size={18}
                                className="text-primary shrink-0"
                              />
                            ) : (
                              <MapPin
                                size={16}
                                className="text-text-muted shrink-0"
                              />
                            )
                          }
                          rightElement={
                            isActive ? null : (
                              <ChevronRight
                                size={16}
                                className="text-text-muted shrink-0"
                              />
                            )
                          }
                          onClick={() => handleSelectLocation(item)}
                        />
                      )
                    })}
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={<Search size={28} />}
                  title="Cari Kota"
                  description={`Ketik minimal 2 karakter untuk mencari nama kota di ${countryName}.`}
                />
              )}
            </div>
          )}
        </div>

        {/* Catatan Privasi Lokasi */}
        <p className="pt-2 text-center text-xs text-text-muted">
          Lokasi hanya dipakai untuk menghitung jadwal sholat &amp; kiblat.
        </p>
      </div>

      {/* Bubble Pesan Konfirmasi Pilih Negara / Kota */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-2rem)]"
        >
          <div className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-medium text-primary-fg shadow-lg">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  )
}
