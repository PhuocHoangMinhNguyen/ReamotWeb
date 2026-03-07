const initState = {
  auth: {},
  initialized: false,
}

const firebaseReducer = (state = initState, action) => {
  switch (action.type) {
    case 'AUTH_STATE_CHANGED':
      return { ...state, auth: action.auth, initialized: true }
    default:
      return state
  }
}

export default firebaseReducer
