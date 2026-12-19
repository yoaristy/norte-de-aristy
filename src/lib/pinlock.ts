/**
 * Acceso rápido con un código de 6 dígitos, como alternativa a correo y
 * contraseña en este dispositivo.
 *
 * El PIN NUNCA se envía a Supabase ni se guarda en claro: se deriva una
 * clave con PBKDF2 (100.000 iteraciones + sal aleatoria) y solo se guarda
 * ese resultado en este dispositivo. Como un PIN de 6 dígitos solo tiene
 * un millón de combinaciones, además se limita el número de intentos
 * seguidos con una espera creciente, para que no se pueda probar a fuerza
 * bruta aunque alguien tenga el móvil desbloqueado.
 *
 * Igual que la huella: esto es un cerrojo local por dispositivo, no la
 * cuenta real. La sesión de Supabase (ya iniciada antes con correo y
 * contraseña) sigue siendo la que de verdad autentica contra el servidor.
 */

const PIN_PREFIX = 'norte_pin_'
const INTENTOS_PREFIX = 'norte_pin_intentos_'
const ITERACIONES = 100_000
const MAX_INTENTOS_SEGUIDOS = 5

function pinKey(userId: string) {
  return `${PIN_PREFIX}${userId}`
}

function intentosKey(userId: string) {
  return `${INTENTOS_PREFIX}${userId}`
}

function bufferToBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
}

function base64ToBuffer(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}

async function derivarHash(pin: string, salt: Uint8Array): Promise<string> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: ITERACIONES, hash: 'SHA-256' },
    material,
    256,
  )
  return bufferToBase64(bits)
}

export function hasPinRegistered(userId: string): boolean {
  return localStorage.getItem(pinKey(userId)) !== null
}

export async function registerPin(userId: string, pin: string): Promise<void> {
  if (!/^\d{6}$/.test(pin)) throw new Error('El código debe tener exactamente 6 dígitos.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derivarHash(pin, salt)
  localStorage.setItem(pinKey(userId), JSON.stringify({ salt: bufferToBase64(salt.buffer), hash }))
  localStorage.removeItem(intentosKey(userId))
}

interface EstadoIntentos {
  fallos: number
  bloqueadoHasta: number
}

function leerIntentos(userId: string): EstadoIntentos {
  try {
    const raw = localStorage.getItem(intentosKey(userId))
    if (!raw) return { fallos: 0, bloqueadoHasta: 0 }
    return JSON.parse(raw)
  } catch {
    return { fallos: 0, bloqueadoHasta: 0 }
  }
}

function guardarIntentos(userId: string, estado: EstadoIntentos) {
  localStorage.setItem(intentosKey(userId), JSON.stringify(estado))
}

/** Segundos que quedan de espera por demasiados intentos fallidos (0 si no hay bloqueo). */
export function segundosDeEsperaRestantes(userId: string): number {
  const { bloqueadoHasta } = leerIntentos(userId)
  const restante = Math.ceil((bloqueadoHasta - Date.now()) / 1000)
  return restante > 0 ? restante : 0
}

export async function verifyPin(userId: string, pin: string): Promise<{ ok: boolean; error?: string }> {
  const espera = segundosDeEsperaRestantes(userId)
  if (espera > 0) {
    return { ok: false, error: `Demasiados intentos. Espera ${espera}s.` }
  }

  const raw = localStorage.getItem(pinKey(userId))
  if (!raw) return { ok: false, error: 'No hay código configurado en este dispositivo.' }

  const { salt, hash } = JSON.parse(raw) as { salt: string; hash: string }
  const hashIntento = await derivarHash(pin, base64ToBuffer(salt))

  if (hashIntento === hash) {
    localStorage.removeItem(intentosKey(userId))
    return { ok: true }
  }

  const estado = leerIntentos(userId)
  estado.fallos += 1
  if (estado.fallos >= MAX_INTENTOS_SEGUIDOS) {
    const espera = Math.min(30 * 2 ** (estado.fallos - MAX_INTENTOS_SEGUIDOS), 15 * 60) // tope 15 min
    estado.bloqueadoHasta = Date.now() + espera * 1000
  }
  guardarIntentos(userId, estado)
  return { ok: false, error: 'Código incorrecto.' }
}

export function removePin(userId: string): void {
  localStorage.removeItem(pinKey(userId))
  localStorage.removeItem(intentosKey(userId))
}
