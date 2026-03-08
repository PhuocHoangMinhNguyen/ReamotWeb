# Reamot QA Roadmap

Generated from QA audit — 2026-03-08.

## Critical Bugs

| ID | File | Issue | Status |
|----|------|-------|--------|
| C-1 | `src/components/add/CreatePrescription.js:46`<br>`src/components/add/CreateMedicine.js:36` | Role guard bypass — `if (auth.role && auth.role !== 'doctor')` evaluates to `false` when `auth.role` is `undefined` (role lookup in flight). Any authenticated user can access and submit during this window. | 🔴 Open |
| C-2 | `src/index.js:11–22` | Unhandled promise rejection on startup — if `getDoc` throws (offline, security rule denial), `initialized` stays `false` forever; app shows spinner indefinitely with no recovery. | 🔴 Open |
| C-3 | `src/store/slices/authSlice.js:26–51` | Orphaned auth accounts — if `setDoc` fails after `createUserWithEmailAndPassword` succeeds, the user gets a Firebase Auth account but no Firestore profile, and is silently assigned `role: 'pharmacist'` on next sign-in. | 🔴 Open |
| C-4 | Test suite | Role guard bypass (`C-1`) is untested — tests only cover `auth.role` explicitly set to wrong role; the `undefined` case (most dangerous) has zero test coverage. | 🔴 Open |

## Security Issues

| ID | File | Issue | Status |
|----|------|-------|--------|
| H-1 | `src/index.js:14` | Role inferred by absence — `doctorDoc.exists() ? 'doctor' : 'pharmacist'` means any Firebase console-created user or orphaned account gets `pharmacist` role. | 🔴 Open |
| H-2 | `src/store/slices/prescriptionSlice.js`<br>`src/store/slices/medicineSlice.js` | No `uid` stored in Firestore documents — prescriptions and medicines have no author identity, breaking audit trails and scoped security rules. | 🔴 Open |

## High Priority Bugs

| ID | File | Issue | Status |
|----|------|-------|--------|
| H-3 | `src/App.js` | No React Error Boundary — any render-time null-dereference crashes the entire app to a blank white screen in production. | 🔴 Open |
| H-4 | `src/components/auth/` | Zero test coverage on auth components — `SignIn`, `DoctorSignUp`, `PharmacistSignUp` have no `__tests__` directory at all. | 🔴 Open |
