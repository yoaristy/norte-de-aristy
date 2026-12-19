// Reglas de dinero de Norte (doc sección 4 y 9). Todo en céntimos enteros (bigint-safe en JS
// mientras nos mantengamos por debajo de 2^53 céntimos, que es ~90 billones de €: sobra).

export function centsToEUR(cents: number): string {
  return (cents / 100).toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export interface DineroLibreInput {
  saldosPropiosDisponibles: number // suma de cuentas tipo 'cuenta'/'efectivo', en céntimos
  cargosTarjetaComprometidos: number // pendiente del periodo abierto de cada tarjeta
  pagosInminentesProvisionados: number // cuotas de deudas/préstamos que vencen pronto
  dineroEnCustodia: number // San: cobros - entregas (nunca negativo a efectos de esta resta)
  reservasDecididas: number // mini fondo de emergencia + reservas que el propietario fija
}

/**
 * Dinero libre real = saldos propios disponibles
 *   − cargos de tarjeta comprometidos
 *   − pagos inminentes provisionados
 *   − dinero en custodia (San u otros)
 *   − reservas decididas
 *
 * Puede dar negativo: eso es información, no un error (doc pág. 6).
 */
export function dineroLibreReal(input: DineroLibreInput): number {
  return (
    input.saldosPropiosDisponibles -
    input.cargosTarjetaComprometidos -
    input.pagosInminentesProvisionados -
    Math.max(0, input.dineroEnCustodia) -
    input.reservasDecididas
  )
}

/** Custodia San = cobros de participantes − entregas realizadas (doc pág. 9). */
export function custodiaSan(cobrosCentimos: number, entregasCentimos: number): number {
  return cobrosCentimos - entregasCentimos
}

/**
 * Interés de días = interés mensual del capital vivo ÷ 30 × días transcurridos (doc pág. 10).
 * Se calcula siempre sobre el capital vivo actual, nunca sobre el capital inicial si ya hubo
 * amortizaciones.
 */
export function interesProrrateadoDias(
  capitalVivoCentimos: number,
  interesMensualPct: number,
  diasTranscurridos: number
): number {
  const interesMensualCentimos = Math.round(capitalVivoCentimos * (interesMensualPct / 100))
  return Math.round((interesMensualCentimos / 30) * diasTranscurridos)
}
