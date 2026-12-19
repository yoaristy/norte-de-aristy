import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { Logo } from './Logo'
import { GlassPanel } from './Panel'
import { FondoAurora } from './Fondo'

export function LockScreen() {
  const { biometricEnabled, pinEnabled, unlockWithBiometric, unlockWithPin, signOut } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [probando, setProbando] = useState(false)
  const [pin, setPin] = useState('')
  const [usarPin, setUsarPin] = useState(!biometricEnabled && pinEnabled)

  async function intentarHuella() {
    setError(null)
    setProbando(true)
    const ok = await unlockWithBiometric()
    setProbando(false)
    if (!ok) setError('No se ha reconocido. Inténtalo de nuevo.')
  }

  async function intentarPin(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setProbando(true)
    const resultado = await unlockWithPin(pin)
    setProbando(false)
    if (!resultado.ok) {
      setError(resultado.error ?? 'Código incorrecto.')
      setPin('')
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-(--color-azul-noche) px-4 text-white">
      <FondoAurora />
      <div className="flex flex-col items-center gap-2">
        <Logo size={36} />
        <span className="text-sm font-semibold tracking-[0.3em]">NORTE</span>
      </div>
      <GlassPanel className="flex w-full max-w-sm flex-col items-center gap-4 p-8 text-center">
        {!usarPin && biometricEnabled ? (
          <>
            <button
              onClick={intentarHuella}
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
          </>
        ) : (
          <form onSubmit={intentarPin} className="flex w-full flex-col items-center gap-3">
            <p className="font-medium">Introduce tu código</p>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              autoComplete="off"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-40 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none focus:border-(--color-dorado)"
            />
            <button
              type="submit"
              disabled={probando || pin.length !== 6}
              className="w-full rounded-full bg-(--color-dorado) px-4 py-3 text-sm font-semibold text-(--color-azul-noche) disabled:opacity-60"
            >
              {probando ? 'Comprobando…' : 'Desbloquear'}
            </button>
          </form>
        )}

        {error && <p className="text-sm text-red-300">{error}</p>}

        {biometricEnabled && pinEnabled && (
          <button
            type="button"
            onClick={() => {
              setUsarPin((v) => !v)
              setError(null)
            }}
            className="text-xs text-white/60 underline-offset-2 hover:underline"
          >
            {usarPin ? 'Usar huella o Face ID' : 'Usar código'}
          </button>
        )}

        <button
          type="button"
          onClick={() => signOut()}
          className="mt-1 text-xs text-white/50 underline-offset-2 hover:underline"
        >
          Salir y entrar con correo y contraseña
        </button>
      </GlassPanel>
    </div>
  )
}
