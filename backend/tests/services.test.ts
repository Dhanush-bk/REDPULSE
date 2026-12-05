import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { setup, teardown, cleanDb } from './setup'

describe('Services smoke tests', () => {
  beforeAll(async () => {
    await setup()
  })

  afterAll(async () => {
    await teardown()
  })

  beforeEach(async () => {
    await cleanDb()
  })

  it('should hash and verify passwords', async () => {
    const { hashPassword, verifyPassword } = await import('../src/utils/crypto')
    const hash = await hashPassword('securePassword123')
    expect(await verifyPassword('securePassword123', hash)).toBe(true)
    expect(await verifyPassword('wrongPassword', hash)).toBe(false)
  })

  it('should mask PIN codes correctly', async () => {
    const { maskPinCode } = await import('../src/utils/mask')
    expect(maskPinCode('560034')).toBe('560***')
    expect(maskPinCode('12345')).toBe('123**')
    expect(maskPinCode('12')).toBe('**')
  })

  it('should generate public aliases', async () => {
    const { generatePublicAlias } = await import('../src/utils/mask')
    expect(generatePublicAlias('Aarav Mehta')).toBe('Aarav M.')
    expect(generatePublicAlias('Meera')).toBe('Meera')
  })
})
