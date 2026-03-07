import { configureStore } from '@reduxjs/toolkit'
import prescriptionReducer, {
  createPrescription,
  setPrescriptions,
} from '../prescriptionSlice'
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
    reducer: { prescription: prescriptionReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }),
  })
}

const init = { prescriptions: [], loading: false, error: null }

// ─── Reducer state transitions ────────────────────────────────────────────────

describe('prescriptionReducer — state transitions', () => {
  test('returns correct initial state', () => {
    expect(prescriptionReducer(undefined, { type: '@@INIT' })).toEqual(init)
  })

  test('setPrescriptions replaces the list', () => {
    const items = [{ id: '1', name: 'Amoxicillin' }]
    const state = prescriptionReducer(init, setPrescriptions(items))
    expect(state.prescriptions).toEqual(items)
  })

  test('createPrescription.pending → loading=true, clears error', () => {
    expect(
      prescriptionReducer({ ...init, error: 'old' }, { type: createPrescription.pending.type })
    ).toEqual({ prescriptions: [], loading: true, error: null })
  })

  test('createPrescription.fulfilled → loading=false', () => {
    expect(
      prescriptionReducer({ ...init, loading: true }, { type: createPrescription.fulfilled.type })
    ).toEqual(init)
  })

  test('createPrescription.rejected → sets error from payload', () => {
    expect(
      prescriptionReducer(
        { ...init, loading: true },
        { type: createPrescription.rejected.type, payload: 'Permission denied' }
      )
    ).toEqual({ prescriptions: [], loading: false, error: 'Permission denied' })
  })
})

// ─── Async thunk behaviour ────────────────────────────────────────────────────

describe('createPrescription thunk', () => {
  const prescriptionData = {
    patientEmail: 'patient@test.com',
    name: 'Amoxicillin',
    number: '1',
    times: '3',
    type: 'Tablet',
    note: 'Take with food',
  }

  beforeEach(() => {
    jest.clearAllMocks()
    serverTimestamp.mockReturnValue('SERVER_TIMESTAMP')
  })

  test('calls addDoc with prescription data and server timestamp', async () => {
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockResolvedValueOnce({ id: 'new-id' })
    const store = makeStore()

    await store.dispatch(createPrescription(prescriptionData))

    expect(collection).toHaveBeenCalledWith({}, 'prescription')
    expect(addDoc).toHaveBeenCalledWith('prescriptionCol', {
      ...prescriptionData,
      createdAt: 'SERVER_TIMESTAMP',
    })
    expect(store.getState().prescription.loading).toBe(false)
    expect(store.getState().prescription.error).toBeNull()
  })

  test('sets error on Firestore failure', async () => {
    collection.mockReturnValueOnce('prescriptionCol')
    addDoc.mockRejectedValueOnce(new Error('Firestore unavailable'))
    const store = makeStore()

    await store.dispatch(createPrescription(prescriptionData))

    expect(store.getState().prescription.error).toBe('Firestore unavailable')
    expect(store.getState().prescription.loading).toBe(false)
  })
})
