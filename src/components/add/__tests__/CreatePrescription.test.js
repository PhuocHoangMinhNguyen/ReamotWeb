import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import CreatePrescription from '../CreatePrescription'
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
  firebase: { auth: { uid: 'doctor-123', email: 'dr@hospital.com', role: 'doctor' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const unauthenticatedState = {
  ...authenticatedState,
  firebase: { auth: {}, initialized: true },
}

const pharmacistState = {
  ...authenticatedState,
  firebase: { auth: { uid: 'pharm-123', email: 'p@pharmacy.com', role: 'pharmacist' }, initialized: true },
}

async function fillAndSubmitForm(user) {
  await user.type(screen.getByLabelText(/patient email/i), 'patient@test.com')
  await user.type(screen.getByLabelText(/medicine name/i), 'Amoxicillin')
  await user.type(screen.getByLabelText(/dosage \(qty\)/i), '1')
  await user.type(screen.getByLabelText(/times per day/i), '3')
  await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
  await user.click(screen.getByRole('button', { name: /create prescription/i }))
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

  test('redirects pharmacists away from prescription creation', () => {
    renderWithProviders(<CreatePrescription />, { preloadedState: pharmacistState })
    expect(screen.queryByRole('heading', { name: /new prescription/i })).not.toBeInTheDocument()
  })

  test('renders the prescription form when authenticated as doctor', () => {
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })
    expect(screen.getByRole('heading', { name: /new prescription/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/patient email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/dosage \(qty\)/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/times per day/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/medicine type/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create prescription/i })).toBeInTheDocument()
  })

  test('form inputs have aria-describedby linked to error messages', async () => {
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await user.click(screen.getByRole('button', { name: /create prescription/i }))

    const emailInput = await screen.findByLabelText(/patient email/i)
    expect(emailInput).toHaveAttribute('aria-describedby', 'patientEmail-error')
    expect(screen.getByText(/invalid patient email/i)).toHaveAttribute('id', 'patientEmail-error')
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

  describe('dosage validation (TS-008)', () => {
    test('rejects zero dosage number', async () => {
      const user = userEvent.setup()
      renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

      await user.type(screen.getByLabelText(/patient email/i), 'p@test.com')
      await user.type(screen.getByLabelText(/medicine name/i), 'Drug')
      await user.type(screen.getByLabelText(/dosage \(qty\)/i), '0')
      await user.type(screen.getByLabelText(/times per day/i), '1')
      await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
      await user.click(screen.getByRole('button', { name: /create prescription/i }))

      expect(await screen.findByText(/must be a positive whole number/i)).toBeInTheDocument()
    })

    test('rejects negative dosage number', async () => {
      const user = userEvent.setup()
      renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

      await user.type(screen.getByLabelText(/patient email/i), 'p@test.com')
      await user.type(screen.getByLabelText(/medicine name/i), 'Drug')
      await user.type(screen.getByLabelText(/dosage \(qty\)/i), '-1')
      await user.type(screen.getByLabelText(/times per day/i), '1')
      await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
      await user.click(screen.getByRole('button', { name: /create prescription/i }))

      expect(await screen.findByText(/must be a positive whole number/i)).toBeInTheDocument()
    })

    test('rejects non-numeric dosage', async () => {
      const user = userEvent.setup()
      renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

      await user.type(screen.getByLabelText(/patient email/i), 'p@test.com')
      await user.type(screen.getByLabelText(/medicine name/i), 'Drug')
      await user.type(screen.getByLabelText(/dosage \(qty\)/i), 'abc')
      await user.type(screen.getByLabelText(/times per day/i), '1')
      await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
      await user.click(screen.getByRole('button', { name: /create prescription/i }))

      expect(await screen.findByText(/must be a positive whole number/i)).toBeInTheDocument()
    })

    test('rejects dosage number exceeding maximum (> 99)', async () => {
      const user = userEvent.setup()
      renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

      await user.type(screen.getByLabelText(/patient email/i), 'p@test.com')
      await user.type(screen.getByLabelText(/medicine name/i), 'Drug')
      await user.type(screen.getByLabelText(/dosage \(qty\)/i), '100')
      await user.type(screen.getByLabelText(/times per day/i), '1')
      await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
      await user.click(screen.getByRole('button', { name: /create prescription/i }))

      expect(await screen.findByText(/maximum dosage is 99/i)).toBeInTheDocument()
    })

    test('rejects times per day exceeding maximum (> 12)', async () => {
      const user = userEvent.setup()
      renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

      await user.type(screen.getByLabelText(/patient email/i), 'p@test.com')
      await user.type(screen.getByLabelText(/medicine name/i), 'Drug')
      await user.type(screen.getByLabelText(/dosage \(qty\)/i), '1')
      await user.type(screen.getByLabelText(/times per day/i), '13')
      await user.selectOptions(screen.getByLabelText(/medicine type/i), 'Tablet')
      await user.click(screen.getByRole('button', { name: /create prescription/i }))

      expect(await screen.findByText(/maximum is 12 times per day/i)).toBeInTheDocument()
    })
  })

  test('calls addDoc and shows toast.success on valid submit', async () => {
    const { toast } = require('sonner')
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockResolvedValueOnce({ id: 'new-rx-id' })
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await fillAndSubmitForm(user)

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
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Prescription created successfully'))
  })

  test('navigates to /prescriptions on successful submit', async () => {
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockResolvedValueOnce({ id: 'new-rx-id' })
    const user = userEvent.setup()

    render(
      <Provider store={buildStore(authenticatedState)}>
        <MemoryRouter initialEntries={['/prescriptions/new']}>
          <Routes>
            <Route path="/prescriptions/new" element={<CreatePrescription />} />
            <Route path="/prescriptions" element={<div>Prescriptions List</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>
    )

    await fillAndSubmitForm(user)

    await waitFor(() => expect(screen.getByText('Prescriptions List')).toBeInTheDocument())
  })

  test('shows toast.error when submit fails', async () => {
    const { toast } = require('sonner')
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockRejectedValueOnce(new Error('Firestore error'))
    const user = userEvent.setup()
    renderWithProviders(<CreatePrescription />, { preloadedState: authenticatedState })

    await fillAndSubmitForm(user)

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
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
