import { configureStore } from '@reduxjs/toolkit'
import medicineReducer, {
  createMedicine,
  setMedicines,
} from '../medicineSlice'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'

jest.mock('../../../config/fbConfig')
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

function makeStore() {
  return configureStore({
    reducer: { medicine: medicineReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }),
  })
}

const init = { medicines: [], loading: false, error: null }

// ─── Reducer state transitions ────────────────────────────────────────────────

describe('medicineReducer — state transitions', () => {
  test('returns correct initial state', () => {
    expect(medicineReducer(undefined, { type: '@@INIT' })).toEqual(init)
  })

  test('setMedicines replaces the list', () => {
    const items = [{ id: '1', name: 'Paracetamol' }]
    const state = medicineReducer(init, setMedicines(items))
    expect(state.medicines).toEqual(items)
  })

  test('createMedicine.pending → loading=true, clears error', () => {
    expect(
      medicineReducer({ ...init, error: 'old' }, { type: createMedicine.pending.type })
    ).toEqual({ medicines: [], loading: true, error: null })
  })

  test('createMedicine.fulfilled → loading=false', () => {
    expect(
      medicineReducer({ ...init, loading: true }, { type: createMedicine.fulfilled.type })
    ).toEqual(init)
  })

  test('createMedicine.rejected → sets error from payload', () => {
    expect(
      medicineReducer(
        { ...init, loading: true },
        { type: createMedicine.rejected.type, payload: 'Network error' }
      )
    ).toEqual({ medicines: [], loading: false, error: 'Network error' })
  })
})

// ─── Async thunk behaviour ────────────────────────────────────────────────────

describe('createMedicine thunk', () => {
  const medicineData = {
    name: 'Paracetamol 500mg',
    description: 'Pain reliever and fever reducer',
    barcode: '8901234567890',
  }

  beforeEach(() => {
    jest.clearAllMocks()
    serverTimestamp.mockReturnValue('SERVER_TIMESTAMP')
  })

  test('calls addDoc with medicine data and server timestamp', async () => {
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockResolvedValueOnce({ id: 'new-med-id' })
    const store = makeStore()

    await store.dispatch(createMedicine(medicineData))

    expect(collection).toHaveBeenCalledWith({}, 'medicine')
    expect(addDoc).toHaveBeenCalledWith('medicineCol', {
      ...medicineData,
      createdAt: 'SERVER_TIMESTAMP',
    })
    expect(store.getState().medicine.loading).toBe(false)
    expect(store.getState().medicine.error).toBeNull()
  })

  test('sets error on Firestore failure', async () => {
    collection.mockReturnValueOnce('medicineCol')
    addDoc.mockRejectedValueOnce(new Error('Write failed'))
    const store = makeStore()

    await store.dispatch(createMedicine(medicineData))

    expect(store.getState().medicine.error).toBe('Write failed')
    expect(store.getState().medicine.loading).toBe(false)
  })
})
