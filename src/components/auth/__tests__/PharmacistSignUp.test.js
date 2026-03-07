import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PharmacistSignUp from '../PharmacistSignUp'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { createUserWithEmailAndPassword } from 'firebase/auth'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  doc: jest.fn(() => 'pharmRef'),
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

describe('PharmacistSignUp component', () => {
  beforeEach(() => jest.clearAllMocks())

  test('shows spinner when not yet initialized', () => {
    renderWithProviders(<PharmacistSignUp />, {
      preloadedState: { ...guestState, firebase: { auth: {}, initialized: false } },
    })
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  test('renders the pharmacist registration form', () => {
    renderWithProviders(<PharmacistSignUp />, { preloadedState: guestState })
    expect(screen.getByRole('heading', { name: /create pharmacist account/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
  })

  test('redirects away when already logged in', () => {
    renderWithProviders(<PharmacistSignUp />, {
      preloadedState: {
        ...guestState,
        firebase: { auth: { uid: 'user-123' }, initialized: true },
      },
    })
    expect(
      screen.queryByRole('heading', { name: /create pharmacist account/i })
    ).not.toBeInTheDocument()
  })

  test('shows validation errors for all empty fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(<PharmacistSignUp />, { preloadedState: guestState })

    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/invalid email address/i)).toBeInTheDocument()
    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })

  test('calls createUserWithEmailAndPassword on valid submit', async () => {
    createUserWithEmailAndPassword.mockResolvedValueOnce({ user: { uid: 'pharm-uid' } })
    const user = userEvent.setup()
    renderWithProviders(<PharmacistSignUp />, { preloadedState: guestState })

    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe')
    await user.type(screen.getByLabelText(/email/i), 'jane@pharmacy.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() =>
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        {},
        'jane@pharmacy.com',
        'password123'
      )
    )
  })

  test('displays authError from the store', () => {
    renderWithProviders(<PharmacistSignUp />, {
      preloadedState: {
        ...guestState,
        auth: { authError: 'Registration failed', loading: false },
      },
    })
    expect(screen.getByText(/registration failed/i)).toBeInTheDocument()
  })

  test('disables submit button while loading', () => {
    renderWithProviders(<PharmacistSignUp />, {
      preloadedState: {
        ...guestState,
        auth: { authError: null, loading: true },
      },
    })
    expect(screen.getByRole('button', { name: /creating account/i })).toBeDisabled()
  })
})
