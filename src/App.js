import React, { lazy, Suspense } from 'react'
import { Route, Routes, BrowserRouter, Navigate, Outlet, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Toaster } from 'sonner'
import PageSpinner from './components/ui/PageSpinner'
import AppLayout from './components/layout/AppLayout'
const SignIn = lazy(() => import('./components/auth/SignIn'))
const DoctorSignUp = lazy(() => import('./components/auth/DoctorSignUp'))
const PharmacistSignUp = lazy(() => import('./components/auth/PharmacistSignUp'))
const CreatePrescription = lazy(() => import('./components/add/CreatePrescription'))
const CreateMedicine = lazy(() => import('./components/add/CreateMedicine'))
const PrescriptionList = lazy(() => import('./components/prescription/PrescriptionList'))
const MedicineList = lazy(() => import('./components/medicine/MedicineList'))

const ProtectedLayout = () => {
  const { auth, initialized } = useSelector((state) => state.firebase)

  if (!initialized) return <PageSpinner />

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
      <Suspense fallback={<PageSpinner />}>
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
              <Link to="/prescriptions" className="text-blue-600 hover:underline text-sm font-medium">
                Go back home
              </Link>
            </div>
          }
        />
      </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
