// Flecha al norte, centrada, sin línea vertical junto a ella (doc sección 10).
// No reinterpretar: mismo trazo en toda la app (favicon, icono PWA, cabecera).
export function Logo({ size = 28, color = '#E9A93B' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20V5M12 5L6 11M12 5L18 11"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
