/**
 * Manchas de luz de color, fijas y muy desenfocadas, detrás del contenido.
 * Sin esto el fondo es azul liso y el "cristal" (backdrop-blur) no tiene
 * nada con textura que desenfocar, así que el efecto no se nota.
 */
export function FondoAurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-amber-500/25 blur-[110px]" />
      <div className="absolute -right-24 top-1/4 h-[24rem] w-[24rem] rounded-full bg-violet-500/20 blur-[110px]" />
      <div className="absolute -bottom-32 left-1/4 h-[26rem] w-[26rem] rounded-full bg-sky-500/20 blur-[110px]" />
    </div>
  )
}
