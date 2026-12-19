import { useEffect, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import {
  crearMedicacion,
  crearSaludRegistro,
  listMedicacion,
  listSaludRegistros,
} from '../lib/queries'

export function Salud() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [registros, setRegistros] = useState<any[]>([])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [medicacion, setMedicacion] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [mostrarMed, setMostrarMed] = useState(false)

  async function recargar() {
    const [r, m] = await Promise.all([listSaludRegistros(), listMedicacion()])
    setRegistros(r)
    setMedicacion(m)
  }

  useEffect(() => {
    recargar().catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
  }, [])

  async function registrar(momento: 'matutino' | 'nocturno', form: FormData) {
    try {
      await crearSaludRegistro({
        momento,
        sueno_horas: form.get('sueno') ? Number(form.get('sueno')) : null,
        energia_nivel: form.get('energia') ? Number(form.get('energia')) : null,
        peso_kg: form.get('peso') ? Number(form.get('peso')) : null,
        deporte: form.get('deporte') === 'on',
        notas: String(form.get('notas') || '') || null,
      })
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el registro.')
    }
  }

  async function onNuevaMedicacion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await crearMedicacion({
        nombre: String(form.get('nombre')),
        dosis: String(form.get('dosis') || '') || null,
        frecuencia: 'todos_los_dias',
        horas: [String(form.get('hora') || '09:00')],
        antelacion_minutos: 30,
      })
      setMostrarMed(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la medicación.')
    }
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      <h1 className="text-xl font-semibold">Salud</h1>
      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      <GlassPanel className="p-4">
        <h2 className="mb-2 text-sm font-semibold text-white/80">Registro matutino</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            registrar('matutino', new FormData(e.currentTarget))
          }}
          className="flex flex-wrap gap-2 text-sm"
        >
          <input name="sueno" type="number" step="0.1" placeholder="Horas de sueño" className="campo w-36" />
          <input name="energia" type="number" min={1} max={5} placeholder="Energía (1-5)" className="campo w-36" />
          <input name="notas" placeholder="Notas" className="campo flex-1" />
          <button className="rounded-full bg-(--color-dorado) px-4 text-xs font-semibold text-(--color-azul-noche)">
            Guardar
          </button>
        </form>
      </GlassPanel>

      <GlassPanel className="p-4">
        <h2 className="mb-2 text-sm font-semibold text-white/80">Registro de la noche</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            registrar('nocturno', new FormData(e.currentTarget))
          }}
          className="flex flex-wrap items-center gap-2 text-sm"
        >
          <input name="peso" type="number" step="0.1" placeholder="Peso (kg)" className="campo w-32" />
          <label className="flex items-center gap-1 text-xs">
            <input type="checkbox" name="deporte" /> Deporte hoy
          </label>
          <input name="notas" placeholder="Notas" className="campo flex-1" />
          <button className="rounded-full bg-(--color-dorado) px-4 text-xs font-semibold text-(--color-azul-noche)">
            Guardar
          </button>
        </form>
      </GlassPanel>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/80">Medicación</h2>
        <button
          onClick={() => setMostrarMed((v) => !v)}
          className="rounded-full border border-white/20 px-3 py-1 text-xs"
        >
          + Medicación
        </button>
      </div>
      {mostrarMed && (
        <GlassPanel className="p-4">
          <form onSubmit={onNuevaMedicacion} className="flex flex-col gap-2 text-sm">
            <input name="nombre" required placeholder="Nombre" className="campo" />
            <input name="dosis" placeholder="Dosis" className="campo" />
            <input name="hora" type="time" defaultValue="09:00" className="campo" />
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}
      <div className="grid grid-cols-2 gap-3">
        {medicacion.map((m) => (
          <BentoCard key={m.id} tint="lavanda">
            <p className="font-semibold text-[#1a2440]">{m.nombre}</p>
            <p className="text-sm text-[#55608a]">{(m.horas ?? []).join(', ')}</p>
          </BentoCard>
        ))}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-white/80">Historial reciente</h2>
        <GlassPanel className="divide-y divide-white/10 p-2">
          {registros.map((r) => (
            <div key={r.id} className="flex justify-between px-3 py-2 text-sm">
              <span>
                {r.fecha} · {r.momento}
              </span>
              <span className="text-white/60">
                {r.sueno_horas ? `${r.sueno_horas}h sueño` : ''} {r.peso_kg ? `· ${r.peso_kg}kg` : ''}
              </span>
            </div>
          ))}
          {registros.length === 0 && <p className="p-3 text-sm text-white/50">Sin registros todavía.</p>}
        </GlassPanel>
      </div>
    </div>
  )
}
