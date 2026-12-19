import { useEffect, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import { centsToEUR } from '../lib/money'
import { crearPrestamo, listPrestamos } from '../lib/queries'

const MODALIDADES = [
  { value: 'interes_mensual_capital_vivo', label: 'Interés mensual sobre capital vivo' },
  { value: 'cuota_fija_interes_sobre_saldo', label: 'Cuota fija, interés sobre saldo' },
  { value: 'cuota_fija_interes_total', label: 'Cuota fija, interés total pactado' },
]

export function Prestamos() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [prestamos, setPrestamos] = useState<any[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function recargar() {
    setPrestamos(await listPrestamos())
  }

  useEffect(() => {
    recargar().catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      const capital = Math.round(Number(form.get('capital') || 0) * 100)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await crearPrestamo({
        persona: String(form.get('persona')),
        modalidad: form.get('modalidad') as any,
        capital_inicial_centimos: capital,
        saldo_vivo_centimos: capital,
        interes_mensual_pct: form.get('interes_mensual') ? Number(form.get('interes_mensual')) : null,
        interes_total_centimos: form.get('interes_total')
          ? Math.round(Number(form.get('interes_total')) * 100)
          : null,
        cuota_centimos: form.get('cuota') ? Math.round(Number(form.get('cuota')) * 100) : null,
      })
      setMostrarForm(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el préstamo.')
    }
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Préstamos que hago</h1>
        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="rounded-full bg-(--color-dorado) px-3 py-1.5 text-xs font-semibold text-(--color-azul-noche)"
        >
          + Préstamo
        </button>
      </div>

      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      {mostrarForm && (
        <GlassPanel className="p-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-2 text-sm">
            <input name="persona" required placeholder="Persona" className="campo" />
            <select name="modalidad" required className="campo" defaultValue="">
              <option value="" disabled>
                Modalidad…
              </option>
              {MODALIDADES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <input name="capital" type="number" step="0.01" required placeholder="Capital (€)" className="campo" />
            <input name="interes_mensual" type="number" step="0.01" placeholder="Interés mensual (%)" className="campo" />
            <input name="interes_total" type="number" step="0.01" placeholder="Interés total pactado (€)" className="campo" />
            <input name="cuota" type="number" step="0.01" placeholder="Cuota (€)" className="campo" />
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      <div className="flex flex-col gap-3">
        {prestamos.map((p) => (
          <BentoCard key={p.id} tint="perla">
            <div className="flex justify-between">
              <p className="font-semibold text-[#1a2440]">{p.persona}</p>
              <span className="text-xs text-[#55608a]">{p.estado}</span>
            </div>
            <p className="mt-1 text-sm">
              Capital {centsToEUR(p.capital_inicial_centimos)} · Saldo vivo{' '}
              {centsToEUR(p.saldo_vivo_centimos)}
            </p>
            <p className="text-xs text-[#55608a]">
              {MODALIDADES.find((m) => m.value === p.modalidad)?.label}
            </p>
          </BentoCard>
        ))}
        {prestamos.length === 0 && <p className="text-sm text-white/50">Sin préstamos registrados.</p>}
      </div>
    </div>
  )
}
