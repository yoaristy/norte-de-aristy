import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { hasBiometricRegistered, verifyBiometric } from '../lib/biometric'

interface AuthContextValue {
  session: Session | null
  user: User | null
  loading: boolean
  /** true si hay sesión pero aún falta verificar la huella/Face ID en este dispositivo */
  locked: boolean
  biometricEnabled: boolean
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  /** Envía un código de 6 dígitos al correo para entrar sin contraseña. */
  sendLoginCode: (email: string) => Promise<{ error: string | null }>
  /** Comprueba el código recibido por correo y entra. */
  verifyLoginCode: (email: string, code: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  /** Pide la huella/Face ID para desbloquear. Devuelve si tuvo éxito. */
  unlock: () => Promise<boolean>
  /** Vuelve a bloquear la app (por ejemplo, al pasar a segundo plano). */
  lock: () => void
  setBiometricEnabled: (enabled: boolean) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// Tras este tiempo en segundo plano, se vuelve a pedir la huella al volver.
const BLOQUEO_TRAS_SEGUNDOS_EN_SEGUNDO_PLANO = 60

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [locked, setLocked] = useState(false)
  const [biometricEnabled, setBiometricEnabledState] = useState(false)
  const ocultadaDesde = useRef<number | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session
      setSession(s)
      const enabled = s ? hasBiometricRegistered(s.user.id) : false
      setBiometricEnabledState(enabled)
      setLocked(enabled)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        const enabled = newSession ? hasBiometricRegistered(newSession.user.id) : false
        setBiometricEnabledState(enabled)
        // Justo tras iniciar sesión con contraseña no hace falta volver a pedir la huella.
        setLocked(false)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  // Vuelve a bloquear si la app estuvo bastante rato oculta (en segundo plano).
  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        ocultadaDesde.current = Date.now()
        return
      }
      if (document.visibilityState === 'visible' && ocultadaDesde.current !== null) {
        const segundos = (Date.now() - ocultadaDesde.current) / 1000
        ocultadaDesde.current = null
        if (segundos >= BLOQUEO_TRAS_SEGUNDOS_EN_SEGUNDO_PLANO && biometricEnabled) {
          setLocked(true)
        }
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [biometricEnabled])

  async function signInWithPassword(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  async function signUp(email: string, password: string) {
    const { error } = await supabase.auth.signUp({ email, password })
    return { error: error?.message ?? null }
  }

  async function sendLoginCode(email: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    })
    return { error: error?.message ?? null }
  }

  async function verifyLoginCode(email: string, code: string) {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' })
    return { error: error?.message ?? null }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  async function unlock() {
    if (!session) return false
    const ok = await verifyBiometric(session.user.id)
    if (ok) setLocked(false)
    return ok
  }

  function lock() {
    if (biometricEnabled) setLocked(true)
  }

  function setBiometricEnabled(enabled: boolean) {
    setBiometricEnabledState(enabled)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        locked,
        biometricEnabled,
        signInWithPassword,
        signUp,
        sendLoginCode,
        verifyLoginCode,
        signOut,
        unlock,
        lock,
        setBiometricEnabled,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
