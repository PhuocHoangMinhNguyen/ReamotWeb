import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { Provider } from 'react-redux'
import store from './store/index'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from './config/fbConfig'

onAuthStateChanged(auth, async (user) => {
  if (user) {
    const doctorDoc = await getDoc(doc(db, 'doctor', user.uid))
    const role = doctorDoc.exists() ? 'doctor' : 'pharmacist'
    store.dispatch({
      type: 'AUTH_STATE_CHANGED',
      auth: { uid: user.uid, email: user.email, role },
    })
  } else {
    store.dispatch({ type: 'AUTH_STATE_CHANGED', auth: {} })
  }
})

const root = createRoot(document.getElementById('root'))

root.render(
  <Provider store={store}>
    <App />
  </Provider>
)
