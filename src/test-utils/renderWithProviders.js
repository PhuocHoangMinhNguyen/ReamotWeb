import React from 'react'
import { render } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import authReducer from '../store/slices/authSlice'
import prescriptionReducer from '../store/slices/prescriptionSlice'
import medicineReducer from '../store/slices/medicineSlice'
import firebaseReducer from '../store/reducers/firebaseReducer'

export function buildStore(preloadedState = {}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      prescription: prescriptionReducer,
      medicine: medicineReducer,
      firebase: firebaseReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }),
  })
}

export function renderWithProviders(
  ui,
  {
    preloadedState = {},
    store = buildStore(preloadedState),
    initialEntries = ['/'],
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          {children}
        </MemoryRouter>
      </Provider>
    )
  }
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) }
}
