import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CreateMedicine from '../CreateMedicine'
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
  firebase: { auth: { uid: 'pharm-123', email: 'jane@pharmacy.com' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const unauthenticatedState = {
  ...authenticatedState,
  firebase: { auth: {}, initialized: true },
}

describe('CreateMedicine component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    serverTimestamp.mockReturnValue('SERVER_TIMESTAMP')
  })

  test('redirects to /signin when not authenticated', () => {
    renderWithProviders(<CreateMedicine />, { preloadedState: unauthenticatedState })
    expect(screen.queryByRole('heading', { name: /add medicine/i })).not.toBeInTheDocument()
  })

  test('renders the medicine form when authenticated', () => {
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })
    expect(screen.getByRole('heading', { name: /add medicine/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/barcode/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add medicine/i })).toBeInTheDocument()
  })

  test('shows validation errors on empty form submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await user.click(screen.getByRole('button', { name: /add medicine/i }))

    expect(await screen.findByText(/medicine name is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/description is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/barcode is required/i)).toBeInTheDocument()
  })

  test('calls addDoc on valid form submit', async () => {
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockResolvedValueOnce({ id: 'new-med-id' })
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await user.type(screen.getByLabelText(/medicine name/i), 'Paracetamol 500mg')
    await user.type(screen.getByLabelText(/description/i), 'Pain reliever')
    await user.type(screen.getByLabelText(/barcode/i), '8901234567890')
    await user.click(screen.getByRole('button', { name: /add medicine/i }))

    await waitFor(() =>
      expect(addDoc).toHaveBeenCalledWith('medicineCol', {
        name: 'Paracetamol 500mg',
        description: 'Pain reliever',
        barcode: '8901234567890',
        createdAt: 'SERVER_TIMESTAMP',
      })
    )
  })

  test('disables submit button while loading', () => {
    renderWithProviders(<CreateMedicine />, {
      preloadedState: {
        ...authenticatedState,
        medicine: { medicines: [], loading: true, error: null },
      },
    })
    expect(screen.getByRole('button', { name: /adding/i })).toBeDisabled()
  })

  test('has a Clear button that resets the form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await user.type(screen.getByLabelText(/medicine name/i), 'Paracetamol')
    await user.click(screen.getByRole('button', { name: /clear/i }))

    expect(screen.getByLabelText(/medicine name/i)).toHaveValue('')
  })
})
