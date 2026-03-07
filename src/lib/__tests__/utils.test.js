import { cn } from '../utils'

describe('cn', () => {
  test('returns a single class unchanged', () => {
    expect(cn('foo')).toBe('foo')
  })

  test('merges multiple classes', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  test('resolves Tailwind conflicts — last class wins', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })

  test('resolves conflicting text colors', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })

  test('filters out falsy values', () => {
    expect(cn('foo', false, null, undefined, 'bar')).toBe('foo bar')
  })

  test('handles conditional object syntax', () => {
    expect(cn({ 'text-red-500': true, 'text-blue-500': false })).toBe('text-red-500')
  })

  test('returns empty string with no args', () => {
    expect(cn()).toBe('')
  })

  test('combines classes with conditional objects', () => {
    expect(cn('base', { active: true, disabled: false })).toBe('base active')
  })
})
