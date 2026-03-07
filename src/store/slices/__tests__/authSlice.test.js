import { configureStore } from '@reduxjs/toolkit'
import authReducer, {
  signIn,
  signOut,
  doctorSignUp,
  pharmacistSignUp,
} from '../authSlice'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'

jest.mock('../../../config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
jest.mock('firebase/firestore', () => ({
  doc: jest.fn(),
  setDoc: jest.fn(),
  collection: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}))

function makeStore() {
  return configureStore({
    reducer: { auth: authReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }),
  })
}

// ─── Reducer state transitions ───────────────────────────────────────────────

describe('authReducer — state transitions', () => {
  const init = { authError: null, loading: false }

  test('returns correct initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(init)
  })

  test('signIn.pending → loading=true, clears authError', () => {
    expect(
      authReducer({ authError: 'old error', loading: false }, { type: signIn.pending.type })
    ).toEqual({ authError: null, loading: true })
  })

  test('signIn.fulfilled → loading=false, no error', () => {
    expect(
      authReducer({ authError: null, loading: true }, { type: signIn.fulfilled.type })
    ).toEqual({ authError: null, loading: false })
  })

  test('signIn.rejected → sets authError from payload', () => {
    expect(
      authReducer(
        { authError: null, loading: true },
        { type: signIn.rejected.type, payload: 'Login failed. Check your email and password.' }
      )
    ).toEqual({ authError: 'Login failed. Check your email and password.', loading: false })
  })

  test('doctorSignUp.pending → loading=true, clears authError', () => {
    expect(
      authReducer({ authError: 'old', loading: false }, { type: doctorSignUp.pending.type })
    ).toEqual({ authError: null, loading: true })
  })

  test('doctorSignUp.fulfilled → loading=false', () => {
    expect(
      authReducer({ authError: null, loading: true }, { type: doctorSignUp.fulfilled.type })
    ).toEqual({ authError: null, loading: false })
  })

  test('doctorSignUp.rejected → sets authError', () => {
    expect(
      authReducer(
        { authError: null, loading: true },
        { type: doctorSignUp.rejected.type, payload: 'Email already in use' }
      )
    ).toEqual({ authError: 'Email already in use', loading: false })
  })

  test('pharmacistSignUp.pending → loading=true', () => {
    expect(
      authReducer({ authError: null, loading: false }, { type: pharmacistSignUp.pending.type })
    ).toMatchObject({ loading: true, authError: null })
  })

  test('pharmacistSignUp.rejected → sets authError', () => {
    expect(
      authReducer(
        { authError: null, loading: true },
        { type: pharmacistSignUp.rejected.type, payload: 'Network error' }
      )
    ).toEqual({ authError: 'Network error', loading: false })
  })

  test('signOut.fulfilled → clears loading and error', () => {
    expect(
      authReducer({ authError: 'err', loading: true }, { type: signOut.fulfilled.type })
    ).toEqual({ authError: null, loading: false })
  })
})

// ─── Async thunk behaviour ────────────────────────────────────────────────────

describe('authSlice async thunks', () => {
  beforeEach(() => jest.clearAllMocks())

  test('signIn: calls Firebase and resolves on success', async () => {
    signInWithEmailAndPassword.mockResolvedValueOnce({})
    const store = makeStore()

    await store.dispatch(signIn({ email: 'a@b.com', password: 'secret123' }))

    expect(signInWithEmailAndPassword).toHaveBeenCalledWith({}, 'a@b.com', 'secret123')
    expect(store.getState().auth.loading).toBe(false)
    expect(store.getState().auth.authError).toBeNull()
  })

  test('signIn: sets fixed authError message on any Firebase failure', async () => {
    signInWithEmailAndPassword.mockRejectedValueOnce(new Error('auth/wrong-password'))
    const store = makeStore()

    await store.dispatch(signIn({ email: 'a@b.com', password: 'wrong' }))

    expect(store.getState().auth.authError).toBe(
      'Login failed. Check your email and password.'
    )
    expect(store.getState().auth.loading).toBe(false)
  })

  test('doctorSignUp: creates Auth user and writes doctor profile to Firestore', async () => {
    const uid = 'doctor-uid-123'
    createUserWithEmailAndPassword.mockResolvedValueOnce({ user: { uid } })
    doc.mockReturnValueOnce('docRef')
    setDoc.mockResolvedValueOnce(undefined)
    const store = makeStore()

    await store.dispatch(
      doctorSignUp({ name: 'Dr. Smith', email: 'dr@hospital.com', password: 'pass123' })
    )

    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith({}, 'dr@hospital.com', 'pass123')
    expect(setDoc).toHaveBeenCalledWith('docRef', {
      name: 'Dr. Smith',
      doctorEmail: 'dr@hospital.com',
      patientList: null,
    })
    expect(store.getState().auth.loading).toBe(false)
    expect(store.getState().auth.authError).toBeNull()
  })

  test('doctorSignUp: sets authError with Firebase error message on failure', async () => {
    createUserWithEmailAndPassword.mockRejectedValueOnce(
      new Error('Firebase: Error (auth/email-already-in-use).')
    )
    const store = makeStore()

    await store.dispatch(
      doctorSignUp({ name: 'X', email: 'taken@x.com', password: 'pass123' })
    )

    expect(store.getState().auth.authError).toBe('Firebase: Error (auth/email-already-in-use).')
  })

  test('pharmacistSignUp: creates Auth user and writes pharmacist profile', async () => {
    const uid = 'pharm-uid-456'
    createUserWithEmailAndPassword.mockResolvedValueOnce({ user: { uid } })
    doc.mockReturnValueOnce('pharmRef')
    setDoc.mockResolvedValueOnce(undefined)
    const store = makeStore()

    await store.dispatch(
      pharmacistSignUp({ name: 'Jane Doe', email: 'jane@pharmacy.com', password: 'pass123' })
    )

    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
      {},
      'jane@pharmacy.com',
      'pass123'
    )
    expect(setDoc).toHaveBeenCalledWith('pharmRef', {
      name: 'Jane Doe',
      pharmacistEmail: 'jane@pharmacy.com',
      patientList: null,
    })
    expect(store.getState().auth.loading).toBe(false)
  })

  test('signOut: calls Firebase signOut and clears loading', async () => {
    firebaseSignOut.mockResolvedValueOnce(undefined)
    const store = makeStore()

    await store.dispatch(signOut())

    expect(firebaseSignOut).toHaveBeenCalledWith({})
    expect(store.getState().auth.loading).toBe(false)
  })
})
