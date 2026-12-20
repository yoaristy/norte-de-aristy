import { useMemo, useState } from 'react'
import { GlassPanel } from './Panel'
import { centsToEUR } from '../lib/money'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Movimiento = any

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function nombreMes(fecha: Date): string {
  return MESES[fecha.getMonth()]
}

function inicioSemanaISO(fecha: Date): string {
  const d = new Date(fecha)
  const dia = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - dia)
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

/** Barras de entra/sale por mes o por semana, calculadas a partir de los movimientos ya cargados. */
export function FlujoPrevisto({ movimientos }: { movimientos: Movimiento[] }) {
  const [modo, setModo] = useState<'semanal' | 'mensual'>('mensual')

  const barras = useMemo(() => {
    const grupos = new Map<string, { label: string; entra: number; sale: number; orden: number }>()
    for (const m of movimientos) {
      const fecha = new Date(m.fecha)
      const clave = modo === 'mensual' ? `${fecha.getFullYear()}-${fecha.getMonth()}` : inicioSemanaISO(fecha)
      const label = modo === 'mensual' ? nombreMes(fecha) : `S${clave.slice(8, 10)}`
      const orden = modo === 'mensual' ? fecha.getFullYear() * 12 + fecha.getMonth() : new Date(clave).getTime()
      if (!grupos.has(clave)) grupos.set(clave, { label, entra: 0, sale: 0, orden })
      const g = grupos.get(clave)!
      if (m.direccion === 'ingreso') g.entra += m.importe_centimos
      else if (m.direccion === 'gasto') g.sale += Math.abs(m.importe_centimos)
    }
    return Array.from(grupos.values())
      .sort((a, b) => a.orden - b.orden)
      .slice(-6)
  }, [movimientos, modo])

  const max = Math.max(1, ...barras.flatMap((b) => [b.entra, b.sale]))

  return (
    <GlassPanel className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/80">Flujo previsto</h2>
        <div className="flex rounded-full bg-white/10 p-0.5 text-xs">
          {(['semanal', 'mensual'] as const).map((opcion) => (
            <button
              key={opcion}
              type="button"
              onClick={() => setModo(opcion)}
              className={`rounded-full px-3 py-1 font-medium capitalize transition-colors ${
                modo === opcion ? 'bg-(--color-perla-calida) text-[#1a2440]' : 'text-white/60'
              }`}
            >
              {opcion}
            </button>
          ))}
        </div>
      </div>

      {barras.length === 0 ? (
        <p className="text-sm text-white/50">Aún no hay movimientos suficientes para el gráfico.</p>
      ) : (
        <>
          <div className="flex h-32 items-end gap-3">
            {barras.map((b) => (
              <div key={b.label} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-24 w-full items-end justify-center gap-1">
                  <div
                    className="w-2.5 rounded-t-full bg-emerald-400/80"
                    style={{ height: `${Math.max(4, (b.entra / max) * 96)}px` }}
                    title={`Entra ${centsToEUR(b.entra)}`}
                  />
                  <div
                    className="w-2.5 rounded-t-full bg-rose-300/80"
                    style={{ height: `${Math.max(4, (b.sale / max) * 96)}px` }}
                    title={`Sale ${centsToEUR(b.sale)}`}
                  />
                </div>
                <span className="text-[11px] text-white/50">{b.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" /> Entra
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-300/80" /> Sale
            </span>
          </div>
        </>
      )}
    </GlassPanel>
  )
}
