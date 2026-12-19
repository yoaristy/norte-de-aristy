import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { GlassPanel, BentoCard } from '../components/Panel'
import { centsToEUR } from '../lib/money'
import { saldoCuenta, pendienteTarjeta } from '../lib/saldo'
import { crearCuenta, crearMovimiento, listCuentas, listMovimientos } from '../lib/queries'

export function Dinero() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cuentas, setCuentas] = useState<any[]>([])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [movimientos, setMovimientos] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mostrarNuevaCuenta, setMostrarNuevaCuenta] = useState(false)
  const [mostrarNuevoMov, setMostrarNuevoMov] = useState(false)

  async function recargar() {
    const [c, m] = await Promise.all([listCuentas(), listMovimientos(undefined, 200)])
    setCuentas(c)
    setMovimientos(m)
  }

  useEffect(() => {
    recargar()
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
      .finally(() => setCargando(false))
  }, [])

  async function onNuevaCuenta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await crearCuenta({
        alias: String(form.get('alias')),
        tipo: form.get('tipo') as 'cuenta' | 'tarjeta' | 'efectivo',
        saldo_inicial_centimos: Math.round(Number(form.get('saldo_inicial') || 0) * 100),
        limite_centimos: form.get('limite') ? Math.round(Number(form.get('limite')) * 100) : null,
      })
      setMostrarNuevaCuenta(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear la cuenta.')
    }
  }

  async function onNuevoMovimiento(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await crearMovimiento({
        cuenta_id: String(form.get('cuenta_id')),
        importe_centimos: Math.round(Number(form.get('importe') || 0) * 100),
        direccion: form.get('direccion') as 'ingreso' | 'gasto' | 'transferencia' | 'ajuste',
        categoria: String(form.get('categoria') || '') || null,
        concepto: String(form.get('concepto') || '') || null,
      })
      setMostrarNuevoMov(false)
      await recargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar el movimiento.')
    }
  }

  const tarjetas = cuentas.filter((c) => c.tipo === 'tarjeta')
  const cuentasNormales = cuentas.filter((c) => c.tipo !== 'tarjeta')

  const resumen = useMemo(() => {
    const saldoTotal = cuentasNormales.reduce((acc, c) => acc + saldoCuenta(c, movimientos), 0)
    const cargosTarjeta = tarjetas.reduce((acc, t) => acc + pendienteTarjeta(t, movimientos), 0)
    const hoy = new Date()
    const esEsteMes = (fecha: string) => {
      const d = new Date(fecha)
      return d.getFullYear() === hoy.getFullYear() && d.getMonth() === hoy.getMonth()
    }
    const entro = movimientos
      .filter((m) => m.direccion === 'ingreso' && esEsteMes(m.fecha))
      .reduce((acc, m) => acc + m.importe_centimos, 0)
    const salio = movimientos
      .filter((m) => m.direccion === 'gasto' && esEsteMes(m.fecha))
      .reduce((acc, m) => acc + Math.abs(m.importe_centimos), 0)
    return { saldoTotal, libre: saldoTotal - cargosTarjeta, entro, salio }
  }, [cuentasNormales, tarjetas, movimientos])

  if (cargando) return <p className="text-white/60">Cargando…</p>

  return (
    <div className="flex flex-col gap-6 text-white">
      <div className="grid grid-cols-2 gap-3">
        <BentoCard tint="perla" className="flex flex-col gap-1">
          <span className="text-xs font-medium text-[#55608a]">Saldo total</span>
          <span className="text-xl font-semibold tabular-nums">{centsToEUR(resumen.saldoTotal)}</span>
        </BentoCard>
        <BentoCard tint="perla" className="flex flex-col gap-1">
          <span className="text-xs font-medium text-[#55608a]">Libre real</span>
          <span className="text-xl font-semibold tabular-nums">{centsToEUR(resumen.libre)}</span>
        </BentoCard>
        <BentoCard tint="perla" className="flex flex-col gap-1">
          <span className="text-xs font-medium text-[#55608a]">Entró este mes</span>
          <span className="text-xl font-semibold tabular-nums">{centsToEUR(resumen.entro)}</span>
        </BentoCard>
        <BentoCard tint="perla" className="flex flex-col gap-1">
          <span className="text-xs font-medium text-[#55608a]">Salió este mes</span>
          <span className="text-xl font-semibold tabular-nums">{centsToEUR(resumen.salio)}</span>
        </BentoCard>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/70">Acciones</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setMostrarNuevaCuenta((v) => !v)}
            className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium"
          >
            + Cuenta
          </button>
          <button
            onClick={() => setMostrarNuevoMov((v) => !v)}
            className="rounded-full bg-(--color-dorado) px-3 py-1.5 text-xs font-semibold text-(--color-azul-noche)"
          >
            + Movimiento
          </button>
        </div>
      </div>

      {error && <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>}

      {mostrarNuevaCuenta && (
        <GlassPanel className="p-4">
          <form onSubmit={onNuevaCuenta} className="flex flex-col gap-2 text-sm">
            <input name="alias" required placeholder="Alias (ej. Cuenta corriente)" className="campo" />
            <select name="tipo" className="campo" defaultValue="cuenta">
              <option value="cuenta">Cuenta</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="efectivo">Efectivo</option>
            </select>
            <input name="saldo_inicial" type="number" step="0.01" placeholder="Saldo inicial (€)" className="campo" />
            <input name="limite" type="number" step="0.01" placeholder="Límite (solo tarjetas, €)" className="campo" />
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      {mostrarNuevoMov && (
        <GlassPanel className="p-4">
          <form onSubmit={onNuevoMovimiento} className="flex flex-col gap-2 text-sm">
            <select name="cuenta_id" required className="campo">
              <option value="">Cuenta…</option>
              {cuentas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.alias}
                </option>
              ))}
            </select>
            <select name="direccion" className="campo" defaultValue="gasto">
              <option value="gasto">Gasto</option>
              <option value="ingreso">Ingreso</option>
              <option value="ajuste">Ajuste</option>
            </select>
            <input name="importe" type="number" step="0.01" required placeholder="Importe (€)" className="campo" />
            <input name="categoria" placeholder="Categoría" className="campo" />
            <input name="concepto" placeholder="Concepto" className="campo" />
            <button className="rounded-full bg-(--color-dorado) py-2 text-sm font-semibold text-(--color-azul-noche)">
              Guardar
            </button>
          </form>
        </GlassPanel>
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-white/70">Cuentas</h2>
        <div className="grid grid-cols-2 gap-3">
          {cuentasNormales.map((c) => (
            <BentoCard key={c.id} tint="perla">
              <p className="text-xs font-medium text-[#55608a]">{c.alias}</p>
              <p className="text-lg font-semibold tabular-nums">{centsToEUR(saldoCuenta(c, movimientos))}</p>
            </BentoCard>
          ))}
          {cuentasNormales.length === 0 && <p className="text-sm text-white/50">Sin cuentas todavía.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-white/70">Tarjetas</h2>
        <div className="grid grid-cols-2 gap-3">
          {tarjetas.map((t) => (
            <BentoCard key={t.id} tint="lavanda">
              <p className="text-xs font-medium text-[#55608a]">{t.alias}</p>
              <p className="text-lg font-semibold tabular-nums">{centsToEUR(pendienteTarjeta(t, movimientos))}</p>
              <p className="text-[11px] text-[#55608a]">pendiente del periodo</p>
            </BentoCard>
          ))}
          {tarjetas.length === 0 && <p className="text-sm text-white/50">Sin tarjetas todavía.</p>}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-white/70">Movimientos recientes</h2>
        <GlassPanel className="divide-y divide-white/10 p-2">
          {movimientos.slice(0, 20).map((m) => (
            <div key={m.id} className="flex items-center justify-between px-3 py-2 text-sm">
              <div>
                <p>{m.concepto || m.categoria || 'Movimiento'}</p>
                <p className="text-xs text-white/50">{new Date(m.fecha).toLocaleDateString('es-ES')}</p>
              </div>
              <span
                className={
                  m.direccion === 'ingreso' ? 'tabular-nums text-emerald-300' : 'tabular-nums text-rose-300'
                }
              >
                {m.direccion === 'ingreso' ? '+' : '−'}
                {centsToEUR(m.importe_centimos)}
              </span>
            </div>
          ))}
          {movimientos.length === 0 && <p className="p-3 text-sm text-white/50">Sin movimientos todavía.</p>}
        </GlassPanel>
      </section>
    </div>
  )
}
