# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (localhost:3000)
pnpm start

# Run tests (interactive watch mode)
pnpm test

# Run tests (CI / single pass)
CI=true pnpm test

# Run a single test file
pnpm test -- --testPathPattern=<filename>

# Production build
pnpm build
```

> Note: The project has both `pnpm-lock.yaml` and `yarn.lock`. Always use `pnpm`.

## Architecture

**Reamot** is a React web app for prescription and medicine management, targeting two user roles: **Doctor** and **Pharmacist**.

**Live app**: https://reamot-rn.web.app (Firebase Hosting)

### Tech Stack
- React 19 (functional components, hooks) + React Router v7
- Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`)
- Firebase v12 (Auth + Firestore) — imported from `src/config/fbConfig.js`
- Tailwind CSS v3 (PostCSS) + shadcn/ui-style components in `src/components/ui/`
- react-hook-form + Zod for form validation
- sonner for toast notifications
- lucide-react for icons

### Data Flow
Firebase is imported directly from `src/config/fbConfig.js` (exports `auth` and `db`). Redux thunks call Firebase SDK functions directly — do not import Firebase in components.

### Redux Store Shape
```
state.auth          — { authError, loading }  (authSlice)
state.firebase      — { auth: { uid, email }, initialized }  (firebaseReducer)
state.prescription  — { prescriptions[], loading, error }
state.medicine      — { medicines[], loading, error }
```

### Auth Initialization
`onAuthStateChanged` in `src/index.js` fires on every auth state change, performs a `getDoc` to resolve the user's role (`doctor` or `pharmacist`), then dispatches `AUTH_STATE_CHANGED`. The `initialized` flag prevents the app from rendering before this completes.

`ProtectedLayout` in `App.js` handles the auth guard and wraps routes in `AppLayout` via React Router `<Outlet />`.

### Routes
| Path | Component |
|------|-----------|
| `/` | → redirect to `/prescriptions` |
| `/prescriptions` | `PrescriptionList` |
| `/prescriptions/new` | `CreatePrescription` (doctor only) |
| `/medicines` | `MedicineList` |
| `/medicines/new` | `CreateMedicine` (pharmacist only) |
| `/signin` | `SignIn` |
| `/signup/doctor` | `DoctorSignUp` |
| `/signup/pharmacist` | `PharmacistSignUp` |

### Firestore Collections
- `prescription` — prescription records
- `medicine` — medicine catalog
- `doctor` — doctor profiles (keyed by Firebase Auth UID)
- `pharmacist` — pharmacist profiles (keyed by Firebase Auth UID)

### Key Files
- `src/config/fbConfig.js` — Firebase initialization (reads from `process.env.REACT_APP_FIREBASE_*`)
- `src/index.js` — Redux store setup + `onAuthStateChanged` listener
- `src/App.js` — Router, `ProtectedLayout`, route definitions
- `src/store/index.js` — RTK `configureStore`
- `src/store/slices/` — `authSlice`, `prescriptionSlice`, `medicineSlice`
- `src/store/reducers/firebaseReducer.js` — handles `AUTH_STATE_CHANGED`
- `src/components/layout/AppLayout.js` — sidebar layout
- `src/components/ui/` — shared UI primitives (button, input, card, badge, etc.)

## Testing

### Run tests
```bash
CI=true pnpm test
```

### Infrastructure
- `src/test-utils/renderWithProviders.js` — wraps render with Redux store + MemoryRouter
- `src/config/__mocks__/fbConfig.js` — manual mock (`auth: {}, db: {}`) used by all tests
- `src/setupTests.js` — polyfills `TextEncoder`/`TextDecoder` (required by React Router v7 in jsdom)

### Known quirks
- `.npmrc` sets `shamefully-hoist=true` — required so jest-resolve@27 can find packages
- `package.json` `"jest".moduleNameMapper` maps react-router-dom/react-router to their CJS dist files (jest-resolve@27 doesn't support `exports` field)
- `resetMocks: true` is set by CRA — always set `serverTimestamp.mockReturnValue(...)` in `beforeEach` when testing thunks or components that call `addDoc`

### Mock patterns
- Firebase modules mocked inline per test file via `jest.mock('firebase/auth', ...)` etc.
- `sonner` mock must include `Toaster: () => null` for App-level tests
- `onSnapshot` mock: call callback synchronously for loaded state, skip for skeleton state
- Unsubscribe: `mockImplementation(() => mockUnsubscribe)` then assert `mockUnsubscribe` called on unmount
