import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { LocateFixed, Loader2 } from 'lucide-react'
import type { UserLocation } from '../../types'

export interface MapFlyTarget {
  lat: number
  lng: number
  zoom: number
  mode: 'city' | 'country'
}

interface LocationHeroMapProps {
  currentLocation: UserLocation | null
  mapTarget: MapFlyTarget
  isRequestingGps: boolean
  onRequestGps: () => void
}

function buildPulseMarkerIcon(): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(255,255,255,0.45);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
        <span style="position:relative;width:12px;height:12px;border-radius:9999px;background:#34D399;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

export function LocationHeroMap({
  currentLocation,
  mapTarget,
  isRequestingGps,
  onRequestGps,
}: LocationHeroMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const initialTargetRef = useRef(mapTarget)
  const hasMountedRef = useRef(false)

  // Inisialisasi mini-map Leaflet non-interaktif sekali saat mount
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const init = initialTargetRef.current
    const map = L.map(container, {
      center: [init.lat, init.lng],
      zoom: init.zoom,
      dragging: false,
      touchZoom: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      zoomControl: false,
      attributionControl: false,
    })

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map)

    const marker = L.marker([init.lat, init.lng], {
      icon: buildPulseMarkerIcon(),
      interactive: false,
    }).addTo(map)

    mapRef.current = map
    markerRef.current = marker

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      hasMountedRef.current = false
    }
  }, [])

  // Animasi flyTo yang smooth saat negara, kota, atau GPS berubah
  useEffect(() => {
    const map = mapRef.current
    const marker = markerRef.current
    if (!map || !marker) return

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      return
    }

    marker.setLatLng([mapTarget.lat, mapTarget.lng])
    map.stop()
    map.flyTo([mapTarget.lat, mapTarget.lng], mapTarget.zoom, {
      animate: true,
      duration: mapTarget.mode === 'country' ? 1.2 : 1.4,
      easeLinearity: 0.25,
    })
  }, [mapTarget])

  const sourceLabel = currentLocation
    ? currentLocation.source === 'gps'
      ? 'GPS Aktif'
      : 'Dipilih manual'
    : 'Belum dipilih'

  return (
    <section
      aria-label="Lokasi aktif saat ini"
      className="relative overflow-hidden rounded-2xl border border-emerald-800/30 shadow-md"
    >
      {/* Background Mini-Map Leaflet Non-Interaktif */}
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full bg-emerald-950"
      />

      {/* Overlay Gradien Hijau Emerald Gelap Semi-Transparan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-emerald-950/90 via-emerald-900/65 to-emerald-950/75"
      />

      {/* Konten Hero Card */}
      <div className="relative z-10 flex flex-col gap-4 p-4 sm:p-5 text-white">
        {/* Baris Atas */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80 drop-shadow-xs">
            LOKASI AKTIF
          </span>
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
            {sourceLabel}
          </span>
        </div>

        {/* Tengah: Nama Kota & Koordinat */}
        <div className="min-w-0">
          <h2 className="truncate text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-xs">
            {currentLocation ? currentLocation.city : 'Belum ada lokasi'}
          </h2>
          <p className="mt-1 truncate text-xs text-white/85 drop-shadow-xs">
            {currentLocation
              ? `${currentLocation.country}${
                  currentLocation.coordinates
                    ? ` · ${currentLocation.coordinates.latitude.toFixed(2)}, ${currentLocation.coordinates.longitude.toFixed(2)}`
                    : ''
                }`
              : 'Aktifkan GPS atau pilih kota di bawah ini'}
          </p>
        </div>

        {/* Bawah: Tombol Pil Putih "Gunakan lokasi saya" */}
        <div>
          <button
            type="button"
            disabled={isRequestingGps}
            onClick={onRequestGps}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-950 shadow-sm transition-all hover:bg-white/95 active:scale-[0.98] disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {isRequestingGps ? (
              <Loader2 size={16} className="animate-spin text-emerald-800 shrink-0" />
            ) : (
              <LocateFixed size={16} className="text-emerald-800 shrink-0" />
            )}
            <span>
              {isRequestingGps ? 'Mencari lokasi...' : 'Gunakan lokasi saya'}
            </span>
          </button>
        </div>
      </div>
    </section>
  )
}
