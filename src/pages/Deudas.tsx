import { useEffect, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import { centsToEUR } from '../lib/money'
import { crearDeuda, listDeudas } from '../lib/queries'

export function Deudas() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deudas, setDeudas] = useState<any[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function recargar() {
    setDeudas(await listDeudas())
  }

  useEffect(() => {
    recargar().catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      const total = Math.round(Number(form.get('total') || 0) * 100)
      await crearDeuda({
        nombre: String(form.get('nombre')),
        total_centimos: total,
        resto_centimos: total,
        cuota_centimos: form.get('cuota') ? Math.round(Number(form.get('cuota')) * 100) : null,
        interes_pct: form.get('interes') ? Number(form.get('interes')) : null,
        vencimiento: String(form.get('vencimiento') || '') || null,
      })
      setMostrarForm(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la deuda.')
    }
  }

  // Estrategia avalancha: ordenar por interés efectivo descendente, para saber a cuál
  // destinar el extra primero (doc sección 5).
  const ordenAvalancha = [...deudas].sort((a, b) => (b.interes_pct ?? 0) - (a.interes_pct ?? 0))

  return (
    <div className="flex flex-col gap-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Deudas</h1>
        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="rounded-full bg-(--color-dorado) px-3 py-1.5 text-xs font-semibold text-(--color-azul-noche)"
        >
          + Deuda
        </button>
      </div>

      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      {mostrarForm && (
        <GlassPanel className="p-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-2 text-sm">
            <input name="nombre" required placeholder="Nombre" className="campo" />
            <input name="total" type="number" step="0.01" required placeholder="Total (€)" className="campo" />
            <input name="cuota" type="number" step="0.01" placeholder="Cuota (€)" className="campo" />
            <input name="interes" type="number" step="0.01" placeholder="Interés mensual efectivo (%)" className="campo" />
            <input name="vencimiento" type="date" className="campo" />
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      {ordenAvalancha.length > 0 && (
        <GlassPanel className="p-4 text-sm">
          Prioridad avalancha: destina el dinero extra primero a{' '}
          <strong>{ordenAvalancha[0].nombre}</strong> (mayor interés efectivo).
        </GlassPanel>
      )}

      <div className="flex flex-col gap-3">
        {deudas.map((d) => {
          const progreso = d.total_centimos > 0 ? 1 - d.resto_centimos / d.total_centimos : 0
          return (
            <BentoCard key={d.id} tint="salvia">
              <div className="flex justify-between">
                <p className="font-semibold text-[#1a2440]">{d.nombre}</p>
                <p className="text-sm text-[#55608a]">{d.estado}</p>
              </div>
              <p className="mt-1 text-sm">
                Total {centsToEUR(d.total_centimos)} · Resto {centsToEUR(d.resto_centimos)} · Cuota{' '}
                {d.cuota_centimos ? centsToEUR(d.cuota_centimos) : '—'}
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-white/40">
                <div
                  className="h-2 rounded-full bg-(--color-azul-noche)"
                  style={{ width: `${Math.round(progreso * 100)}%` }}
                />
              </div>
            </BentoCard>
          )
        })}
        {deudas.length === 0 && <p className="text-sm text-white/50">Sin deudas registradas.</p>}
      </div>
    </div>
  )
}
