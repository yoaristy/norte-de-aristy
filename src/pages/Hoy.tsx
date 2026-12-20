import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, Landmark, PiggyBank, TrendingUp, Camera, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { GlassPanel, StatCard } from '../components/Panel'
import { FlujoPrevisto } from '../components/FlujoPrevisto'
import { centsToEUR, dineroLibreReal } from '../lib/money'
import { saldoCuenta, pendienteTarjeta } from '../lib/saldo'
import { listCuentas, listMovimientos, listDeudas, listPrestamos, listDocumentos, listMedicacion } from '../lib/queries'

function fechaLarga(): string {
  const texto = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function saludo(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

export function Hoy() {
  const { user } = useAuth()
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [datos, setDatos] = useState<Record<string, any[]>>({})

  useEffect(() => {
    let vivo = true
    async function cargar() {
      try {
        const [cuentas, movimientos, deudas, prestamos, documentos, medicacion] = await Promise.all([
          listCuentas(),
          listMovimientos(undefined, 500),
          listDeudas(),
          listPrestamos(),
          listDocumentos(),
          listMedicacion(),
        ])
        if (!vivo) return
        setDatos({ cuentas, movimientos, deudas, prestamos, documentos, medicacion })
      } catch (e) {
        if (!vivo) return
        setError(e instanceof Error ? e.message : 'No se pudo cargar Hoy.')
      } finally {
        if (vivo) setCargando(false)
      }
    }
    cargar()
    return () => {
      vivo = false
    }
  }, [])

  const resumen = useMemo(() => {
    const cuentas = datos.cuentas ?? []
    const movimientos = datos.movimientos ?? []
    const deudas = datos.deudas ?? []
    const prestamos = datos.prestamos ?? []

    const saldosPropios = cuentas
      .filter((c) => c.tipo !== 'tarjeta')
      .reduce((acc, c) => acc + saldoCuenta(c, movimientos), 0)

    const cargosTarjeta = cuentas
      .filter((c) => c.tipo === 'tarjeta')
      .reduce((acc, c) => acc + pendienteTarjeta(c, movimientos), 0)

    const cuotasDeudas = deudas
      .filter((d) => d.estado === 'activa')
      .reduce((acc, d) => acc + (d.cuota_centimos ?? 0), 0)
    const cuotasPrestamosPorCobrar = prestamos
      .filter((p) => p.estado === 'activo')
      .reduce((acc, p) => acc + (p.cuota_centimos ?? 0), 0)

    const libre = dineroLibreReal({
      saldosPropiosDisponibles: saldosPropios,
      cargosTarjetaComprometidos: cargosTarjeta,
      pagosInminentesProvisionados: cuotasDeudas,
      dineroEnCustodia: 0, // se añade cuando el módulo San calcule la custodia agregada
      reservasDecididas: 0,
    })

    const restoDeudas = deudas
      .filter((d) => d.estado === 'activa')
      .reduce((acc, d) => acc + (d.resto_centimos ?? 0), 0)
    const patrimonioNeto = saldosPropios - cargosTarjeta - restoDeudas

    return { saldosPropios, cargosTarjeta, cuotasDeudas, cuotasPrestamosPorCobrar, libre, patrimonioNeto }
  }, [datos])

  const nombre = (user?.user_metadata?.full_name as string | undefined)?.split(' ')[0] ?? ''

  return (
    <div className="flex flex-col gap-5">
      <GlassPanel className="p-6">
        <p className="text-xs uppercase tracking-wide text-white/40">{fechaLarga()}</p>
        <p className="mt-2 text-lg text-white/90">
          {saludo()}
          {nombre ? `, ${nombre}` : ''}
        </p>
        <h1 className="mt-1 text-2xl font-semibold">
          Tu vida con <span className="text-(--color-dorado)">rumbo</span>, propósito y organización
        </h1>
      </GlassPanel>

      {error && (
        <GlassPanel className="p-4 text-sm text-red-300">{error}</GlassPanel>
      )}

      {cargando ? (
        <GlassPanel className="p-6 text-sm text-white/60">Cargando…</GlassPanel>
      ) : (
        <>
          <StatCard
            titulo="Dinero libre real"
            valor={
              <span className={resumen.libre < 0 ? 'text-rose-300' : 'text-white'}>
                {centsToEUR(resumen.libre)}
              </span>
            }
            detalle={`Saldos ${centsToEUR(resumen.saldosPropios)} − tarjetas ${centsToEUR(resumen.cargosTarjeta)} − cuotas próximas ${centsToEUR(resumen.cuotasDeudas)}`}
            Icono={Wallet}
            className="p-5"
          />

          <div className="grid grid-cols-2 gap-3">
            <StatCard
              titulo="Patrimonio neto"
              valor={
                <span className={resumen.patrimonioNeto < 0 ? 'text-rose-300' : 'text-white'}>
                  {centsToEUR(resumen.patrimonioNeto)}
                </span>
              }
              Icono={TrendingUp}
            />
            <StatCard
              titulo="Por cobrar (préstamos)"
              valor={centsToEUR(resumen.cuotasPrestamosPorCobrar)}
              Icono={PiggyBank}
            />
            <StatCard
              titulo="Cuentas activas"
              valor={(datos.cuentas ?? []).length}
              Icono={Landmark}
            />
            <StatCard
              titulo="Tarjetas pendientes"
              valor={centsToEUR(resumen.cargosTarjeta)}
              Icono={Wallet}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/dinero"
              className="flex items-center gap-2 rounded-[20px] bg-(--color-dorado) p-4 text-sm font-semibold text-(--color-azul-noche) shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)]"
            >
              <Camera className="h-4 w-4" strokeWidth={2.5} />
              Captura rápida
            </Link>
            <Link
              to="/dinero"
              className="flex items-center gap-2 rounded-[20px] bg-[color-mix(in_srgb,var(--color-cristal-azul)_55%,var(--color-azul-noche))] p-4 text-sm font-semibold text-white/80 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)]"
            >
              <Search className="h-4 w-4" strokeWidth={2} />
              Buscar
            </Link>
          </div>

          <FlujoPrevisto movimientos={datos.movimientos ?? []} />

          <GlassPanel className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white/80">Movimientos recientes</h2>
            <ul className="flex flex-col gap-2">
              {(datos.movimientos ?? [])
                .slice()
                .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
                .slice(0, 5)
                .map((m) => (
                  <li key={m.id} className="flex items-center justify-between text-sm">
                    <span className="text-white/80">{m.concepto ?? m.categoria ?? 'Movimiento'}</span>
                    <span className={m.direccion === 'ingreso' ? 'text-emerald-300' : 'text-white/60'}>
                      {m.direccion === 'ingreso' ? '+' : '−'}
                      {centsToEUR(Math.abs(m.importe_centimos))}
                    </span>
                  </li>
                ))}
              {(datos.movimientos ?? []).length === 0 && (
                <li className="text-sm text-white/50">Sin movimientos registrados todavía.</li>
              )}
            </ul>
          </GlassPanel>

          <GlassPanel className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white/80">Vencimientos próximos</h2>
            <ul className="flex flex-col gap-2">
              {(datos.documentos ?? [])
                .filter((d) => d.vencimiento)
                .slice(0, 5)
                .map((d) => (
                  <li key={d.id} className="flex justify-between text-sm">
                    <span>{d.tipo}</span>
                    <span className="text-white/60">{d.vencimiento}</span>
                  </li>
                ))}
              {(datos.documentos ?? []).length === 0 && (
                <li className="text-sm text-white/50">Sin documentos con vencimiento registrados.</li>
              )}
            </ul>
          </GlassPanel>

          <GlassPanel className="p-5">
            <h2 className="mb-3 text-sm font-semibold text-white/80">Medicación activa</h2>
            <ul className="flex flex-col gap-2">
              {(datos.medicacion ?? []).map((m) => (
                <li key={m.id} className="flex justify-between text-sm">
                  <span>{m.nombre}</span>
                  <span className="text-white/60">{(m.horas ?? []).join(', ')}</span>
                </li>
              ))}
              {(datos.medicacion ?? []).length === 0 && (
                <li className="text-sm text-white/50">Sin medicación configurada.</li>
              )}
            </ul>
          </GlassPanel>
        </>
      )}
    </div>
  )
}
