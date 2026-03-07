import React from 'react'
import { screen } from '@testing-library/react'
import PrescriptionList from '../PrescriptionList'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { onSnapshot, collection, orderBy, query } from 'firebase/firestore'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  onSnapshot: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
  doc: jest.fn(),
  setDoc: jest.fn(),
}))

const baseState = {
  auth: { authError: null, loading: false },
  firebase: { auth: { uid: 'user-123' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const sampleDocs = [
  {
    id: 'rx-1',
    patientEmail: 'patient@test.com',
    name: 'Amoxicillin',
    number: '1',
    times: '3',
    type: 'Tablet',
    createdAt: { toDate: () => ({ toLocaleDateString: () => '1/1/2024' }) },
    note: 'Take with food',
  },
  {
    id: 'rx-2',
    patientEmail: 'other@test.com',
    name: 'Ibuprofen',
    number: '2',
    times: '2',
    type: 'Capsule',
    createdAt: { toDate: () => ({ toLocaleDateString: () => '2/1/2024' }) },
    note: '',
  },
]

function makeDocs(items) {
  return {
    docs: items.map((item) => ({
      id: item.id,
      data: () => item,
    })),
  }
}

describe('PrescriptionList component', () => {
  const mockUnsubscribe = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    collection.mockReturnValue('col')
    orderBy.mockReturnValue('orderByClause')
    query.mockReturnValue('q')
  })

  test('shows loading skeletons before onSnapshot fires', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText(/no prescriptions yet/i)).not.toBeInTheDocument()
  })

  test('shows empty state when Firestore returns no documents', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb({ docs: [] })
      return mockUnsubscribe
    })
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(screen.getByText(/no prescriptions yet/i)).toBeInTheDocument()
  })

  test('renders prescription rows from Firestore snapshot', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb(makeDocs(sampleDocs))
      return mockUnsubscribe
    })
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(screen.getByText('patient@test.com')).toBeInTheDocument()
    expect(screen.getByText('Amoxicillin')).toBeInTheDocument()
    expect(screen.getByText('Tablet')).toBeInTheDocument()
    expect(screen.getByText('Take with food')).toBeInTheDocument()
    expect(screen.getByText('other@test.com')).toBeInTheDocument()
    expect(screen.getByText('Ibuprofen')).toBeInTheDocument()
  })

  test('sets up onSnapshot with correct collection and ordering', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(collection).toHaveBeenCalledWith({}, 'prescription')
    expect(orderBy).toHaveBeenCalledWith('createdAt', 'desc')
    expect(query).toHaveBeenCalledWith('col', 'orderByClause')
    expect(onSnapshot).toHaveBeenCalledWith('q', expect.any(Function))
  })

  test('calls unsubscribe on unmount', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    const { unmount } = renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    unmount()

    expect(mockUnsubscribe).toHaveBeenCalledTimes(1)
  })

  test('renders a "New Prescription" link', () => {
    onSnapshot.mockImplementation((q, cb) => { cb({ docs: [] }); return mockUnsubscribe })
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(screen.getByRole('link', { name: /new prescription/i })).toBeInTheDocument()
  })

  test('shows — for missing note field', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb(makeDocs([sampleDocs[1]]))
      return mockUnsubscribe
    })
    renderWithProviders(<PrescriptionList />, { preloadedState: baseState })

    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
