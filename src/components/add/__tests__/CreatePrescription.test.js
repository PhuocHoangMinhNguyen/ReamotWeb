import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CreatePrescription from '../CreatePrescription'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(() => 'SERVER_TIMESTAMP'),
  doc: jest.fn(),
  setDoc: jest.fn(),
  onSnapshot: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
}))
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

const authenticatedState = {
  auth: { authError: null, loading: false },
  firebase: { auth: { uid: 'doctor-123', email: 'dr@hospital.com' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const unauthenticatedState = {
  ...authenticatedState,
  firebase: { auth: {}, initialized: true },
}

describe('CreatePrescription component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    serverTimestamp.mockReturnValue('SERVER_TIMESTAMP')
  })

  test('redirects to /signin when not authenticated', () => {
    renderWithProviders(<CreatePrescription />, { preloadedState: unauthenticatedState })
    expect(screen.queryByRole('heading', { name: /new prescription/i })).not.toBeInTheDocument()
  })

  test('renders the prescription form when authenticated', () => {
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })
    expect(screen.getByRole('heading', { name: /new prescription/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/patient email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/dosage \(qty\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/times per day/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine type/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create prescription/i })).toBeInTheDocument()
  })

  test('shows validation errors on empty form submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await user.click(screen.getByRole('button', { name: /create prescription/i }))

    expect(await screen.findByText(/invalid patient email/i)).toBeInTheDocument()
    expect(await screen.findByText(/medicine name is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/dosage number is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/dosage times is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/medicine type is required/i)).toBeInTheDocument()
  })

  test('calls addDoc on valid form submit', async () => {
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockResolvedValueOnce({ id: 'new-rx-id' })
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await user.type(screen.getByLabelText(/patient email/i), 'patient@test.com')
    await user.type(screen.getByLabelText(/medicine name/i), 'Amoxicillin')
    await user.type(screen.getByLabelText(/dosage \(qty\)/i), '1')
    await user.type(screen.getByLabelText(/times per day/i), '3')
    await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
    await user.click(screen.getByRole('button', { name: /create prescription/i }))

    await waitFor(() =>
      expect(addDoc).toHaveBeenCalledWith('prescriptionCol', {
        patientEmail: 'patient@test.com',
        name: 'Amoxicillin',
        number: '1',
        times: '3',
        type: 'Tablet',
        note: '',
        createdAt: 'SERVER_TIMESTAMP',
      })
    )
  })

  test('disables submit button while loading', () => {
    renderWithProviders(<CreatePrescription />, {
      preloadedState: {
        ...authenticatedState,
        prescription: { prescriptions: [], loading: true, error: null },
      },
    })
    expect(screen.getByRole('button', { name: /creating/i })).toBeDisabled()
  })

  test('has a Clear button that resets the form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await user.type(screen.getByLabelText(/patient email/i), 'patient@test.com')
    await user.click(screen.getByRole('button', { name: /clear/i }))

    expect(screen.getByLabelText(/patient email/i)).toHaveValue('')
  })

  test('has a back link to /prescriptions', () => {
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })
    expect(screen.getByRole('link')).toBeInTheDocument()
  })
})
