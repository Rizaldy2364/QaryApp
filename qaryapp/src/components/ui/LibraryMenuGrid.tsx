import { Link } from 'react-router'
import { BookOpen, Heart, CircleDot, ScrollText, type LucideIcon } from 'lucide-react'
import { Card } from './Card'

interface LibraryMenuItem {
  to: string
  label: string
  image: string
  Icon: LucideIcon
}

const LIBRARY_MENU_ITEMS: LibraryMenuItem[] = [
  {
    to: '/quran',
    label: "Al-Qur'an",
    image: '/images/menu-quran.jpg',
    Icon: BookOpen,
  },
  {
    to: '/doa',
    label: 'Doa',
    image: '/images/menu-doa.jpg',
    Icon: Heart,
  },
  {
    to: '/dzikir',
    label: 'Dzikir',
    image: '/images/menu-dzikir.jpg',
    Icon: CircleDot,
  },
  {
    to: '/hadits',
    label: 'Hadits',
    image: '/images/menu-hadits.jpg',
    Icon: ScrollText,
  },
]

export function LibraryMenuGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {LIBRARY_MENU_ITEMS.map(({ to, label, image, Icon }) => (
        <Link
          key={to}
          to={to}
          className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
        >
          <Card
            interactive
            className="relative flex flex-col items-center justify-center overflow-hidden p-3.5 text-center rounded-2xl border-white/15 bg-gradient-to-br from-[#175F3B] to-[#0B3128] shadow-xs transition-transform group-hover:scale-[1.02]"
          >
            {/* Foto latar atmosferik tanpa wajah manusia */}
            <img
              src={image}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Overlay gradien emerald gelap untuk kontras teks & ikon */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-emerald-950/90 via-emerald-950/45 to-black/15"
            />

            {/* Ikon glassmorphism & label putih */}
            <div className="relative z-10 mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-emerald-950/45 text-white shadow-sm backdrop-blur-md">
              <Icon className="h-5 w-5 stroke-[2]" />
            </div>
            <span className="relative z-10 text-xs font-semibold text-white drop-shadow-sm">
              {label}
            </span>
          </Card>
        </Link>
      ))}
    </div>
  )
}
