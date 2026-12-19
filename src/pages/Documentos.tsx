import { useEffect, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import { crearDocumento, listDocumentos } from '../lib/queries'

export function Documentos() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [documentos, setDocumentos] = useState<any[]>([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function recargar() {
    setDocumentos(await listDocumentos())
  }

  useEffect(() => {
    recargar().catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
  }, [])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await crearDocumento({
        tipo: String(form.get('tipo')),
        emisor: String(form.get('emisor') || '') || null,
        vencimiento: String(form.get('vencimiento') || '') || null,
      })
      setMostrarForm(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el documento.')
    }
  }

  function diasHasta(fecha: string | null) {
    if (!fecha) return null
    const dif = Math.ceil((new Date(fecha).getTime() - Date.now()) / 86400000)
    return dif
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Documentos</h1>
        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="rounded-full bg-(--color-dorado) px-3 py-1.5 text-xs font-semibold text-(--color-azul-noche)"
        >
          + Documento
        </button>
      </div>

      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      {mostrarForm && (
        <GlassPanel className="p-4">
          <form onSubmit={onSubmit} className="flex flex-col gap-2 text-sm">
            <input name="tipo" required placeholder="Tipo (seguro, contrato, identidad…)" className="campo" />
            <input name="emisor" placeholder="Emisor" className="campo" />
            <input name="vencimiento" type="date" className="campo" />
            <p className="text-xs text-white/50">Avisos automáticos a 90, 30 y 7 días del vencimiento.</p>
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      <div className="flex flex-col gap-3">
        {documentos.map((d) => {
          const dias = diasHasta(d.vencimiento)
          return (
            <BentoCard key={d.id} tint="salvia">
              <div className="flex justify-between">
                <p className="font-semibold text-[#1a2440]">{d.tipo}</p>
                {dias !== null && (
                  <span className={dias <= 7 ? 'text-rose-600' : 'text-[#55608a]'}>
                    {dias >= 0 ? `${dias} días` : 'vencido'}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#55608a]">
                {d.emisor} {d.vencimiento ? `· vence ${d.vencimiento}` : ''}
              </p>
            </BentoCard>
          )
        })}
        {documentos.length === 0 && <p className="text-sm text-white/50">Sin documentos registrados.</p>}
      </div>
    </div>
  )
}
