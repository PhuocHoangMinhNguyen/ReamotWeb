import React from 'react'
import { screen } from '@testing-library/react'
import MedicineList from '../MedicineList'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import { onSnapshot, collection, orderBy, query, limit } from 'firebase/firestore'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/firestore', () => ({
  collection: jest.fn(),
  onSnapshot: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
  limit: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
  doc: jest.fn(),
  setDoc: jest.fn(),
}))
jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }))

const baseState = {
  auth: { authError: null, loading: false },
  firebase: { auth: { uid: 'user-123' }, initialized: true },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

const sampleDocs = [
  {
    id: 'med-1',
    name: 'Paracetamol 500mg',
    description: 'Pain reliever and fever reducer',
    barcode: '8901234567890',
    createdAt: { toDate: () => ({ toLocaleDateString: () => '1/1/2024' }) },
  },
  {
    id: 'med-2',
    name: 'Ibuprofen 400mg',
    description: '',
    barcode: '',
    createdAt: { toDate: () => ({ toLocaleDateString: () => '2/1/2024' }) },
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

describe('MedicineList component', () => {
  const mockUnsubscribe = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    collection.mockReturnValue('col')
    orderBy.mockReturnValue('orderByClause')
    limit.mockReturnValue('limitClause')
    query.mockReturnValue('q')
  })

  test('shows loading skeletons before onSnapshot fires', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByText(/no medicines yet/i)).not.toBeInTheDocument()
  })

  test('shows empty state when Firestore returns no documents', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb({ docs: [] })
      return mockUnsubscribe
    })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getByText(/no medicines yet/i)).toBeInTheDocument()
  })

  test('renders medicine rows from Firestore snapshot', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb(makeDocs(sampleDocs))
      return mockUnsubscribe
    })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getByText('Paracetamol 500mg')).toBeInTheDocument()
    expect(screen.getByText('Pain reliever and fever reducer')).toBeInTheDocument()
    expect(screen.getByText('8901234567890')).toBeInTheDocument()
    expect(screen.getByText('Ibuprofen 400mg')).toBeInTheDocument()
  })

  test('sets up onSnapshot with correct collection, ordering, and error callback', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(collection).toHaveBeenCalledWith({}, 'medicine')
    expect(orderBy).toHaveBeenCalledWith('createdAt', 'desc')
    expect(query).toHaveBeenCalledWith('col', 'orderByClause', 'limitClause')
    expect(onSnapshot).toHaveBeenCalledWith('q', expect.any(Function), expect.any(Function))
  })

  test('calls unsubscribe on unmount', () => {
    onSnapshot.mockImplementation(() => mockUnsubscribe)
    const { unmount } = renderWithProviders(<MedicineList />, { preloadedState: baseState })

    unmount()

    expect(mockUnsubscribe).toHaveBeenCalledTimes(1)
  })

  test('renders an "Add Medicine" link', () => {
    onSnapshot.mockImplementation((q, cb) => { cb({ docs: [] }); return mockUnsubscribe })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getAllByRole('link', { name: /add medicine/i }).length).toBeGreaterThanOrEqual(1)
  })

  test('shows — for missing description and barcode', () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb(makeDocs([sampleDocs[1]]))
      return mockUnsubscribe
    })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getAllByText('—')).toHaveLength(2)
  })

  test('shows error message and calls toast.error when Firestore fails', () => {
    const { toast } = require('sonner')
    onSnapshot.mockImplementation((q, _onNext, onError) => {
      onError(new Error('Permission denied'))
      return mockUnsubscribe
    })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getByText(/failed to load medicines/i)).toBeInTheDocument()
    expect(toast.error).toHaveBeenCalledWith('Permission denied')
  })

  test('shows truncation notice when exactly 50 medicines are returned', () => {
    const fiftyDocs = Array.from({ length: 50 }, (_, i) => ({
      id: `med-${i}`,
      name: `Med ${i}`,
      description: 'desc',
      barcode: `${i}`,
      createdAt: { toDate: () => ({ toLocaleDateString: () => '1/1/2024' }) },
    }))
    onSnapshot.mockImplementation((q, cb) => {
      cb(makeDocs(fiftyDocs))
      return mockUnsubscribe
    })
    renderWithProviders(<MedicineList />, { preloadedState: baseState })

    expect(screen.getByText(/showing the 50 most recent/i)).toBeInTheDocument()
  })
})
