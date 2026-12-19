import { supabase } from './supabase'

// Capa fina sobre Supabase. Los tipos exactos de columnas se regeneran en cuanto el
// proyecto exista (ver src/types/database.ts); mientras tanto usamos `any` controlado
// aquí para no bloquear el resto de la app con tipos provisionales.
/* eslint-disable @typescript-eslint/no-explicit-any */

const nuevoClientId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`

export async function listCuentas() {
  const { data, error } = await supabase
    .from('cuentas')
    .select('*')
    .is('deleted_at', null)
    .eq('activa', true)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data as any[]
}

export async function crearCuenta(input: {
  alias: string
  tipo: 'cuenta' | 'tarjeta' | 'efectivo'
  saldo_inicial_centimos: number
  limite_centimos?: number | null
  cuenta_vinculada_id?: string | null
  ciclo_dia_cierre?: number | null
  ciclo_dia_cargo?: number | null
}) {
  const { data, error } = await supabase.from('cuentas').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listMovimientos(cuentaId?: string, limit = 50) {
  let query = supabase
    .from('movimientos')
    .select('*')
    .is('deleted_at', null)
    .order('fecha', { ascending: false })
    .limit(limit)
  if (cuentaId) query = query.eq('cuenta_id', cuentaId)
  const { data, error } = await query
  if (error) throw error
  return data as any[]
}

export async function crearMovimiento(input: {
  fecha?: string
  importe_centimos: number
  direccion: 'ingreso' | 'gasto' | 'transferencia' | 'ajuste'
  categoria?: string | null
  cuenta_id: string
  cuenta_destino_id?: string | null
  concepto?: string | null
}) {
  const { data, error } = await supabase
    .from('movimientos')
    .insert({ ...input, client_id: nuevoClientId() })
    .select()
    .single()
  if (error) throw error
  return data as any
}

export async function listDeudas() {
  const { data, error } = await supabase
    .from('deudas')
    .select('*')
    .is('deleted_at', null)
    .order('prioridad', { ascending: false })
  if (error) throw error
  return data as any[]
}

export async function crearDeuda(input: {
  nombre: string
  total_centimos: number
  resto_centimos: number
  cuota_centimos?: number | null
  tipo?: string | null
  interes_pct?: number | null
  vencimiento?: string | null
  prioridad?: number
}) {
  const { data, error } = await supabase.from('deudas').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listSanGrupos() {
  const { data, error } = await supabase
    .from('san_grupos')
    .select('*, san_participantes(*)')
    .is('deleted_at', null)
  if (error) throw error
  return data as any[]
}

export async function crearSanGrupo(input: {
  nombre: string
  cuota_centimos: number
  periodicidad: 'semanal' | 'quincenal' | 'mensual'
  organizador_participa?: boolean
}) {
  const { data, error } = await supabase.from('san_grupos').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listPrestamos() {
  const { data, error } = await supabase
    .from('prestamos')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as any[]
}

export async function crearPrestamo(input: {
  persona: string
  modalidad: 'interes_mensual_capital_vivo' | 'cuota_fija_interes_sobre_saldo' | 'cuota_fija_interes_total'
  capital_inicial_centimos: number
  saldo_vivo_centimos: number
  interes_mensual_pct?: number | null
  interes_total_centimos?: number | null
  cuota_centimos?: number | null
  fecha_inicio?: string
}) {
  const { data, error } = await supabase.from('prestamos').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listDocumentos() {
  const { data, error } = await supabase
    .from('documentos')
    .select('*')
    .is('deleted_at', null)
    .order('vencimiento', { ascending: true, nullsFirst: false })
  if (error) throw error
  return data as any[]
}

export async function crearDocumento(input: {
  tipo: string
  emisor?: string | null
  vencimiento?: string | null
  avisos_dias?: number[]
}) {
  const { data, error } = await supabase.from('documentos').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listMedicacion() {
  const { data, error } = await supabase
    .from('medicacion')
    .select('*')
    .is('deleted_at', null)
    .eq('activa', true)
  if (error) throw error
  return data as any[]
}

export async function crearMedicacion(input: {
  nombre: string
  dosis?: string | null
  frecuencia: 'todos_los_dias' | 'dias_concretos'
  dias_concretos?: number[] | null
  horas: string[]
  antelacion_minutos?: number
}) {
  const { data, error } = await supabase.from('medicacion').insert(input).select().single()
  if (error) throw error
  return data as any
}

export async function listSaludRegistros(limit = 14) {
  const { data, error } = await supabase
    .from('salud_registros')
    .select('*')
    .is('deleted_at', null)
    .order('fecha', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data as any[]
}

export async function crearSaludRegistro(input: {
  fecha?: string
  momento: 'matutino' | 'nocturno'
  sueno_horas?: number | null
  energia_nivel?: number | null
  peso_kg?: number | null
  deporte?: boolean | null
  notas?: string | null
}) {
  const { data, error } = await supabase
    .from('salud_registros')
    .upsert(input, { onConflict: 'user_id,fecha,momento' })
    .select()
    .single()
  if (error) throw error
  return data as any
}
