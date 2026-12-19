import { useEffect, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import { centsToEUR, custodiaSan } from '../lib/money'
import { crearSanGrupo, listSanGrupos } from '../lib/queries'
import { supabase } from '../lib/supabase'

export function San() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [grupos, setGrupos] = useState<any[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function recargar() {
    setGrupos(await listSanGrupos())
  }

  useEffect(() => {
    recargar().catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await crearSanGrupo({
        nombre: String(form.get('nombre')),
        cuota_centimos: Math.round(Number(form.get('cuota') || 0) * 100),
        periodicidad: form.get('periodicidad') as 'semanal' | 'quincenal' | 'mensual',
        organizador_participa: form.get('participa') === 'on',
      })
      setMostrarForm(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear el San.')
    }
  }

  async function agregarParticipante(sanId: string, nombre: string, orden: number) {
    await supabase.from('san_participantes').insert({ san_id: sanId, nombre, orden_turno: orden })
    await recargar()
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">San</h1>
        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="rounded-full bg-(--color-dorado) px-3 py-1.5 text-xs font-semibold text-(--color-azul-noche)"
        >
          + San
        </button>
      </div>

      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      {mostrarForm && (
        <GlassPanel className="p-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-2 text-sm">
            <input name="nombre" required placeholder="Nombre del San" className="campo" />
            <input name="cuota" type="number" step="0.01" required placeholder="Cuota por turno (€)" className="campo" />
            <select name="periodicidad" className="campo" defaultValue="mensual">
              <option value="semanal">Semanal</option>
              <option value="quincenal">Quincenal</option>
              <option value="mensual">Mensual</option>
            </select>
            <label className="flex items-center gap-2 text-xs text-white/70">
              <input type="checkbox" name="participa" /> Yo también participo (mi cuota se separa de la custodia)
            </label>
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      <div className="flex flex-col gap-4">
        {grupos.map((g) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const participantes = (g.san_participantes ?? []) as any[]
          const custodia = custodiaSan(0, 0) // se calcula con san_movimientos al añadir cobros/entregas
          return (
            <BentoCard key={g.id} tint="lavanda">
              <div className="flex justify-between">
                <p className="font-semibold text-[#1a2440]">{g.nombre}</p>
                <span className="text-xs text-[#55608a]">{g.periodicidad}</span>
              </div>
              <p className="mt-1 text-sm">
                Cuota {centsToEUR(g.cuota_centimos)} · Custodia {centsToEUR(custodia)}
              </p>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {participantes
                  .sort((a, b) => a.orden_turno - b.orden_turno)
                  .map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <span>
                        {p.orden_turno}. {p.nombre}
                      </span>
                    </li>
                  ))}
              </ul>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const form = new FormData(e.currentTarget)
                  agregarParticipante(
                    g.id,
                    String(form.get('nombre')),
                    participantes.length + 1
                  )
                  e.currentTarget.reset()
                }}
                className="mt-2 flex gap-2"
              >
                <input name="nombre" placeholder="Añadir participante" className="campo flex-1 text-[#1a2440]" />
                <button className="rounded-full bg-(--color-azul-noche) px-3 text-xs text-white">+</button>
              </form>
            </BentoCard>
          )
        })}
        {grupos.length === 0 && <p className="text-sm text-white/50">Sin grupos de San todavía.</p>}
      </div>
    </div>
  )
}
