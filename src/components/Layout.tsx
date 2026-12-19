import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Home,
  Wallet,
  TrendingDown,
  Users,
  PiggyBank,
  FileText,
  HeartPulse,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from './Logo'
import { TopBar } from './TopBar'

const NAV_MOVIL: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/hoy', label: 'Hoy', icon: Home },
  { to: '/dinero', label: 'Dinero', icon: Wallet },
  { to: '/deudas', label: 'Deudas', icon: TrendingDown },
  { to: '/salud', label: 'Salud', icon: HeartPulse },
  { to: '/mas', label: 'Más', icon: Settings },
]

const NAV_ESCRITORIO: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/hoy', label: 'Hoy', icon: Home },
  { to: '/dinero', label: 'Dinero', icon: Wallet },
  { to: '/deudas', label: 'Deudas', icon: TrendingDown },
  { to: '/san', label: 'San', icon: Users },
  { to: '/prestamos', label: 'Préstamos', icon: PiggyBank },
  { to: '/documentos', label: 'Documentos', icon: FileText },
  { to: '/salud', label: 'Salud', icon: HeartPulse },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
]

const TITULOS: Record<string, string> = {
  '/hoy': 'Hoy',
  '/dinero': 'Dinero',
  '/deudas': 'Deudas',
  '/san': 'San',
  '/prestamos': 'Préstamos',
  '/documentos': 'Documentos',
  '/salud': 'Salud',
  '/mas': 'Más',
  '/ajustes': 'Ajustes',
}

export function Layout() {
  const { pathname } = useLocation()
  const titulo = TITULOS[pathname] ?? 'Norte'

  return (
    <div className="min-h-dvh bg-(--color-azul-noche) text-white">
      <div className="mx-auto flex min-h-dvh max-w-6xl">
        {/* Navegación de escritorio: panel lateral azul oscuro */}
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 border-r border-white/10 bg-[color-mix(in_srgb,var(--color-cristal-azul)_55%,var(--color-azul-noche))] p-4 md:flex">
          <div className="mb-6 flex items-center gap-2 px-2">
            <Logo />
            <span className="text-sm font-semibold tracking-[0.2em]">NORTE</span>
          </div>
          {NAV_ESCRITORIO.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-(--color-perla-calida) text-[#1a2440]'
                    : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </aside>

        {/* Contenido */}
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">
          <TopBar titulo={titulo} />
          <Outlet />
        </main>
      </div>

      {/* Navegación móvil: barra inferior con iconos */}
      <nav className="fixed inset-x-4 bottom-4 z-20 flex justify-between gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-cristal-azul)_65%,var(--color-azul-noche))] p-1.5 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.7)] md:hidden">
        {NAV_MOVIL.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'bg-(--color-perla-calida) text-[#1a2440]' : 'text-white/70'
              }`
            }
          >
            <item.icon className="h-5 w-5" strokeWidth={2} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
