import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { hasBiometricRegistered, verifyBiometric } from '../lib/biometric'
import { hasPinRegistered, verifyPin } from '../lib/pinlock'

interface AuthContextValue {
  session: Session | null
  user: User | null
  loading: boolean
  /** true si hay sesión pero aún falta verificar la huella/Face ID o el código en este dispositivo */
  locked: boolean
  biometricEnabled: boolean
  pinEnabled: boolean
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, nombre: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  /** Pide la huella/Face ID para desbloquear. Devuelve si tuvo éxito. */
  unlockWithBiometric: () => Promise<boolean>
  /** Comprueba el código de 6 dígitos para desbloquear. */
  unlockWithPin: (pin: string) => Promise<{ ok: boolean; error?: string }>
  /** Vuelve a bloquear la app (por ejemplo, al pasar a segundo plano). */
  lock: () => void
  setBiometricEnabled: (enabled: boolean) => void
  setPinEnabled: (enabled: boolean) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

// Tras este tiempo en segundo plano, se vuelve a pedir el desbloqueo al volver.
const BLOQUEO_TRAS_SEGUNDOS_EN_SEGUNDO_PLANO = 60

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [locked, setLocked] = useState(false)
  const [biometricEnabled, setBiometricEnabledState] = useState(false)
  const [pinEnabled, setPinEnabledState] = useState(false)
  const ocultadaDesde = useRef<number | null>(null)

  function cargarCerrojos(s: Session | null) {
    const biometria = s ? hasBiometricRegistered(s.user.id) : false
    const pin = s ? hasPinRegistered(s.user.id) : false
    setBiometricEnabledState(biometria)
    setPinEnabledState(pin)
    return biometria || pin
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session
      setSession(s)
      setLocked(cargarCerrojos(s))
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        cargarCerrojos(newSession)
        // Justo tras iniciar sesión con contraseña no hace falta volver a pedir el desbloqueo.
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
        if (segundos >= BLOQUEO_TRAS_SEGUNDOS_EN_SEGUNDO_PLANO && (biometricEnabled || pinEnabled)) {
          setLocked(true)
        }
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [biometricEnabled, pinEnabled])

  async function signInWithPassword(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  async function signUp(email: string, password: string, nombre: string) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: nombre.trim() } },
    })
    return { error: error?.message ?? null }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  async function unlockWithBiometric() {
    if (!session) return false
    const ok = await verifyBiometric(session.user.id)
    if (ok) setLocked(false)
    return ok
  }

  async function unlockWithPin(pin: string) {
    if (!session) return { ok: false, error: 'No hay sesión.' }
    const resultado = await verifyPin(session.user.id, pin)
    if (resultado.ok) setLocked(false)
    return resultado
  }

  function lock() {
    if (biometricEnabled || pinEnabled) setLocked(true)
  }

  function setBiometricEnabled(enabled: boolean) {
    setBiometricEnabledState(enabled)
  }

  function setPinEnabled(enabled: boolean) {
    setPinEnabledState(enabled)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        locked,
        biometricEnabled,
        pinEnabled,
        signInWithPassword,
        signUp,
        signOut,
        unlockWithBiometric,
        unlockWithPin,
        lock,
        setBiometricEnabled,
        setPinEnabled,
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
