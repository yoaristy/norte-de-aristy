/* eslint-disable @typescript-eslint/no-explicit-any */

/** Saldo de una cuenta = saldo inicial + movimientos que le afectan, con signo por dirección. */
export function saldoCuenta(cuenta: any, movimientos: any[]): number {
  let saldo = cuenta.saldo_inicial_centimos ?? 0
  for (const m of movimientos) {
    if (m.cuenta_id === cuenta.id) {
      if (m.direccion === 'ingreso') saldo += m.importe_centimos
      else if (m.direccion === 'gasto') saldo -= m.importe_centimos
      else if (m.direccion === 'transferencia') saldo -= m.importe_centimos
      else if (m.direccion === 'ajuste') saldo += m.importe_centimos
    }
    if (m.cuenta_destino_id === cuenta.id && m.direccion === 'transferencia') {
      saldo += m.importe_centimos
    }
  }
  return saldo
}

/** Pendiente del periodo abierto de una tarjeta: gasto acumulado desde el último cierre. */
export function pendienteTarjeta(tarjeta: any, movimientos: any[]): number {
  return movimientos
    .filter((m) => m.cuenta_id === tarjeta.id && m.direccion === 'gasto')
    .reduce((acc, m) => acc + m.importe_centimos, 0)
}
