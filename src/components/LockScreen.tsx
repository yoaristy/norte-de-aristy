import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Logo } from './Logo'
import { GlassPanel } from './Panel'

export function LockScreen() {
  const { unlock, signOut } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [probando, setProbando] = useState(false)

  async function intentar() {
    setError(null)
    setProbando(true)
    const ok = await unlock()
    setProbando(false)
    if (!ok) setError('No se ha reconocido. Inténtalo de nuevo.')
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-(--color-azul-noche) px-4 text-white">
      <div className="flex flex-col items-center gap-2">
        <Logo size={36} />
        <span className="text-sm font-semibold tracking-[0.3em]">NORTE</span>
      </div>
      <GlassPanel className="flex w-full max-w-sm flex-col items-center gap-4 p-8 text-center">
        <button
          onClick={intentar}
          disabled={probando}
          aria-label="Desbloquear con huella o Face ID"
          className="flex h-20 w-20 items-center justify-center rounded-full bg-(--color-dorado) text-(--color-azul-noche) transition-transform active:scale-95 disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10">
            <path
              d="M12 2a7 7 0 0 0-7 7c0 2.1.3 3.9.8 5.4M12 2a7 7 0 0 1 7 7c0 1.2-.1 2.3-.2 3.3M12 6a3 3 0 0 0-3 3c0 4-1 7-3 9.5M12 6a3 3 0 0 1 3 3c0 .7 0 1.3-.1 1.9M9.5 20a14 14 0 0 0 2.2-3M15.5 15.5c-.4 2-1.2 3.6-2.3 5"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div>
          <p className="font-medium">App bloqueada</p>
          <p className="mt-1 text-sm text-white/60">
            {probando ? 'Comprobando…' : 'Toca el icono y usa tu huella o Face ID'}
          </p>
        </div>
        {error && <p className="text-sm text-red-300">{error}</p>}
        <button
          type="button"
          onClick={() => signOut()}
          className="mt-2 text-xs text-white/50 underline-offset-2 hover:underline"
        >
          Salir y entrar con correo y contraseña
        </button>
      </GlassPanel>
    </div>
  )
}
