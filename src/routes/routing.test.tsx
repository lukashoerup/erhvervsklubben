import { vi } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { AuthContext, type AuthState } from '../auth/AuthContext'
import { ROUTES } from './routes'
import { withQuery } from '../test/harness'

/**
 * Route protection, tested offline.
 *
 * These never touch Supabase — the auth state is supplied directly through the
 * context, which is exactly why AuthContext has no default implementation. The
 * fast suite has to run in CI without the database stack.
 *
 * Worth being clear about what this proves and what it does not: these are
 * *behaviour* tests, not security tests. Anyone can bypass JavaScript. The
 * security is in the database policies (tests/rls). This is what makes the site
 * behave correctly for someone using it normally.
 */
function renderAt(path: string, auth: Partial<AuthState>) {
  const value: AuthState = {
    userId: null,
    role: null,
    loading: false,
    signIn: async () => ({ error: null }),
    signOut: async () => {},
    ...auth,
  }
  return render(
    withQuery(
      <AuthContext.Provider value={value}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </AuthContext.Provider>,
    ),
  )
}

const MEMBER = { userId: 'u-1', role: 'user' as const }
const ADMIN = { userId: 'u-2', role: 'admin' as const }

const MEMBER_PATHS = ROUTES.filter((r) => r.access === 'member').map((r) => r.path)
const ADMIN_PATHS = ROUTES.filter((r) => r.access === 'admin').map((r) => r.path)

// --------------------------------------------------------------- the policy
//
// Everything below derives its expectations from ROUTES, which proves the
// guards work but cannot catch a route declared at the *wrong* level — the
// tests would simply verify the mistake. Caught in review: downgrading
// /oekonomi to 'member' left the whole suite green.
//
// So the intended policy is written out here, independently. Changing an access
// level now fails until someone changes this line too, which is the point: it
// should take a deliberate act, not a one-word edit.
const INTENDED: Record<string, string> = {
  '/login': 'public',
  // Public since 2026-07-27, and the members' front page moved to /hjem. Lukas:
  // "There should be a landing page for both members and the public… Then
  // everything else should be behind the login page." `/` is the URL people
  // type and share, so it is the club's face; a signed-in member is forwarded
  // from it to /hjem. Changing this line back would put a password box in
  // front of anyone who has merely heard of the club.
  '/': 'public',
  '/hjem': 'member',
  '/anciennitet': 'member',
  '/nyheder': 'member',
  '/regler': 'member',
  // Members, not admins — Lukas, 2026-07-27, correcting the call made a day
  // earlier. It is the members' money and §8 lays the accounts before all of
  // them; the treasurer's extra powers are gated inside the page instead.
  '/oekonomi': 'member',
}

test('every route is declared at the access level we intend', () => {
  const actual = Object.fromEntries(ROUTES.map((r) => [r.path, r.access]))
  expect(actual).toEqual(INTENDED)
})

// -------------------------------------------------------------- signed out
describe('a signed-out visitor', () => {
  test.each(MEMBER_PATHS)('is sent to the login page from %s', (path) => {
    renderAt(path, {})
    expect(screen.getByLabelText('Adgangskode')).toBeInTheDocument()
  })

  test.each(ADMIN_PATHS)('is sent to the login page from %s', (path) => {
    renderAt(path, {})
    expect(screen.getByLabelText('Adgangskode')).toBeInTheDocument()
  })

  test('can reach the login page itself', () => {
    renderAt('/login', {})
    expect(screen.getByRole('button', { name: 'Log ind' })).toBeInTheDocument()
  })

  test('lands on the club, not on a password box', () => {
    renderAt('/', {})
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Et netværk i København')
    expect(screen.queryByLabelText('Adgangskode')).not.toBeInTheDocument()
  })

  // The old behaviour sent a stray link to the login form, because `/` was
  // gated. It now shows the club — a mistyped URL is not a security event.
  test('an unknown URL shows the landing page', () => {
    renderAt('/findes-ikke', {})
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Et netværk i København')
  })

  test('is shown nothing that belongs to the membership', () => {
    renderAt('/', {})
    expect(screen.queryByRole('navigation', { name: 'Hovedmenu' })).not.toBeInTheDocument()
    expect(screen.queryByText('Log ud')).not.toBeInTheDocument()
  })
})

// ------------------------------------------------------------ still loading
test('a hard refresh does not bounce a signed-in member to the login page', () => {
  // The session is known only after an async lookup. Redirecting during that
  // window would log everyone out on every refresh — the classic version of
  // this bug, and invisible until someone reloads.
  renderAt('/anciennitet', { loading: true, userId: null })
  expect(screen.queryByLabelText('Adgangskode')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Indlæser')).toBeInTheDocument()
})

// ----------------------------------------------------------------- a member
describe('a signed-in member', () => {
  test.each(MEMBER_PATHS)('can reach %s', (path) => {
    renderAt(path, MEMBER)
    expect(screen.queryByLabelText('Adgangskode')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Hovedmenu' })).toBeInTheDocument()
  })

  test.each(ADMIN_PATHS)('is refused %s, and told why', (path) => {
    renderAt(path, MEMBER)
    // Not a blank screen: an empty page reads as a broken site.
    expect(screen.getByRole('heading', { name: 'Kun for kassereren' })).toBeInTheDocument()
  })

  test('is not offered the treasurer link on the front page', () => {
    renderAt('/hjem', MEMBER)
    expect(screen.queryByText(/Klubkassen/)).not.toBeInTheDocument()
  })

  // The landing page is for people who have not signed in. A member who opens
  // the URL they always have — or taps a shared link — should get their own
  // front page without knowing that /hjem exists.
  test('is forwarded from the landing page to their own', () => {
    renderAt('/', MEMBER)
    expect(screen.getByRole('navigation', { name: 'Hovedmenu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  test('does not watch the public page flash past while the session loads', () => {
    // Same trap as the hard-refresh case, one page over: acting on a null
    // userId during the lookup would start the four-second intro under a
    // member on every single load, then swap it for /hjem.
    renderAt('/', { loading: true, userId: null })
    expect(screen.getByLabelText('Indlæser')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })
})

// ------------------------------------------------------------------ admin
describe('an admin', () => {
  test.each([...MEMBER_PATHS, ...ADMIN_PATHS])('can reach %s', (path) => {
    renderAt(path, ADMIN)
    expect(screen.queryByRole('heading', { name: 'Kun for kassereren' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Adgangskode')).not.toBeInTheDocument()
  })

  test('is offered the treasurer link on the front page', () => {
    renderAt('/', ADMIN)
    expect(screen.getByText(/Klubkassen/)).toBeInTheDocument()
  })
})

// ------------------------------------------------------- returning to intent
test('signing in returns you to the page you asked for', async () => {
  const user = userEvent.setup()

  // The provider is created outside the stateful component on purpose: calling
  // withQuery in the render body would build a fresh QueryClient on every
  // update and quietly reset the tree mid-test.
  function Harness() {
    const [signedIn, setSignedIn] = useState(false)
    return (
      <AuthContext.Provider
        value={{
          userId: signedIn ? 'u-1' : null,
          role: signedIn ? 'user' : null,
          loading: false,
          signIn: async () => {
            setSignedIn(true)
            return { error: null }
          },
          signOut: async () => {},
        }}
      >
        <MemoryRouter initialEntries={['/regler']}>
          <App />
        </MemoryRouter>
      </AuthContext.Provider>
    )
  }

  render(withQuery(<Harness />))
  await user.type(screen.getByLabelText('E-mail'), 'bob@test.local')
  await user.type(screen.getByLabelText('Adgangskode'), 'password123')
  await user.click(screen.getByRole('button', { name: 'Log ind' }))

  // Back to /regler, not dumped on the front page.
  expect(await screen.findByRole('heading', { name: 'Bødekasseregulativ' })).toBeInTheDocument()
})

// ------------------------------------------------------------- failed login
test('a wrong password says so, without revealing whether the email exists', async () => {
  const user = userEvent.setup()
  renderAt('/login', {
    signIn: async () => ({ error: 'Forkert e-mail eller adgangskode.' }),
  })

  await user.type(screen.getByLabelText('E-mail'), 'bob@test.local')
  await user.type(screen.getByLabelText('Adgangskode'), 'wrong')
  await user.click(screen.getByRole('button', { name: 'Log ind' }))

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Forkert e-mail eller adgangskode.')
})

test('a new page starts at its top', async () => {
  // Økonomi opened 1.271 px down after a scroll on Anciennitet.
  const user = userEvent.setup()
  renderAt('/hjem', MEMBER)
  vi.mocked(window.scrollTo).mockClear()
  await user.click(screen.getByRole('link', { name: 'Regler' }))
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
})

test('signing out lands on the club’s page, not on the password box', async () => {
  const user = userEvent.setup()
  function Harness() {
    const [userId, setUserId] = useState<string | null>('u-1')
    return (
      <AuthContext.Provider
        value={{
          userId,
          role: userId ? 'user' : null,
          loading: false,
          signIn: async () => ({ error: null }),
          signOut: async () => setUserId(null),
        }}
      >
        <MemoryRouter initialEntries={['/regler']}>
          <App />
        </MemoryRouter>
      </AuthContext.Provider>
    )
  }
  render(withQuery(<Harness />))
  await user.click(screen.getByRole('button', { name: 'Log ud' }))
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Et netværk i København')
  expect(screen.queryByLabelText('Adgangskode')).not.toBeInTheDocument()
})
