import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { Provider } from 'react-redux'
import store from './store/index'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './config/fbConfig'

onAuthStateChanged(auth, (user) => {
  store.dispatch({
    type: 'AUTH_STATE_CHANGED',
    auth: user ? { uid: user.uid, email: user.email } : {},
  })
})

const root = createRoot(document.getElementById('root'))

root.render(
  <Provider store={store}>
    <App />
  </Provider>
)
