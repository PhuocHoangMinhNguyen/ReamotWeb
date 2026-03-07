# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (localhost:3000)
pnpm start

# Run tests (interactive watch mode)
pnpm test

# Run a single test file
pnpm test -- --testPathPattern=<filename>

# Production build
pnpm build
```

> Note: The project has both `pnpm-lock.yaml` and `yarn.lock`. Prefer `pnpm`.

## Architecture

**Reamot** is a React web app for prescription and medicine management, targeting two user roles: **Doctor** and **Pharmacist**.

### Tech Stack
- React 16 (class components) + React Router v5
- Redux + redux-thunk for state management
- Firebase v7 (Firestore + Auth) via `react-redux-firebase` and `redux-firestore`
- Materialize CSS (via class names in JSX)

### Data Flow
Redux thunk actions receive `{ getFirebase, getFirestore }` as extra arguments (injected in `src/index.js`). All async operations go through these to interact with Firebase — never import Firebase directly in components.

### Redux Store Shape
```
state.auth          — local auth state (from authReducer)
state.firebase.auth — Firebase auth object (uid, email, etc.)
state.firestore     — Firestore data (from redux-firestore)
state.medicine      — medicine reducer state
state.prescription  — prescription reducer state
```

### Routes
| Path | Component |
|------|-----------|
| `/` | `CreatePrescription` (default, auth-guarded) |
| `/medicine` | `CreateMedicine` (auth-guarded) |
| `/signin` | `SignIn` |
| `/signup/doctor` | `DoctorSignUp` |
| `/signup/pharmacist` | `PharmacistSignUp` |

Auth guard pattern: components check `auth.uid` from `state.firebase.auth` and redirect to `/signin` if missing.

### Firestore Collections
- `prescription` — prescription records
- `medicine` — medicine catalog
- `doctor` — doctor profiles (keyed by Firebase Auth UID)
- `pharmacist` — pharmacist profiles (keyed by Firebase Auth UID)

### Key Files
- `src/config/fbConfig.js` — Firebase initialization (config hardcoded)
- `src/index.js` — Redux store setup with Firebase middleware; app renders only after `store.firebaseAuthIsReady` resolves
- `src/store/reducers/rootReducer.js` — combines all reducers
- `src/store/actions/` — thunk action creators for auth, medicine, prescription
