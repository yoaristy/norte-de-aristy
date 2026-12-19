import { NavLink, Outlet } from 'react-router-dom'
import { Logo } from './Logo'
import { FondoAurora } from './Fondo'

const NAV_MOVIL = [
  { to: '/hoy', label: 'Hoy' },
  { to: '/dinero', label: 'Dinero' },
  { to: '/deudas', label: 'Deudas' },
  { to: '/salud', label: 'Salud' },
  { to: '/mas', label: 'Más' },
]

const NAV_ESCRITORIO = [
  { to: '/hoy', label: 'Hoy' },
  { to: '/dinero', label: 'Dinero' },
  { to: '/deudas', label: 'Deudas' },
  { to: '/san', label: 'San' },
  { to: '/prestamos', label: 'Préstamos' },
  { to: '/documentos', label: 'Documentos' },
  { to: '/salud', label: 'Salud' },
  { to: '/ajustes', label: 'Ajustes' },
]

export function Layout() {
  return (
    <div className="min-h-dvh bg-(--color-azul-noche) text-white">
      <FondoAurora />
      <div className="mx-auto flex min-h-dvh max-w-6xl">
        {/* Navegación de escritorio: panel lateral cristal azul */}
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 border-r border-white/10 bg-(--color-cristal-azul)/40 p-4 backdrop-blur-2xl md:flex">
          <div className="mb-6 flex items-center gap-2 px-2">
            <Logo />
            <span className="text-sm font-semibold tracking-[0.2em]">NORTE</span>
          </div>
          {NAV_ESCRITORIO.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-(--color-perla-calida) text-[#1a2440]'
                    : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </aside>

        {/* Contenido */}
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Navegación móvil: barra inferior flotante de cristal */}
      <nav className="fixed inset-x-4 bottom-4 z-20 flex justify-between gap-1 rounded-full border border-white/15 bg-(--color-cristal-azul)/50 p-1.5 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.7)] backdrop-blur-2xl md:hidden">
        {NAV_MOVIL.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex min-h-11 flex-1 items-center justify-center rounded-full text-xs font-medium transition-colors ${
                isActive ? 'bg-(--color-perla-calida) text-[#1a2440]' : 'text-white/70'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
