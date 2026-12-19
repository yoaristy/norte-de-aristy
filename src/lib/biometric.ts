/**
 * Bloqueo de la app con huella / Face ID usando el autenticador de
 * plataforma (WebAuthn, `navigator.credentials`).
 *
 * Esto NO sustituye la autenticación real contra Supabase: la sesión
 * (token de acceso/refresco) sigue viviendo donde Supabase la guarda.
 * Lo que hace es añadir un cerrojo local por dispositivo: mientras no
 * se verifique la huella/Face ID, la app no muestra los datos aunque
 * haya una sesión válida en el navegador. Es el mismo patrón que usan
 * apps de notas o gestores de contraseñas para el "bloqueo rápido".
 */

const STORAGE_PREFIX = 'norte_biometric_credential_'

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}${userId}`
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

/** ¿Este dispositivo/navegador puede usar huella o Face ID (autenticador de plataforma)? */
export async function isBiometricAvailable(): Promise<boolean> {
  if (typeof window === 'undefined') return false
  if (!window.isSecureContext) return false
  if (!window.PublicKeyCredential) return false
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch {
    return false
  }
}

/** ¿Ya hay una huella/Face ID registrada en este dispositivo para este usuario? */
export function hasBiometricRegistered(userId: string): boolean {
  return localStorage.getItem(storageKey(userId)) !== null
}

/** Da de alta la huella/Face ID en este dispositivo para este usuario. */
export async function registerBiometric(userId: string, email: string): Promise<void> {
  const challenge = crypto.getRandomValues(new Uint8Array(32))
  const userIdBytes = new TextEncoder().encode(userId)

  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: 'Norte', id: window.location.hostname },
      user: { id: userIdBytes, name: email, displayName: email },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // ES256
        { type: 'public-key', alg: -257 }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
      attestation: 'none',
    },
  })) as PublicKeyCredential | null

  if (!credential) throw new Error('No se pudo registrar la huella en este dispositivo.')
  localStorage.setItem(storageKey(userId), bufferToBase64Url(credential.rawId))
}

/** Pide la huella/Face ID. Resuelve true si el dispositivo la verifica correctamente. */
export async function verifyBiometric(userId: string): Promise<boolean> {
  const storedId = localStorage.getItem(storageKey(userId))
  if (!storedId) return false

  const challenge = crypto.getRandomValues(new Uint8Array(32))
  try {
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        rpId: window.location.hostname,
        allowCredentials: [{ type: 'public-key', id: base64UrlToBuffer(storedId) }],
        userVerification: 'required',
        timeout: 60000,
      },
    })
    return assertion !== null
  } catch {
    // El usuario canceló, no coincidió la huella, o el navegador lo bloqueó.
    return false
  }
}

/** Desactiva la huella/Face ID en este dispositivo para este usuario. */
export function removeBiometric(userId: string): void {
  localStorage.removeItem(storageKey(userId))
}
