import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import AppLayout from '../AppLayout'
import { buildStore } from '../../../test-utils/renderWithProviders'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  doc: jest.fn(),
  setDoc: jest.fn(),
  getDoc: jest.fn(),
  collection: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}))
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

const baseState = {
  auth: { authError: null, loading: false },
  firebase: { auth: { uid: 'user-123', email: 'user@test.com' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

function renderAppLayout(state = baseState, initialPath = '/prescriptions') {
  return render(
    <Provider store={buildStore(state)}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/prescriptions" element={<div>Prescriptions Page</div>} />
            <Route path="/medicines" element={<div>Medicines Page</div>} />
          </Route>
          <Route path="/signin" element={<div>Sign In Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  )
}

describe('AppLayout component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders nav links for Prescriptions and Medicines', () => {
    renderAppLayout()
    expect(screen.getByRole('link', { name: /prescriptions/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /medicines/i })).toBeInTheDocument()
  })

  test('displays the signed-in user email', () => {
    renderAppLayout()
    expect(screen.getByText('user@test.com')).toBeInTheDocument()
  })

  test('renders outlet content', () => {
    renderAppLayout()
    expect(screen.getByText('Prescriptions Page')).toBeInTheDocument()
  })

  test('prescriptions link has aria-current="page" when on /prescriptions', () => {
    renderAppLayout(baseState, '/prescriptions')
    const link = screen.getByRole('link', { name: /prescriptions/i })
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  test('medicines link does not have aria-current when on /prescriptions', () => {
    renderAppLayout(baseState, '/prescriptions')
    const link = screen.getByRole('link', { name: /medicines/i })
    expect(link).not.toHaveAttribute('aria-current', 'page')
  })

  test('medicines link has aria-current="page" when on /medicines', () => {
    renderAppLayout(baseState, '/medicines')
    const link = screen.getByRole('link', { name: /medicines/i })
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  test('sign out button navigates to /signin on success', async () => {
    const { signOut: firebaseSignOut } = require('firebase/auth')
    firebaseSignOut.mockResolvedValueOnce(undefined)
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(screen.getByRole('button', { name: /sign out/i }))

    await waitFor(() => expect(screen.getByText('Sign In Page')).toBeInTheDocument())
  })

  test('sign out button shows toast.error and does not navigate on failure', async () => {
    const { toast } = require('sonner')
    const { signOut: firebaseSignOut } = require('firebase/auth')
    firebaseSignOut.mockRejectedValueOnce(new Error('Network error'))
    const user = userEvent.setup()
    renderAppLayout()

    await user.click(screen.getByRole('button', { name: /sign out/i }))

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(screen.queryByText('Sign In Page')).not.toBeInTheDocument()
  })

  test('mobile toggle button is rendered', () => {
    renderAppLayout()
    expect(screen.getByRole('button', { name: /toggle sidebar/i })).toBeInTheDocument()
  })

  test('renders the Reamot brand name', () => {
    renderAppLayout()
    expect(screen.getAllByText('Reamot').length).toBeGreaterThanOrEqual(1)
  })
})
