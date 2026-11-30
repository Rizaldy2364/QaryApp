import type { ReflectionTheme } from './reflectionThemes'

function renderThemeSvg(theme: ReflectionTheme) {
  switch (theme) {
    case 'dawn-mountains':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-dawn-mountains" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#0f3d33" />
              <stop offset="55%" stopColor="#1b5e4d" />
              <stop offset="100%" stopColor="#2e7d63" />
            </linearGradient>
            <radialGradient id="glow-dawn-mountains" cx="0.72" cy="0.34" r="0.45">
              <stop offset="0%" stopColor="#f7d788" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#d4a84f" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#1b5e4d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-dawn-mountains)" />
          <rect width="360" height="220" fill="url(#glow-dawn-mountains)" />
          <circle cx="260" cy="76" r="24" fill="#f9e2a4" opacity="0.75" />
          <path
            d="M0 154 Q75 112 155 142 T360 124 L360 220 L0 220 Z"
            fill="#124538"
            opacity="0.7"
          />
          <path
            d="M0 176 Q105 138 205 166 T360 152 L360 220 L0 220 Z"
            fill="#0b3128"
            opacity="0.88"
          />
          <path
            d="M0 192 Q130 172 250 188 T360 182 L360 220 L0 220 Z"
            fill="#e6f4ef"
            opacity="0.1"
          />
        </svg>
      )

    case 'tranquil-arch':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-tranquil-arch" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#092d27" />
              <stop offset="60%" stopColor="#134e43" />
              <stop offset="100%" stopColor="#1d6a5a" />
            </linearGradient>
            <radialGradient id="glow-tranquil-arch" cx="0.78" cy="0.48" r="0.45">
              <stop offset="0%" stopColor="#f5d580" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#134e43" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-tranquil-arch)" />
          <rect width="360" height="220" fill="url(#glow-tranquil-arch)" />
          {/* Lengkungan masjid sebelah kanan */}
          <path
            d="M210 220 V110 Q210 50 280 28 Q350 50 350 110 V220 Z"
            fill="#07221d"
            opacity="0.55"
          />
          <path
            d="M226 220 V115 Q226 65 280 46 Q334 65 334 115 V220 Z"
            fill="none"
            stroke="#e8c36e"
            strokeWidth="1.2"
            opacity="0.45"
          />
          {/* Riak air tenang */}
          <path d="M24 176 H190" stroke="#a7e3d0" strokeWidth="1" opacity="0.22" />
          <path d="M55 188 H235" stroke="#a7e3d0" strokeWidth="1" opacity="0.16" />
          <path d="M12 200 H165" stroke="#f5d580" strokeWidth="1" opacity="0.18" />
        </svg>
      )

    case 'morning-garden':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-morning-garden" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#134a36" />
              <stop offset="55%" stopColor="#1f6b4b" />
              <stop offset="100%" stopColor="#0f3829" />
            </linearGradient>
            <radialGradient id="sun-morning-garden" cx="0.82" cy="0.2" r="0.5">
              <stop offset="0%" stopColor="#fce397" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1f6b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-morning-garden)" />
          <rect width="360" height="220" fill="url(#sun-morning-garden)" />
          {/* Berkas cahaya pagi */}
          <polygon points="295,40 120,220 210,220" fill="#fef0c3" opacity="0.09" />
          <polygon points="315,50 220,220 310,220" fill="#fef0c3" opacity="0.08" />
          {/* Siluet dedaunan & bukit taman */}
          <path
            d="M0 180 Q90 155 180 180 T360 165 L360 220 L0 220 Z"
            fill="#0b2d21"
            opacity="0.75"
          />
          <path
            d="M275 220 C270 175 295 140 322 118 C312 152 308 185 312 220 Z"
            fill="#144d37"
            opacity="0.85"
          />
          <path
            d="M312 220 C315 182 332 152 355 135 C346 165 344 192 346 220 Z"
            fill="#0c3425"
            opacity="0.9"
          />
          <ellipse cx="42" cy="186" rx="28" ry="14" fill="#185940" opacity="0.55" />
        </svg>
      )

    case 'horizon-break':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-horizon-break" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d312d" />
              <stop offset="50%" stopColor="#1b544c" />
              <stop offset="100%" stopColor="#2c7563" />
            </linearGradient>
            <radialGradient id="ray-horizon-break" cx="0.62" cy="0.58" r="0.45">
              <stop offset="0%" stopColor="#f8d47c" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#e4ab52" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1b544c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-horizon-break)" />
          <rect width="360" height="220" fill="url(#ray-horizon-break)" />
          {/* Awan berlapis yang menyibak cahaya */}
          <path
            d="M0 78 Q55 58 110 76 Q155 92 200 72 L200 0 L0 0 Z"
            fill="#092320"
            opacity="0.55"
          />
          <path
            d="M225 140 Q268 118 310 132 Q335 140 360 128 L360 185 L225 185 Z"
            fill="#d9f2ea"
            opacity="0.12"
          />
          <path
            d="M0 162 Q85 138 175 158 T360 152 L360 220 L0 220 Z"
            fill="#092521"
            opacity="0.72"
          />
        </svg>
      )

    case 'starlit-peaks':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-starlit-peaks" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0%" stopColor="#071f1d" />
              <stop offset="60%" stopColor="#0e3c36" />
              <stop offset="100%" stopColor="#19594d" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-starlit-peaks)" />
          {/* Bintang penunjuk */}
          <circle cx="288" cy="48" r="16" fill="#f7da8a" opacity="0.18" />
          <path
            d="M288 34 L291 45 L302 48 L291 51 L288 62 L285 51 L274 48 L285 45 Z"
            fill="#fbe7a8"
            opacity="0.85"
          />
          <circle cx="70" cy="40" r="1.4" fill="#ffffff" opacity="0.65" />
          <circle cx="145" cy="28" r="1.2" fill="#ffffff" opacity="0.5" />
          <circle cx="215" cy="64" r="1.5" fill="#fbe7a8" opacity="0.6" />
          <circle cx="328" cy="84" r="1.1" fill="#ffffff" opacity="0.55" />
          {/* Puncak bukit kokoh */}
          <polygon points="0,220 95,126 190,220" fill="#092924" opacity="0.8" />
          <polygon points="120,220 245,112 360,220" fill="#061d19" opacity="0.9" />
        </svg>
      )

    case 'pure-stream':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-pure-stream" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0b3a3a" />
              <stop offset="55%" stopColor="#145855" />
              <stop offset="100%" stopColor="#1d746b" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-pure-stream)" />
          {/* Aliran air jernih bergelombang */}
          <path
            d="M-10 142 C80 112 160 168 250 132 C300 112 340 125 370 118 L370 220 L-10 220 Z"
            fill="#8fe3d8"
            opacity="0.14"
          />
          <path
            d="M-10 166 C95 144 175 190 275 156 C320 140 345 152 370 148 L370 220 L-10 220 Z"
            fill="#072726"
            opacity="0.55"
          />
          {/* Tetes embun halus */}
          <circle cx="290" cy="64" r="22" fill="#b7f0e6" opacity="0.1" />
          <circle cx="315" cy="96" r="10" fill="#b7f0e6" opacity="0.14" />
          <circle cx="255" cy="88" r="6" fill="#ffffff" opacity="0.18" />
        </svg>
      )

    case 'fresh-sunlight':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-fresh-sunlight" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#134e3a" />
              <stop offset="60%" stopColor="#1d6d50" />
              <stop offset="100%" stopColor="#0d3728" />
            </linearGradient>
            <radialGradient id="halo-fresh-sunlight" cx="0.78" cy="0.28" r="0.42">
              <stop offset="0%" stopColor="#fde69b" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1d6d50" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-fresh-sunlight)" />
          <rect width="360" height="220" fill="url(#halo-fresh-sunlight)" />
          <circle cx="282" cy="62" r="22" fill="#fde69b" opacity="0.7" />
          <circle cx="282" cy="62" r="34" fill="none" stroke="#fde69b" strokeWidth="1" opacity="0.3" />
          {/* Siluet ranting & daun zaitun */}
          <path
            d="M230 220 Q268 172 330 138"
            fill="none"
            stroke="#0a2b1f"
            strokeWidth="3"
            opacity="0.65"
          />
          <ellipse cx="272" cy="176" rx="14" ry="6" transform="rotate(-35 272 176)" fill="#0a2b1f" opacity="0.65" />
          <ellipse cx="298" cy="156" rx="14" ry="6" transform="rotate(-20 298 156)" fill="#0a2b1f" opacity="0.65" />
          <ellipse cx="322" cy="144" rx="12" ry="5" transform="rotate(-15 322 144)" fill="#0a2b1f" opacity="0.65" />
        </svg>
      )

    case 'golden-harvest':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-golden-harvest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#184331" />
              <stop offset="65%" stopColor="#2a6242" />
              <stop offset="100%" stopColor="#7a6029" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-golden-harvest)" />
          <circle cx="268" cy="118" r="32" fill="#f6cf75" opacity="0.45" />
          {/* Bukit keemasan */}
          <path
            d="M0 165 Q105 135 215 162 T360 148 L360 220 L0 220 Z"
            fill="#133827"
            opacity="0.75"
          />
          <path
            d="M0 188 Q125 168 250 186 T360 178 L360 220 L0 220 Z"
            fill="#0b2419"
            opacity="0.88"
          />
          {/* Tangkai gandum bergaya siluet */}
          <path d="M304 220 Q306 175 316 142" stroke="#f2cf7e" strokeWidth="1.4" fill="none" opacity="0.45" />
          <path d="M326 220 Q328 182 336 155" stroke="#f2cf7e" strokeWidth="1.2" fill="none" opacity="0.38" />
        </svg>
      )

    case 'wudhu-courtyard':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-wudhu-courtyard" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#0a3235" />
              <stop offset="60%" stopColor="#124f52" />
              <stop offset="100%" stopColor="#1b6b68" />
            </linearGradient>
            <pattern id="tile-wudhu-courtyard" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M14 0 L28 14 L14 28 L0 14 Z"
                fill="none"
                stroke="#9be2dc"
                strokeWidth="0.8"
                strokeOpacity="0.18"
              />
            </pattern>
          </defs>
          <rect width="360" height="220" fill="url(#sky-wudhu-courtyard)" />
          <rect width="360" height="220" fill="url(#tile-wudhu-courtyard)" />
          {/* Riak kolam air di halaman masjid */}
          <ellipse cx="275" cy="175" rx="64" ry="16" fill="none" stroke="#b6f2ec" strokeWidth="1.2" opacity="0.32" />
          <ellipse cx="275" cy="175" rx="40" ry="10" fill="none" stroke="#b6f2ec" strokeWidth="1.2" opacity="0.4" />
          <ellipse cx="275" cy="175" rx="18" ry="4.5" fill="#b6f2ec" opacity="0.25" />
        </svg>
      )

    case 'warm-lanterns':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-warm-lanterns" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a2923" />
              <stop offset="60%" stopColor="#13463b" />
              <stop offset="100%" stopColor="#1e604f" />
            </linearGradient>
            <radialGradient id="lantern-glow-1" cx="0.78" cy="0.38" r="0.32">
              <stop offset="0%" stopColor="#fbd374" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#13463b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-warm-lanterns)" />
          <rect width="360" height="220" fill="url(#lantern-glow-1)" />
          {/* Lentera gantung 1 */}
          <line x1="280" y1="0" x2="280" y2="54" stroke="#f0c869" strokeWidth="1.4" opacity="0.7" />
          <path
            d="M270 54 H290 L294 74 L285 92 H275 L266 74 Z"
            fill="#f7d277"
            opacity="0.82"
          />
          <rect x="274" y="60" width="12" height="22" rx="2" fill="#fff5d1" opacity="0.65" />
          {/* Lentera gantung 2 */}
          <line x1="322" y1="0" x2="322" y2="38" stroke="#f0c869" strokeWidth="1.2" opacity="0.55" />
          <path
            d="M315 38 H329 L332 54 L325 68 H319 L312 54 Z"
            fill="#f0c35e"
            opacity="0.68"
          />
        </svg>
      )

    case 'calm-sea':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-calm-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a2d33" />
              <stop offset="52%" stopColor="#165359" />
              <stop offset="100%" stopColor="#0b3338" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-calm-sea)" />
          {/* Matahari senja di cakrawala laut */}
          <circle cx="265" cy="130" r="28" fill="#f7ce74" opacity="0.65" />
          {/* Garis laut tenang */}
          <rect x="0" y="132" width="360" height="88" fill="#08282d" opacity="0.72" />
          <path d="M210 144 H320" stroke="#f7ce74" strokeWidth="1.4" opacity="0.38" />
          <path d="M228 156 H302" stroke="#f7ce74" strokeWidth="1.2" opacity="0.28" />
          <path d="M244 168 H286" stroke="#f7ce74" strokeWidth="1" opacity="0.2" />
          <path d="M24 152 Q85 146 145 152" stroke="#9adbd9" strokeWidth="1" fill="none" opacity="0.22" />
        </svg>
      )

    case 'crescent-night':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-crescent-night" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#061b17" />
              <stop offset="60%" stopColor="#0d382f" />
              <stop offset="100%" stopColor="#164f42" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-crescent-night)" />
          {/* Bulan sabit emas */}
          <path
            d="M294 28 A22 22 0 1 0 294 72 A17 17 0 1 1 294 28 Z"
            fill="#f7d682"
            opacity="0.9"
          />
          {/* Bintang malam */}
          <circle cx="48" cy="36" r="1.5" fill="#ffffff" opacity="0.75" />
          <circle cx="106" cy="58" r="1.1" fill="#ffffff" opacity="0.55" />
          <circle cx="176" cy="28" r="1.4" fill="#fbe8b0" opacity="0.7" />
          <circle cx="228" cy="72" r="1.2" fill="#ffffff" opacity="0.6" />
          {/* Siluet kubah masjid jauh */}
          <path
            d="M0 220 V184 H188 V168 A32 32 0 0 1 252 168 V184 H284 V144 L289 132 L294 144 V184 H360 V220 Z"
            fill="#051713"
            opacity="0.82"
          />
        </svg>
      )

    case 'serene-clouds':
      return (
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 360 220"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sky-serene-clouds" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f3e34" />
              <stop offset="55%" stopColor="#1d6151" />
              <stop offset="100%" stopColor="#2c7b67" />
            </linearGradient>
          </defs>
          <rect width="360" height="220" fill="url(#sky-serene-clouds)" />
          {/* Awan cakrawala lembut */}
          <path
            d="M170 76 Q195 54 226 68 Q254 48 286 68 Q316 58 338 78 L338 92 H170 Z"
            fill="#e4f7f1"
            opacity="0.14"
          />
          <path
            d="M-10 156 Q45 126 108 148 Q165 122 225 148 Q290 128 370 154 L370 220 L-10 220 Z"
            fill="#0a2c24"
            opacity="0.55"
          />
          <path
            d="M-10 182 Q75 160 165 180 T370 174 L370 220 L-10 220 Z"
            fill="#d9f4eb"
            opacity="0.1"
          />
        </svg>
      )
  }
}

const THEME_PHOTO_MAP: Record<ReflectionTheme, string> = {
  'dawn-mountains': '/images/last-read-bg.jpg',
  'tranquil-arch': '/images/menu-doa.jpg',
  'morning-garden': '/images/menu-quran.jpg',
  'horizon-break': '/images/menu-dzikir.jpg',
  'starlit-peaks': '/images/menu-hadits.jpg',
  'pure-stream': '/images/menu-doa.jpg',
  'fresh-sunlight': '/images/menu-quran.jpg',
  'golden-harvest': '/images/menu-dzikir.jpg',
  'wudhu-courtyard': '/images/last-read-bg.jpg',
  'warm-lanterns': '/images/menu-hadits.jpg',
  'calm-sea': '/images/menu-dzikir.jpg',
  'crescent-night': '/images/last-read-bg.jpg',
  'serene-clouds': '/images/menu-doa.jpg',
}

export function ReflectionCardBackground({ theme }: { theme: ReflectionTheme }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
      {renderThemeSvg(theme)}
      {/* Lapisan foto atmosferik halus agar serasi dengan kartu Jelajahi */}
      <img
        src={THEME_PHOTO_MAP[theme]}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
      />
      {/* Gradient overlay untuk menjaga kontras & keterbacaan teks */}
      <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/65 to-emerald-950/40" />
    </div>
  )
}

export function MalamBackground() {
  return <ReflectionCardBackground theme="crescent-night" />
}

export function SenjaBackground() {
  return <ReflectionCardBackground theme="calm-sea" />
}

export function PolaBackground() {
  return <ReflectionCardBackground theme="wudhu-courtyard" />
}
