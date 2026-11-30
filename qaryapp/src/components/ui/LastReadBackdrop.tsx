import { useId } from 'react'

export function LastReadBackdrop() {
  const patternId = useId()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      {/* Foto latar mushaf & lengkungan masjid */}
      <img
        src="/images/last-read-bg.jpg"
        alt=""
        loading="lazy"
        className="h-full w-full object-cover opacity-75"
      />

      {/* Overlay gradien hijau emerald kiri-ke-kanan */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-950/75 to-emerald-950/30" />

      {/* Pendaran aksen emas tipis di sisi kanan */}
      <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-amber-400/15 blur-2xl" />

      {/* Motif geometris samar */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M12 0 L24 12 L12 24 L0 12 Z"
              fill="none"
              stroke="#E0B863"
              strokeWidth="0.9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}
