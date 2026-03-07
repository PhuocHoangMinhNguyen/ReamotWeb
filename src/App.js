import React from 'react'
import { Route, Routes, BrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Toaster } from 'sonner'
import { Loader2 } from 'lucide-react'
import AppLayout from './components/layout/AppLayout'
import SignIn from './components/auth/SignIn'
import DoctorSignUp from './components/auth/DoctorSignUp'
import PharmacistSignUp from './components/auth/PharmacistSignUp'
import CreatePrescription from './components/add/CreatePrescription'
import CreateMedicine from './components/add/CreateMedicine'
import PrescriptionList from './components/prescription/PrescriptionList'
import MedicineList from './components/medicine/MedicineList'

const ProtectedLayout = () => {
  const { auth, initialized } = useSelector((state) => state.firebase)

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!auth.uid) return <Navigate to="/signin" replace />

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/" element={<Navigate to="/prescriptions" replace />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup/doctor" element={<DoctorSignUp />} />
        <Route path="/signup/pharmacist" element={<PharmacistSignUp />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/prescriptions" element={<PrescriptionList />} />
          <Route path="/prescriptions/new" element={<CreatePrescription />} />
          <Route path="/medicines" element={<MedicineList />} />
          <Route path="/medicines/new" element={<CreateMedicine />} />
        </Route>
        <Route
          path="*"
          element={
            <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-center">
              <h1 className="text-5xl font-bold text-slate-900">404</h1>
              <p className="text-slate-500 mt-3 mb-6">Page not found</p>
              <a href="/prescriptions" className="text-blue-600 hover:underline text-sm font-medium">
                Go back home
              </a>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
