import { Bell, Search } from 'lucide-react'

/** Barra superior tipo cápsula: título de la sección + accesos a buscar y notificaciones. */
export function TopBar({ titulo }: { titulo: string }) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-full bg-gradient-to-r from-(--color-cristal-azul) to-[color-mix(in_srgb,var(--color-cristal-azul)_40%,var(--color-azul-noche))] px-5 py-3 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)]">
      <h1 className="text-lg font-semibold text-white">{titulo}</h1>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Buscar"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/15"
        >
          <Search className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Notificaciones"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/15"
        >
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
