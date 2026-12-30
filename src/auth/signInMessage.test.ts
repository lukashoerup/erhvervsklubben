import { expect, it } from 'vitest'
import { signInMessage } from './AuthProvider'

it('blames the password only when the server refused it', () => {
  expect(signInMessage(400)).toBe('Forkert e-mail eller adgangskode.')
  // 540 is Supabase's own code for a paused project; undefined is no answer at all.
  for (const s of [undefined, 0, 500, 540]) expect(signInMessage(s)).toMatch(/kan ikke få fat i/)
  expect(signInMessage(429)).toMatch(/For mange forsøg/)
})
