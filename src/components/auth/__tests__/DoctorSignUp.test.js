import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DoctorSignUp from '../DoctorSignUp'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { createUserWithEmailAndPassword } from 'firebase/auth'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  doc: jest.fn(() => 'docRef'),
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
  firebase: { auth: { uid: 'user-123' }, initialized: true },
}

describe('DoctorSignUp component', () => {
  beforeEach(() => jest.clearAllMocks())

  test('shows spinner when not yet initialized', () => {
    renderWithProviders(<DoctorSignUp />, { preloadedState: uninitializedState })
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /create account/i })).not.toBeInTheDocument()
  })

  test('renders the registration form when initialized and not logged in', () => {
    renderWithProviders(<DoctorSignUp />, { preloadedState: guestState })
    expect(screen.getByRole('heading', { name: /create doctor account/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  test('redirects away when already logged in', () => {
    renderWithProviders(<DoctorSignUp />, {
      preloadedState: authenticatedState,
      initialEntries: ['/signup/doctor'],
    })
    expect(screen.queryByRole('heading', { name: /create doctor account/i })).not.toBeInTheDocument()
  })

  test('shows validation errors for all empty fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<DoctorSignUp />, { preloadedState: guestState })

    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument()
    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })

  test('calls createUserWithEmailAndPassword on valid submit', async () => {
    createUserWithEmailAndPassword.mockResolvedValueOnce({ user: { uid: 'new-uid' } })
    const user = userEvent.setup()
    renderWithProviders(<DoctorSignUp />, { preloadedState: guestState })

    await user.type(screen.getByLabelText(/full name/i), 'Dr. Smith')
    await user.type(screen.getByLabelText(/email/i), 'dr@hospital.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() =>
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        {},
        'dr@hospital.com',
        'password123'
      )
    )
  })

  test('shows authError from store', () => {
    renderWithProviders(<DoctorSignUp />, {
      preloadedState: {
        ...guestState,
        auth: { authError: 'Email already in use', loading: false },
      },
    })
    expect(screen.getByText(/email already in use/i)).toBeInTheDocument()
  })

  test('disables submit button while loading', () => {
    renderWithProviders(<DoctorSignUp />, {
      preloadedState: {
        ...guestState,
        auth: { authError: null, loading: true },
      },
    })
    expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled()
  })

  test('shows sign-in link', () => {
    renderWithProviders(<DoctorSignUp />, { preloadedState: guestState })
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()
  })
})
