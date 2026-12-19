import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/** Panel plano azul oscuro, sin desenfoque — estilo "mission control" de la pantalla Hoy. */
export function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[24px] bg-[color-mix(in_srgb,var(--color-cristal-azul)_55%,var(--color-azul-noche))] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] ${className}`}
    >
      {children}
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

/** Tarjeta de estadística plana (sin cristal ni degradados) para la pantalla Hoy. */
export function StatCard({
  titulo,
  valor,
  detalle,
  Icono,
  className = '',
}: {
  titulo: string
  valor: ReactNode
  detalle?: string
  Icono?: LucideIcon
  className?: string
}) {
  return (
    <div
      className={`rounded-[20px] bg-[color-mix(in_srgb,var(--color-cristal-azul)_55%,var(--color-azul-noche))] p-4 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] ${className}`}
    >
      <div className="flex items-center gap-2 text-white/60">
        {Icono && <Icono className="h-4 w-4" strokeWidth={2} />}
        <span className="text-sm">{titulo}</span>
      </div>
      <p className="mt-1 text-2xl font-bold tabular-nums text-white">{valor}</p>
      {detalle && <p className="mt-1 text-xs text-white/40">{detalle}</p>}
    </div>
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
