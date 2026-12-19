import { useEffect, useState } from 'react'
import { GlassPanel } from '../components/Panel'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import type { Database } from '../types/database'
import {
  isBiometricAvailable,
  hasBiometricRegistered,
  registerBiometric,
  removeBiometric,
} from '../lib/biometric'

type TablaNorte = keyof Database['public']['Tables']

export function Ajustes() {
  const { user, signOut, biometricEnabled, setBiometricEnabled } = useAuth()
  const [exportando, setExportando] = useState(false)
  const [mensaje, setMensaje] = useState<string | null>(null)
  const [huellaDisponible, setHuellaDisponible] = useState(false)
  const [procesandoHuella, setProcesandoHuella] = useState(false)
  const [errorHuella, setErrorHuella] = useState<string | null>(null)

  useEffect(() => {
    isBiometricAvailable().then(setHuellaDisponible)
  }, [])

  async function alternarHuella() {
    if (!user) return
    setErrorHuella(null)
    setProcesandoHuella(true)
    try {
      if (hasBiometricRegistered(user.id)) {
        removeBiometric(user.id)
        setBiometricEnabled(false)
      } else {
        await registerBiometric(user.id, user.email ?? '')
        setBiometricEnabled(true)
      }
    } catch {
      setErrorHuella('No se pudo completar la operación en este dispositivo.')
    } finally {
      setProcesandoHuella(false)
    }
  }

  async function exportarDatos() {
    setExportando(true)
    setMensaje(null)
    try {
      const tablas: TablaNorte[] = [
        'cuentas',
        'movimientos',
        'deudas',
        'deuda_pagos',
        'san_grupos',
        'san_participantes',
        'san_movimientos',
        'prestamos',
        'prestamo_tranches',
        'prestamo_pagos',
        'documentos',
        'salud_registros',
        'medicacion',
        'medicacion_tomas',
      ]
      const resultado: Record<string, unknown> = {}
      for (const t of tablas) {
        const { data, error } = await supabase.from(t).select('*')
        if (error) throw error
        resultado[t] = data
      }
      const blob = new Blob([JSON.stringify(resultado, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `norte-exportacion-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      setMensaje('Exportación descargada.')
    } catch (e) {
      setMensaje(e instanceof Error ? e.message : 'No se pudo exportar.')
    } finally {
      setExportando(false)
    }
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      <h1 className="text-xl font-semibold">Ajustes</h1>
      <GlassPanel className="p-4 text-sm">
        <p className="text-white/60">Sesión iniciada como</p>
        <p className="font-medium">{user?.email}</p>
      </GlassPanel>

      {huellaDisponible && (
        <GlassPanel className="p-4">
          <h2 className="mb-1 text-sm font-semibold">Entrar con huella o Face ID</h2>
          <p className="mb-3 text-xs text-white/60">
            {biometricEnabled
              ? 'Activado en este dispositivo. Puedes desactivarlo cuando quieras.'
              : 'Desbloquea Norte en este dispositivo sin escribir tu contraseña.'}
          </p>
          <button
            onClick={alternarHuella}
            disabled={procesandoHuella}
            className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80 disabled:opacity-60"
          >
            {procesandoHuella ? 'Un momento…' : biometricEnabled ? 'Desactivar' : 'Activar'}
          </button>
          {errorHuella && <p className="mt-2 text-xs text-red-300">{errorHuella}</p>}
        </GlassPanel>
      )}

      <GlassPanel className="p-4">
        <h2 className="mb-1 text-sm font-semibold">Exportar mis datos</h2>
        <p className="mb-3 text-xs text-white/60">
          Descarga una copia completa en JSON de todos tus datos (cuentas, movimientos, deudas, San,
          préstamos, documentos y salud).
        </p>
        <button
          onClick={exportarDatos}
          disabled={exportando}
          className="rounded-full bg-(--color-dorado) px-4 py-2 text-sm font-semibold text-(--color-azul-noche) disabled:opacity-60"
        >
          {exportando ? 'Exportando…' : 'Exportar ahora'}
        </button>
        {mensaje && <p className="mt-2 text-xs text-white/70">{mensaje}</p>}
      </GlassPanel>

      <button
        onClick={() => signOut()}
        className="rounded-full border border-white/20 px-4 py-3 text-sm text-white/80"
      >
        Cerrar sesión
      </button>
    </div>
  )
}
