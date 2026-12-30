import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext, type AuthState } from '../auth/AuthContext'
import { withQuery } from '../test/harness'
import { client, reset, state } from '../test/writes'

vi.mock('../lib/supabase', () => ({ READONLY: false, supabase: () => client }))

const { default: Home } = await import('./Home')
const { default: Landing } = await import('./Landing')

function show(page: React.ReactNode, userId: string | null = 'u1') {
  const value: AuthState = {
    userId,
    role: userId ? 'user' : null,
    loading: false,
    signIn: async () => ({ error: null }),
    signOut: async () => {},
  }
  return render(
    withQuery(
      <AuthContext.Provider value={value}>
        <MemoryRouter>{page}</MemoryRouter>
      </AuthContext.Provider>,
    ),
  )
}

beforeEach(() => reset())

it('says the read failed instead of calling the next meeting unplanned', async () => {
  // The database was paused on 2026-12-30 and /hjem told the club it had broken §9.
  state.failReads = true
  show(<Home />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Kunne ikke hente data')
  expect(screen.queryByText('Ikke planlagt endnu')).not.toBeInTheDocument()
})

it('does not claim “ikke planlagt” before the answer is in', () => {
  show(<Home />)
  expect(screen.queryByText('Ikke planlagt endnu')).not.toBeInTheDocument()
})

it('still says so when the calendar really is empty', async () => {
  show(<Home />)
  expect(await screen.findByText('Ikke planlagt endnu')).toBeInTheDocument()
})

it('names the lead and what the lead wrote about the evening', async () => {
  reset({
    events: [
      { id: 'e', title: 'Erhvervsklub #32', date: '2999-01-01', time: '18.30', lead: 'Esben', location: 'Rio Bravo', description: 'Bagefter pub.' },
    ],
  })
  show(<Home />)
  expect(await screen.findByText('Lead: Esben')).toBeInTheDocument()
  expect(screen.getByText('Bagefter pub.')).toBeInTheDocument()
})

it('tells a visitor the calendar and the news could not be fetched', async () => {
  state.failReads = true
  show(<Landing />, null)
  expect(await screen.findByText('Kalenderen kan ikke hentes lige nu')).toBeInTheDocument()
  expect(await screen.findByText(/Nyhederne kan ikke hentes/)).toBeInTheDocument()
  expect(screen.queryByText('Datoen er ikke offentliggjort')).not.toBeInTheDocument()
})
