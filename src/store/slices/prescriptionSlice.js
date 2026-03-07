import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../config/fbConfig'

export const createPrescription = createAsyncThunk(
  'prescription/create',
  async (prescription, { rejectWithValue }) => {
    try {
      await addDoc(collection(db, 'prescription'), {
        ...prescription,
        createdAt: serverTimestamp(),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

const prescriptionSlice = createSlice({
  name: 'prescription',
  initialState: {
    prescriptions: [],
    loading: false,
    error: null,
  },
  reducers: {
    setPrescriptions: (state, action) => {
      state.prescriptions = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPrescription.pending, (state) => { state.loading = true; state.error = null })
      .addCase(createPrescription.fulfilled, (state) => { state.loading = false })
      .addCase(createPrescription.rejected, (state, action) => { state.loading = false; state.error = action.payload })
  },
})

export const { setPrescriptions } = prescriptionSlice.actions
export default prescriptionSlice.reducer
