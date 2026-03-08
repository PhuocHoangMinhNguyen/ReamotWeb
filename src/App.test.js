import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import App from './App'
import { buildStore } from './test-utils/renderWithProviders'
import { onSnapshot, collection, orderBy, query, limit } from 'firebase/firestore'

// App uses BrowserRouter internally, so we wrap with Provider only.
// jsdom's initial URL is http://localhost/ which hits the / → /prescriptions redirect.

jest.mock('./config/fbConfig')
jest.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}))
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
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
  Toaster: () => null,
}))

function renderApp(preloadedState) {
  const store = buildStore(preloadedState)
  return render(<Provider store={store}><App /></Provider>)
}

const base = {
  auth: { authError: null, loading: false },
  prescription: { prescriptions: [], loading: false, error: null },
  medicine: { medicines: [], loading: false, error: null },
}

describe('App / ProtectedLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    collection.mockReturnValue('col')
    orderBy.mockReturnValue('ob')
    limit.mockReturnValue('limitClause')
    query.mockReturnValue('q')
  })

  test('shows a spinner when Firebase auth is not yet initialized', () => {
    renderApp({ ...base, firebase: { auth: {}, initialized: false } })
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  test('redirects unauthenticated users to the SignIn page', async () => {
    renderApp({ ...base, firebase: { auth: {}, initialized: true } })
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
    })
  })

  test('renders the prescriptions page for authenticated users', async () => {
    onSnapshot.mockImplementation((q, cb) => {
      cb({ docs: [] })
      return jest.fn()
    })
    renderApp({ ...base, firebase: { auth: { uid: 'user-123', email: 'dr@hospital.com' }, initialized: true } })
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /prescriptions/i })).toBeInTheDocument()
    })
  })
})
