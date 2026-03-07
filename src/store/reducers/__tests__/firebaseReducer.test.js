import firebaseReducer from '../firebaseReducer'

describe('firebaseReducer', () => {
  test('returns correct initial state', () => {
    expect(firebaseReducer(undefined, { type: '@@INIT' })).toEqual({
      auth: {},
      initialized: false,
    })
  })

  test('AUTH_STATE_CHANGED sets auth and marks initialized', () => {
    const auth = { uid: 'user-123', email: 'test@example.com' }
    expect(firebaseReducer(undefined, { type: 'AUTH_STATE_CHANGED', auth })).toEqual({
      auth,
      initialized: true,
    })
  })

  test('AUTH_STATE_CHANGED with empty auth represents signed-out state', () => {
    const prev = { auth: { uid: 'user-123' }, initialized: true }
    expect(firebaseReducer(prev, { type: 'AUTH_STATE_CHANGED', auth: {} })).toEqual({
      auth: {},
      initialized: true,
    })
  })

  test('unrelated action returns state unchanged', () => {
    const prev = { auth: { uid: 'abc' }, initialized: true }
    expect(firebaseReducer(prev, { type: 'SOME_OTHER_ACTION' })).toBe(prev)
  })
})
