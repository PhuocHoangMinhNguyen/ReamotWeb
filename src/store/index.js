import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import prescriptionReducer from './slices/prescriptionSlice'
import medicineReducer from './slices/medicineSlice'
import firebaseReducer from './reducers/firebaseReducer'

const store = configureStore({
  reducer: {
    auth: authReducer,
    prescription: prescriptionReducer,
    medicine: medicineReducer,
    firebase: firebaseReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
})

export default store
