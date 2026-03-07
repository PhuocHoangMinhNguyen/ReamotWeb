import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SignIn from '../SignIn'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { signInWithEmailAndPassword } from 'firebase/auth'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  doc: jest.fn(),
  setDoc: jest.fn(),
  collection: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}))
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

const guestState = {
  auth: { authError: null, loading: false },
  firebase: { auth: {}, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const uninitializedState = {
  ...guestState,
  firebase: { auth: {}, initialized: false },
}

const authenticatedState = {
  ...guestState,
  firebase: { auth: { uid: 'user-123', email: 'user@example.com' }, initialized: true },
}

describe('SignIn component', () => {
  beforeEach(() => jest.clearAllMocks())

  test('shows spinner when Firebase auth is not yet initialized', () => {
    renderWithProviders(<SignIn />, { preloadedState: uninitializedState })
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /sign in/i })).not.toBeInTheDocument()
  })

  test('renders the sign-in form when initialized and not logged in', () => {
    renderWithProviders(<SignIn />, { preloadedState: guestState })
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  test('shows links to doctor and pharmacist sign-up pages', () => {
    renderWithProviders(<SignIn />, { preloadedState: guestState })
    expect(screen.getAllByRole('link', { name: /sign up/i })).toHaveLength(2)
  })

  test('redirects away when already logged in', () => {
    renderWithProviders(<SignIn />, {
      preloadedState: authenticatedState,
      initialEntries: ['/signin'],
    })
    expect(screen.queryByRole('heading', { name: /sign in/i })).not.toBeInTheDocument()
  })

  test('shows validation errors on empty form submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SignIn />, { preloadedState: guestState })

    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument()
    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })

  test('shows email validation error for invalid email format', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SignIn />, { preloadedState: guestState })

    await user.type(screen.getByLabelText(/email/i), 'notanemail')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument()
  })

  test('shows password validation error for short password', async () => {
    const user = userEvent.setup()
    renderWithProviders(<SignIn />, { preloadedState: guestState })

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.type(screen.getByLabelText(/password/i), '123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })

  test('calls signInWithEmailAndPassword on valid submit', async () => {
    signInWithEmailAndPassword.mockResolvedValueOnce({})
    const user = userEvent.setup()
    renderWithProviders(<SignIn />, { preloadedState: guestState })

    await user.type(screen.getByLabelText(/email/i), 'test@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() =>
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, 'test@example.com', 'password123')
    )
  })

  test('displays authError message from the Redux store', () => {
    renderWithProviders(<SignIn />, {
      preloadedState: {
        ...guestState,
        auth: { authError: 'Login failed. Check your email and password.', loading: false },
      },
    })
    expect(screen.getByText(/login failed/i)).toBeInTheDocument()
  })

  test('disables the submit button while loading', () => {
    renderWithProviders(<SignIn />, {
      preloadedState: {
        ...guestState,
        auth: { authError: null, loading: true },
      },
    })
    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
  })
})
