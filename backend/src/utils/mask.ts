/**
 * Mask a PIN code for public display.
 * e.g. "560034" -> "560***"
 * Short PINs are fully masked except the first digit.
 */
export function maskPinCode(pinCode: string): string {
  const digits = pinCode.replace(/\D/g, '')
  if (digits.length <= 3) {
    return '*'.repeat(digits.length)
  }
  return digits.slice(0, 3) + '*'.repeat(digits.length - 3)
}

/**
 * Generate a deterministic public alias from a full name.
 * e.g. "Aarav Mehta" -> "Aarav M."
 */
export function generatePublicAlias(fullName: string): string {
  const trimmed = fullName.trim()
  if (!trimmed) return 'Anonymous'
  const parts = trimmed.split(/\s+/)
  const firstName = parts[0]
  const lastInitial =
    parts.length > 1 && parts[parts.length - 1].length > 0
      ? ` ${parts[parts.length - 1][0]}.`
      : ''
  return `${firstName}${lastInitial}`
}

/**
 * Sanitize an object by removing sensitive fields before sending to client.
 */
export function stripSensitive<T extends Record<string, unknown>>(
  obj: T,
  fieldsToRemove: (keyof T)[],
): Partial<T> {
  const cleaned: Partial<T> = { ...obj }
  for (const field of fieldsToRemove) {
    delete cleaned[field]
  }
  return cleaned
}
