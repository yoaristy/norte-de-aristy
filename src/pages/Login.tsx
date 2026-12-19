import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'
import { GlassPanel } from '../components/Panel'
import { isBiometricAvailable, hasBiometricRegistered, registerBiometric } from '../lib/biometric'
import { hasPinRegistered, registerPin } from '../lib/pinlock'

export function Login() {
  const { session, signInWithPassword, signUp, setBiometricEnabled, setPinEnabled } = useAuth()
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar')
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const [ofrecerAccesoRapido, setOfrecerAccesoRapido] = useState(false)
  const [huellaDisponible, setHuellaDisponible] = useState(false)
  const [activando, setActivando] = useState(false)
  const [creandoPin, setCreandoPin] = useState(false)
  const [pin1, setPin1] = useState('')
  const [pin2, setPin2] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setAviso(null)
    setCargando(true)
    if (modo === 'crear' && !nombre.trim()) {
      setError('Escribe tu nombre.')
      setCargando(false)
      return
    }
    const { error } =
      modo === 'entrar'
        ? await signInWithPassword(email, password)
        : await signUp(email, password, nombre)
    setCargando(false)
    if (error) {
      setError(error)
      return
    }
    if (modo === 'crear') {
      setAviso('Cuenta creada. Revisa tu correo para confirmarla antes de entrar.')
    }
  }

  // Tras iniciar sesión, si en este dispositivo aún no hay huella ni código
  // configurados, se ofrece activar uno de los dos (no se fuerza).
  useEffect(() => {
    if (!session) return
    const yaTieneAlgo = hasBiometricRegistered(session.user.id) || hasPinRegistered(session.user.id)
    if (yaTieneAlgo) return
    isBiometricAvailable().then((disponible) => {
      setHuellaDisponible(disponible)
      setOfrecerAccesoRapido(true)
    })
  }, [session])

  async function activarHuella() {
    if (!session) return
    setActivando(true)
    setError(null)
    try {
      await registerBiometric(session.user.id, session.user.email ?? '')
      setBiometricEnabled(true)
      setOfrecerAccesoRapido(false)
    } catch {
      setError('No se pudo activar la huella en este dispositivo.')
    } finally {
      setActivando(false)
    }
  }

  async function crearPin(e: FormEvent) {
    e.preventDefault()
    if (!session) return
    setError(null)
    if (!/^\d{6}$/.test(pin1)) {
      setError('El código debe tener 6 dígitos.')
      return
    }
    if (pin1 !== pin2) {
      setError('Los dos códigos no coinciden.')
      return
    }
    setActivando(true)
    try {
      await registerPin(session.user.id, pin1)
      setPinEnabled(true)
      setOfrecerAccesoRapido(false)
    } catch {
      setError('No se pudo guardar el código en este dispositivo.')
    } finally {
      setActivando(false)
    }
  }

  if (session && ofrecerAccesoRapido) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-(--color-azul-noche) px-4 text-white">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-2">
            <Logo size={36} />
            <span className="text-sm font-semibold tracking-[0.3em]">NORTE</span>
          </div>
          <GlassPanel className="flex flex-col items-center gap-4 p-6 text-center">
            {!creandoPin ? (
              <>
                <h1 className="text-lg font-semibold">Acceso rápido en este dispositivo</h1>
                <p className="text-sm text-white/60">
                  Así no tendrás que escribir tu correo y contraseña cada vez que abras Norte aquí.
                </p>
                {error && <p className="text-sm text-red-300">{error}</p>}
                {huellaDisponible && (
                  <button
                    onClick={activarHuella}
                    disabled={activando}
                    className="w-full rounded-full bg-(--color-dorado) px-4 py-3 text-sm font-semibold text-(--color-azul-noche) disabled:opacity-60"
                  >
                    {activando ? 'Un momento…' : 'Usar huella o Face ID'}
                  </button>
                )}
                <button
                  onClick={() => {
                    setError(null)
                    setCreandoPin(true)
                  }}
                  className="w-full rounded-full border border-white/20 px-4 py-3 text-sm font-semibold text-white/90"
                >
                  Crear un código de 6 dígitos
                </button>
                <button
                  type="button"
                  onClick={() => setOfrecerAccesoRapido(false)}
                  className="text-xs text-white/50 underline-offset-2 hover:underline"
                >
                  Ahora no
                </button>
              </>
            ) : (
              <form onSubmit={crearPin} className="flex w-full flex-col gap-3 text-left">
                <h1 className="text-center text-lg font-semibold">Crea tu código</h1>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Nuevo código de 6 dígitos"
                  value={pin1}
                  onChange={(e) => setPin1(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-center text-lg tracking-[0.3em] outline-none placeholder:text-sm placeholder:tracking-normal placeholder:text-white/40 focus:border-(--color-dorado)"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Repite el código"
                  value={pin2}
                  onChange={(e) => setPin2(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-center text-lg tracking-[0.3em] outline-none placeholder:text-sm placeholder:tracking-normal placeholder:text-white/40 focus:border-(--color-dorado)"
                />
                {error && <p className="text-center text-sm text-red-300">{error}</p>}
                <button
                  type="submit"
                  disabled={activando}
                  className="mt-1 rounded-full bg-(--color-dorado) px-4 py-3 text-sm font-semibold text-(--color-azul-noche) disabled:opacity-60"
                >
                  {activando ? 'Un momento…' : 'Guardar código'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreandoPin(false)
                    setError(null)
                  }}
                  className="text-center text-xs text-white/50 underline-offset-2 hover:underline"
                >
                  Volver
                </button>
              </form>
            )}
          </GlassPanel>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-(--color-azul-noche) px-4 text-white">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <Logo size={36} />
          <span className="text-sm font-semibold tracking-[0.3em]">NORTE</span>
        </div>
        <GlassPanel className="p-6">
          <h1 className="mb-1 text-xl font-semibold">
            {modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
          </h1>
          <p className="mb-5 text-sm text-white/60">
            Tu vida con rumbo, propósito y organización.
          </p>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            {modo === 'crear' && (
              <input
                type="text"
                required
                placeholder="Tu nombre"
                autoComplete="given-name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-white/40 focus:border-(--color-dorado)"
              />
            )}
            <input
              type="email"
              required
              placeholder="Correo"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-white/40 focus:border-(--color-dorado)"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Contraseña"
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none placeholder:text-white/40 focus:border-(--color-dorado)"
            />
            {error && <p className="text-sm text-red-300">{error}</p>}
            {aviso && <p className="text-sm text-emerald-300">{aviso}</p>}
            <button
              type="submit"
              disabled={cargando}
              className="mt-2 rounded-full bg-(--color-dorado) px-4 py-3 text-sm font-semibold text-(--color-azul-noche) transition-opacity disabled:opacity-60"
            >
              {cargando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => setModo(modo === 'entrar' ? 'crear' : 'entrar')}
            className="mt-4 w-full text-center text-xs text-white/60 underline-offset-2 hover:underline"
          >
            {modo === 'entrar' ? '¿Primera vez? Crea tu cuenta' : 'Ya tengo cuenta'}
          </button>
          <button
            type="button"
            disabled={cargando}
            onClick={async () => {
              setError(null)
              setAviso(null)
              setCargando(true)
              const { error } = await signInWithPassword('demo@norte.app', 'norte-demo-2026')
              setCargando(false)
              if (error) setError(error)
            }}
            className="mt-3 w-full rounded-full border border-dashed border-white/25 px-4 py-2.5 text-xs font-semibold text-white/70 transition-colors hover:border-white/40 hover:text-white"
          >
            Entrar en modo demo (datos de prueba)
          </button>
        </GlassPanel>
      </div>
    </div>
  )
}
