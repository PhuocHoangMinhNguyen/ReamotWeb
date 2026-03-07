import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../config/fbConfig'

export const createMedicine = createAsyncThunk(
  'medicine/create',
  async (medicine, { rejectWithValue }) => {
    try {
      await addDoc(collection(db, 'medicine'), {
        ...medicine,
        createdAt: serverTimestamp(),
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

const medicineSlice = createSlice({
  name: 'medicine',
  initialState: {
    medicines: [],
    loading: false,
    error: null,
  },
  reducers: {
    setMedicines: (state, action) => {
      state.medicines = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createMedicine.pending, (state) => { state.loading = true; state.error = null })
      .addCase(createMedicine.fulfilled, (state) => { state.loading = false })
      .addCase(createMedicine.rejected, (state, action) => { state.loading = false; state.error = action.payload })
  },
})

export const { setMedicines } = medicineSlice.actions
export default medicineSlice.reducer
