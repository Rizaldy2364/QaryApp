import { cn } from '../../../lib/utils'

export type DoaIllustrationKind =
  | 'sleep-night'
  | 'sleep-morning'
  | 'eat-before'
  | 'eat-after'
  | 'drink'
  | 'bathroom'
  | 'wudhu-adzan'
  | 'home'
  | 'mosque'
  | 'clothing'
  | 'travel'
  | 'weather'
  | 'family'
  | 'protection'
  | 'ornament'

function resolveDoaIllustrationKind(
  categoryId: string,
  doaTitle?: string,
): DoaIllustrationKind {
  const title = (doaTitle ?? '').toLowerCase()

  if (title.includes('bangun tidur')) return 'sleep-morning'
  if (title.includes('sebelum tidur') || categoryId === 'tidur') return 'sleep-night'

  if (title.includes('minum')) return 'drink'
  if (title.includes('sesudah makan') || title.includes('selesai makan')) {
    return 'eat-after'
  }
  if (
    title.includes('sebelum makan') ||
    title.includes('basmallah') ||
    title.includes('buka puasa') ||
    categoryId === 'makan-minum'
  ) {
    return 'eat-before'
  }

  if (categoryId === 'kamar-mandi') return 'bathroom'
  if (categoryId === 'wudhu-shalat') return 'wudhu-adzan'
  if (categoryId === 'rumah') return 'home'
  if (categoryId === 'masjid') return 'mosque'
  if (categoryId === 'pakaian') return 'clothing'
  if (categoryId === 'perjalanan') return 'travel'
  if (categoryId === 'alam') return 'weather'
  if (categoryId === 'akhlak-sosial') return 'family'
  if (categoryId === 'perlindungan-kesulitan') return 'protection'

  return 'ornament'
}

interface DoaHeaderIllustrationProps {
  categoryId: string
  doaTitle?: string
  className?: string
}

/**
 * Ilustrasi SVG tematik halus di latar belakang header Doa.
 * Menggunakan warna putih/emas transparan agar teks header tetap tajam & kontras.
 */
export function DoaHeaderIllustration({
  categoryId,
  doaTitle,
  className,
}: DoaHeaderIllustrationProps) {
  const kind = resolveDoaIllustrationKind(categoryId, doaTitle)

  return (
    <div
      key={kind}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden animate-tab-enter',
        className,
      )}
    >
      {/* Overlay gradien lembut agar teks kiri tetap kontras tinggi */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B2E20]/75 via-[#176340]/35 to-transparent" />

      <svg
        viewBox="0 0 220 140"
        className="absolute right-0 bottom-0 h-full w-48 sm:w-56 text-white/20"
        fill="none"
      >
        {kind === 'sleep-night' && (
          <g>
            {/* Bulan sabit & bintang samar */}
            <path
              d="M168 18C161 19 156 25 156 32C156 39 162 45 169 45C172 45 175 44 177 42C171 41 167 36 167 30C167 24 170 20 175 18C173 17.5 170.5 17.5 168 18Z"
              fill="#E0B863"
              fillOpacity="0.45"
            />
            <circle cx="136" cy="24" r="2" fill="currentColor" />
            <circle cx="192" cy="36" r="1.5" fill="currentColor" />
            {/* Ranjang, bantal & selimut */}
            <rect x="64" y="96" width="128" height="16" rx="4" fill="currentColor" />
            <rect x="64" y="68" width="10" height="54" rx="3" fill="currentColor" />
            <rect x="182" y="84" width="10" height="38" rx="3" fill="currentColor" />
            <rect x="78" y="80" width="28" height="14" rx="6" fill="#F7F5EC" fillOpacity="0.32" />
            <path
              d="M108 82H176C180 82 182 85 182 89V96H108V82Z"
              fill="currentColor"
              fillOpacity="0.85"
            />
          </g>
        )}

        {kind === 'sleep-morning' && (
          <g>
            {/* Cahaya matahari pagi lembut */}
            <circle cx="172" cy="34" r="16" fill="#E0B863" fillOpacity="0.4" />
            <circle cx="172" cy="34" r="26" stroke="#E0B863" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="4 4" />
            {/* Ranjang, bantal & selimut */}
            <rect x="64" y="96" width="128" height="16" rx="4" fill="currentColor" />
            <rect x="64" y="68" width="10" height="54" rx="3" fill="currentColor" />
            <rect x="182" y="84" width="10" height="38" rx="3" fill="currentColor" />
            <rect x="78" y="80" width="28" height="14" rx="6" fill="#F7F5EC" fillOpacity="0.35" />
            <path
              d="M108 84H176C180 84 182 87 182 91V96H108V84Z"
              fill="currentColor"
              fillOpacity="0.85"
            />
          </g>
        )}

        {kind === 'eat-before' && (
          <g>
            {/* Piring berisi makanan */}
            <circle cx="136" cy="76" r="42" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.16" />
            <circle cx="136" cy="76" r="28" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="128" cy="72" r="9" fill="#E0B863" fillOpacity="0.4" />
            <circle cx="146" cy="78" r="8" fill="currentColor" fillOpacity="0.45" />
            <circle cx="133" cy="88" r="6" fill="currentColor" fillOpacity="0.35" />
            {/* Garpu (kiri) & Sendok (kanan) */}
            <path d="M78 44V64M74 44V58M82 44V58M78 64V110" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <ellipse cx="194" cy="54" rx="7" ry="11" fill="currentColor" />
            <path d="M194 65V110" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {kind === 'eat-after' && (
          <g>
            {/* Piring kosong dengan sisa tulang di tengah */}
            <circle cx="136" cy="76" r="42" stroke="currentColor" strokeWidth="4" fill="currentColor" fillOpacity="0.12" />
            <circle cx="136" cy="76" r="29" stroke="currentColor" strokeWidth="1.8" />
            {/* Sisa tulang */}
            <path d="M120 76H152" stroke="#E0B863" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
            <circle cx="118" cy="73" r="3.5" fill="#E0B863" fillOpacity="0.55" />
            <circle cx="118" cy="79" r="3.5" fill="#E0B863" fillOpacity="0.55" />
            <circle cx="154" cy="73" r="3.5" fill="#E0B863" fillOpacity="0.55" />
            <circle cx="154" cy="79" r="3.5" fill="#E0B863" fillOpacity="0.55" />
            {/* Sendok di samping */}
            <ellipse cx="194" cy="54" rx="7" ry="11" fill="currentColor" />
            <path d="M194 65V110" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {kind === 'drink' && (
          <g>
            {/* Gelas berisi air dengan gelombang & tetesan */}
            <path
              d="M114 40H168L160 114C159.5 117.5 156.5 120 153 120H129C125.5 120 122.5 117.5 122 114L114 40Z"
              stroke="currentColor"
              strokeWidth="4"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <path
              d="M118 68Q130 62 141 68T164 68L160 114C159.5 117.5 156.5 120 153 120H129C125.5 120 122.5 117.5 122 114L118 68Z"
              fill="#E0B863"
              fillOpacity="0.32"
            />
            <path
              d="M141 18C141 18 149 27 149 32C149 36.4 145.4 40 141 40C136.6 40 133 36.4 133 32C133 27 141 18 141 18Z"
              fill="currentColor"
              fillOpacity="0.5"
            />
          </g>
        )}

        {kind === 'bathroom' && (
          <g>
            {/* Keran air & tetesan */}
            <path d="M96 58H146C155 58 162 65 162 74V80H148V74C148 72 147 71 145 71H96V58Z" fill="currentColor" />
            <rect x="112" y="42" width="18" height="6" rx="3" fill="#E0B863" fillOpacity="0.5" />
            <rect x="119" y="48" width="4" height="10" fill="currentColor" />
            <path
              d="M155 90C155 90 162 100 162 105C162 108.9 158.9 112 155 112C151.1 112 148 108.9 148 105C148 100 155 90 155 90Z"
              fill="#E0B863"
              fillOpacity="0.45"
            />
          </g>
        )}

        {kind === 'wudhu-adzan' && (
          <g>
            {/* Tetesan air wudhu & gelombang cahaya */}
            <path
              d="M142 30C142 30 162 56 162 72C162 83 153 92 142 92C131 92 122 83 122 72C122 56 142 30 142 30Z"
              fill="currentColor"
              fillOpacity="0.3"
              stroke="currentColor"
              strokeWidth="3"
            />
            <circle cx="142" cy="70" r="36" stroke="#E0B863" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="5 5" />
            <circle cx="142" cy="70" r="50" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
          </g>
        )}

        {kind === 'home' && (
          <g>
            {/* Siluet rumah & pintu lengkung */}
            <path d="M84 72L142 28L200 72V128H84V72Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M128 128V96C128 88.3 134.3 82 142 82C149.7 82 156 88.3 156 96V128H128Z" fill="#E0B863" fillOpacity="0.4" />
            <rect x="100" y="84" width="16" height="16" rx="3" fill="currentColor" fillOpacity="0.45" />
          </g>
        )}

        {kind === 'mosque' && (
          <g>
            {/* Kubah & menara masjid */}
            <rect x="176" y="42" width="12" height="86" fill="currentColor" />
            <path d="M174 42L182 24L190 42Z" fill="#E0B863" fillOpacity="0.55" />
            <path d="M98 92C98 66 118 50 136 50C154 50 174 66 174 92Z" fill="currentColor" fillOpacity="0.4" />
            <rect x="92" y="92" width="88" height="36" fill="currentColor" fillOpacity="0.28" />
            <path d="M126 128V106C126 100.5 130.5 96 136 96C141.5 96 146 100.5 146 106V128H126Z" fill="#E0B863" fillOpacity="0.45" />
          </g>
        )}

        {kind === 'clothing' && (
          <g>
            {/* Siluet pakaian & gantungan */}
            <path d="M132 32C132 26.5 136.5 22 142 22C147.5 22 152 26.5 152 32" stroke="#E0B863" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
            <path d="M142 32L108 50L116 68L124 64V116H160V64L168 68L176 50L142 32Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          </g>
        )}

        {kind === 'travel' && (
          <g>
            {/* Jalan berkelok & kompas */}
            <circle cx="164" cy="48" r="24" stroke="#E0B863" strokeOpacity="0.45" strokeWidth="2.5" />
            <path d="M164 32L170 48L164 64L158 48Z" fill="#E0B863" fillOpacity="0.5" />
            <path d="M72 132C94 98 118 98 134 116C148 132 174 116 198 86" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            <path d="M72 132C94 98 118 98 134 116C148 132 174 116 198 86" stroke="#F7F5EC" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="6 6" />
          </g>
        )}

        {kind === 'weather' && (
          <g>
            {/* Awan & rintik hujan */}
            <path d="M98 70C98 58 107.5 48.5 119.5 48.5C122.8 39 131.8 32 142.5 32C155.8 32 166.7 42 168 55C177.2 56.2 184.5 64 184.5 73.5C184.5 83.8 176.2 92 166 92H118C107 92 98 82.2 98 70Z" fill="currentColor" fillOpacity="0.35" />
            <path d="M118 102L112 118M140 102L134 118M162 102L156 118" stroke="#E0B863" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {kind === 'family' && (
          <g>
            {/* Dua figur & hati kebersamaan */}
            <circle cx="122" cy="58" r="14" fill="currentColor" fillOpacity="0.35" />
            <path d="M98 112C98 94 108.5 82 122 82C135.5 82 146 94 146 112" fill="currentColor" fillOpacity="0.3" />
            <circle cx="164" cy="64" r="11" fill="currentColor" fillOpacity="0.35" />
            <path d="M144 112C144 97 152.5 87 164 87C175.5 87 184 97 184 112" fill="currentColor" fillOpacity="0.3" />
            <path d="M143 44C140 40 134 40 134 46C134 51 143 57 143 57C143 57 152 51 152 46C152 40 146 40 143 44Z" fill="#E0B863" fillOpacity="0.55" />
          </g>
        )}

        {kind === 'protection' && (
          <g>
            {/* Perisai pelindung & bintang */}
            <path
              d="M142 26L182 42V72C182 96 164 116 142 124C120 116 102 96 102 72V42L142 26Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="3.5"
            />
            <path
              d="M142 46L147 62H164L150 72L155 88L142 78L129 88L134 72L120 62H137Z"
              fill="#E0B863"
              fillOpacity="0.45"
            />
          </g>
        )}

        {kind === 'ornament' && (
          <g>
            {/* Ornamen Rub el-Hizb Islami */}
            <rect x="110" y="38" width="64" height="64" rx="6" stroke="currentColor" strokeWidth="3" fill="currentColor" fillOpacity="0.14" />
            <rect x="110" y="38" width="64" height="64" rx="6" transform="rotate(45 142 70)" stroke="#E0B863" strokeOpacity="0.45" strokeWidth="3" />
            <circle cx="142" cy="70" r="14" fill="currentColor" fillOpacity="0.3" />
          </g>
        )}
      </svg>
    </div>
  )
}
