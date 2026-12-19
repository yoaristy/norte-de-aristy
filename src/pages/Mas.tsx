import { Link } from 'react-router-dom'
import { GlassPanel } from '../components/Panel'
import { useAuth } from '../context/AuthContext'

const ENLACES = [
  { to: '/san', label: 'San' },
  { to: '/prestamos', label: 'Préstamos que hago' },
  { to: '/documentos', label: 'Documentos' },
  { to: '/ajustes', label: 'Ajustes' },
]

export function Mas() {
  const { signOut } = useAuth()
  return (
    <div className="flex flex-col gap-3 text-white">
      <h1 className="text-xl font-semibold">Más</h1>
      <GlassPanel className="divide-y divide-white/10">
        {ENLACES.map((e) => (
          <Link key={e.to} to={e.to} className="block px-5 py-4 text-sm">
            {e.label}
          </Link>
        ))}
      </GlassPanel>
      <button
        onClick={() => signOut()}
        className="mt-2 rounded-full border border-white/20 px-4 py-3 text-sm text-white/80"
      >
        Cerrar sesión
      </button>
    </div>
  )
}
