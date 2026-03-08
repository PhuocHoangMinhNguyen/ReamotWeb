import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import CreateMedicine from '../CreateMedicine'
import { renderWithProviders, buildStore } from '../../../test-utils/renderWithProviders'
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
  firebase: { auth: { uid: 'pharm-123', email: 'jane@pharmacy.com', role: 'pharmacist' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const unauthenticatedState = {
  ...authenticatedState,
  firebase: { auth: {}, initialized: true },
}

const doctorState = {
  ...authenticatedState,
  firebase: { auth: { uid: 'doc-123', email: 'dr@hospital.com', role: 'doctor' }, initialized: true },
}

async function fillAndSubmitForm(user) {
  await user.type(screen.getByLabelText(/medicine name/i), 'Paracetamol 500mg')
  await user.type(screen.getByLabelText(/description/i), 'Pain reliever')
  await user.type(screen.getByLabelText(/barcode/i), '8901234567890')
  await user.click(screen.getByRole('button', { name: /add medicine/i }))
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

  test('redirects doctors away from medicine creation', () => {
    renderWithProviders(<CreateMedicine />, { preloadedState: doctorState })
    expect(screen.queryByRole('heading', { name: /add medicine/i })).not.toBeInTheDocument()
  })

  test('renders the medicine form when authenticated as pharmacist', () => {
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })
    expect(screen.getByRole('heading', { name: /add medicine/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/barcode/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add medicine/i })).toBeInTheDocument()
  })

  test('form inputs have aria-describedby linked to error messages', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await user.click(screen.getByRole('button', { name: /add medicine/i }))

    const nameInput = await screen.findByLabelText(/medicine name/i)
    expect(nameInput).toHaveAttribute('aria-describedby', 'name-error')
    expect(screen.getByText(/medicine name is required/i)).toHaveAttribute('id', 'name-error')
  })

  test('shows validation errors on empty form submit', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await user.click(screen.getByRole('button', { name: /add medicine/i }))

    expect(await screen.findByText(/medicine name is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/description is required/i)).toBeInTheDocument()
    expect(await screen.findByText(/barcode is required/i)).toBeInTheDocument()
  })

  test('calls addDoc and shows toast.success on valid submit', async () => {
    const { toast } = require('sonner')
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockResolvedValueOnce({ id: 'new-med-id' })
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await fillAndSubmitForm(user)

    await waitFor(() =>
      expect(addDoc).toHaveBeenCalledWith('medicineCol', {
        name: 'Paracetamol 500mg',
        description: 'Pain reliever',
        barcode: '8901234567890',
        createdAt: 'SERVER_TIMESTAMP',
      })
    )
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Medicine added to catalog'))
  })

  test('navigates to /medicines on successful submit', async () => {
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockResolvedValueOnce({ id: 'new-med-id' })
    const user = userEvent.setup()

    render(
      <Provider store={buildStore(authenticatedState)}>
        <MemoryRouter initialEntries={['/medicines/new']}>
          <Routes>
            <Route path="/medicines/new" element={<CreateMedicine />} />
            <Route path="/medicines" element={<div>Medicines List</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    )

    await fillAndSubmitForm(user)

    await waitFor(() => expect(screen.getByText('Medicines List')).toBeInTheDocument())
  })

  test('shows toast.error when submit fails', async () => {
    const { toast } = require('sonner')
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockRejectedValueOnce(new Error('Firestore error'))
    const user = userEvent.setup()
    renderWithProviders(<CreateMedicine />, { preloadedState: authenticatedState })

    await fillAndSubmitForm(user)

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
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
