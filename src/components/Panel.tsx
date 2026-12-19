import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from 'lucide-react'

/** Panel flotante de "cristal" azul oscuro sobre fondo azul noche (doc sección 10). */
export function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-white/15 bg-[color-mix(in_srgb,var(--color-cristal-azul)_45%,transparent)] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-2xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.08] via-transparent to-transparent" />
      <div className="relative">{children}</div>
    </div>
  )
}

/** Tarjeta bento clara: perla cálida, lavanda o salvia (doc sección 10). */
export function BentoCard({
  tint = 'perla',
  children,
  className = '',
}: {
  tint?: 'perla' | 'lavanda' | 'salvia'
  children: ReactNode
  className?: string
}) {
  const bg =
    tint === 'lavanda'
      ? 'bg-(--color-lavanda)'
      : tint === 'salvia'
        ? 'bg-(--color-salvia)'
        : 'bg-(--color-perla-calida)'
  return (
    <div className={`rounded-[20px] ${bg} p-4 text-[#1a2440] shadow-sm ${className}`}>{children}</div>
  )
}

const GRADIENTES = {
  dorado: 'from-amber-400 to-orange-500',
  esmeralda: 'from-emerald-400 to-teal-500',
  violeta: 'from-violet-400 to-fuchsia-500',
  azul: 'from-sky-400 to-blue-500',
  rosa: 'from-rose-400 to-pink-500',
} as const

/** Tarjeta de estadística estilo "glassy" con insignia de icono en degradado y elevación al pasar el ratón. */
export function StatCard({
  titulo,
  valor,
  detalle,
  cambio,
  tendencia = 'subida',
  Icono,
  gradiente = 'dorado',
  className = '',
}: {
  titulo: string
  valor: ReactNode
  detalle?: string
  cambio?: string
  tendencia?: 'subida' | 'bajada'
  Icono: LucideIcon
  gradiente?: keyof typeof GRADIENTES
  className?: string
}) {
  const sinMovimiento = useReducedMotion()
  const IconoTendencia = tendencia === 'bajada' ? ArrowDownRight : ArrowUpRight

  return (
    <motion.div
      whileHover={sinMovimiento ? undefined : { y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`relative overflow-hidden rounded-[20px] border border-white/15 bg-[color-mix(in_srgb,var(--color-cristal-azul)_40%,transparent)] p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-2xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.1] via-transparent to-transparent" />
      <div className="relative flex items-center justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${GRADIENTES[gradiente]} shadow-lg`}
        >
          <Icono className="h-5 w-5 text-white" strokeWidth={2.25} />
        </div>
        {cambio && (
          <span
            className={`flex items-center gap-0.5 text-xs font-medium ${
              tendencia === 'bajada' ? 'text-rose-300' : 'text-emerald-400'
            }`}
          >
            <IconoTendencia className="h-3 w-3" />
            {cambio}
          </span>
        )}
      </div>
      <p className="relative mt-4 text-sm text-white/60">{titulo}</p>
      <h3 className="relative text-2xl font-bold tabular-nums text-white">{valor}</h3>
      {detalle && <p className="relative mt-1 text-xs text-white/40">{detalle}</p>}
    </motion.div>
  )
}

export function StatTile({
  label,
  value,
  tint = 'perla',
}: {
  label: string
  value: ReactNode
  tint?: 'perla' | 'lavanda' | 'salvia'
}) {
  return (
    <BentoCard tint={tint} className="flex flex-col gap-1">
      <span className="text-xs font-medium text-[#55608a]">{label}</span>
      <span className="text-xl font-semibold tabular-nums">{value}</span>
    </BentoCard>
  )
}
