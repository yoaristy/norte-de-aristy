import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'
import { GlassPanel } from '../components/Panel'

export function Login() {
  const { signInWithPassword, signUp } = useAuth()
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setAviso(null)
    setCargando(true)
    const { error } =
      modo === 'entrar' ? await signInWithPassword(email, password) : await signUp(email, password)
    setCargando(false)
    if (error) {
      setError(error)
      return
    }
    if (modo === 'crear') {
      setAviso('Cuenta creada. Revisa tu correo para confirmarla antes de entrar.')
    }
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
        </GlassPanel>
      </div>
    </div>
  )
}
