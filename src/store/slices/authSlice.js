import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../../config/fbConfig'

export const signIn = createAsyncThunk('auth/signIn', async (credentials, { rejectWithValue }) => {
  try {
    await signInWithEmailAndPassword(auth, credentials.email, credentials.password)
  } catch (err) {
    return rejectWithValue('Login failed. Check your email and password.')
  }
})

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await firebaseSignOut(auth)
})

export const doctorSignUp = createAsyncThunk(
  'auth/doctorSignUp',
  async (newUser, { rejectWithValue }) => {
    try {
      const resp = await createUserWithEmailAndPassword(auth, newUser.email, newUser.password)
      await setDoc(doc(db, 'doctor', resp.user.uid), {
        name: newUser.name,
        doctorEmail: newUser.email,
        patientList: null,
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

export const pharmacistSignUp = createAsyncThunk(
  'auth/pharmacistSignUp',
  async (newUser, { rejectWithValue }) => {
    try {
      const resp = await createUserWithEmailAndPassword(auth, newUser.email, newUser.password)
      await setDoc(doc(db, 'pharmacist', resp.user.uid), {
        name: newUser.name,
        pharmacistEmail: newUser.email,
        patientList: null,
      })
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    authError: null,
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signIn.pending, (state) => { state.loading = true; state.authError = null })
      .addCase(signIn.fulfilled, (state) => { state.loading = false; state.authError = null })
      .addCase(signIn.rejected, (state, action) => { state.loading = false; state.authError = action.payload })
      .addCase(doctorSignUp.pending, (state) => { state.loading = true; state.authError = null })
      .addCase(doctorSignUp.fulfilled, (state) => { state.loading = false; state.authError = null })
      .addCase(doctorSignUp.rejected, (state, action) => { state.loading = false; state.authError = action.payload })
      .addCase(pharmacistSignUp.pending, (state) => { state.loading = true; state.authError = null })
      .addCase(pharmacistSignUp.fulfilled, (state) => { state.loading = false; state.authError = null })
      .addCase(pharmacistSignUp.rejected, (state, action) => { state.loading = false; state.authError = action.payload })
      .addCase(signOut.fulfilled, (state) => { state.loading = false; state.authError = null })
  },
})

export default authSlice.reducer
