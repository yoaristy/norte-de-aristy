import type { ReactNode } from 'react'

/** Panel flotante de "cristal" azul oscuro sobre fondo azul noche (doc sección 10). */
export function GlassPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[28px] border border-white/10 bg-[color-mix(in_srgb,var(--color-cristal-azul)_85%,transparent)] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl ${className}`}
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
