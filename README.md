# Reamot

A React web app for prescription and medicine management, targeting two user roles: **Doctor** and **Pharmacist**.

**Live app**: https://reamot-rn.web.app

## Tech Stack

- React 19 + React Router v7 (functional components, hooks)
- Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`)
- Firebase v12 (Auth + Firestore)
- Tailwind CSS v3 + shadcn/ui-style components
- react-hook-form + Zod for form validation
- sonner for toast notifications
- lucide-react for icons

## Prerequisites

Create a `.env` file in the project root with your Firebase config:

```
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=...
REACT_APP_FIREBASE_PROJECT_ID=...
REACT_APP_FIREBASE_STORAGE_BUCKET=...
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=...
REACT_APP_FIREBASE_APP_ID=...
```

## Available Scripts

```bash
# Install dependencies
pnpm install

# Start dev server (localhost:3000)
pnpm start

# Run tests (watch mode)
pnpm test

# Run tests (CI / single pass)
CI=true pnpm test

# Production build
pnpm build
```

## User Roles

| Role | Can Do |
|------|--------|
| Doctor | Create and view prescriptions |
| Pharmacist | Add and view medicines |

## Routes

| Path | Component | Access |
|------|-----------|--------|
| `/` | → redirect to `/prescriptions` | — |
| `/prescriptions` | `PrescriptionList` | Authenticated |
| `/prescriptions/new` | `CreatePrescription` | Doctor only |
| `/medicines` | `MedicineList` | Authenticated |
| `/medicines/new` | `CreateMedicine` | Pharmacist only |
| `/signin` | `SignIn` | Public |
| `/signup/doctor` | `DoctorSignUp` | Public |
| `/signup/pharmacist` | `PharmacistSignUp` | Public |
