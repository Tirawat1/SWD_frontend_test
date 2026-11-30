import { describe, expect, it } from 'vitest'

import type {
  Combinator,
  Condition,
  ConditionGroup,
  ConditionNode,
  Operator,
} from '../model/types'
import { serializeGroup } from './serialize-query'

const cond = (
  attribute: string,
  operator: Operator,
  value = '',
): Condition => ({
  id: attribute,
  kind: 'condition',
  attribute,
  operator,
  value,
})

const group = (
  combinator: Combinator,
  ...children: ConditionNode[]
): ConditionGroup => ({ id: 'g', kind: 'group', combinator, children })

describe('serializeGroup', () => {
  it('serializes a single condition', () => {
    expect(serializeGroup(group('and', cond('role', 'eq', 'admin')))).toBe(
      'role eq "admin"',
    )
  })

  it('leaves numbers and booleans unquoted', () => {
    expect(serializeGroup(group('and', cond('age', 'ge', '18')))).toBe(
      'age ge 18',
    )
    expect(serializeGroup(group('and', cond('beta', 'eq', 'true')))).toBe(
      'beta eq true',
    )
  })

  it('serializes in-lists, trimming and dropping empty items', () => {
    expect(serializeGroup(group('and', cond('country', 'in', 'TH, SG,')))).toBe(
      'country in ["TH","SG"]',
    )
  })

  it('serializes pr without a value', () => {
    expect(serializeGroup(group('and', cond('email', 'pr')))).toBe('email pr')
  })

  it('joins siblings with the combinator', () => {
    expect(
      serializeGroup(
        group('and', cond('role', 'eq', 'admin'), cond('plan', 'eq', 'pro')),
      ),
    ).toBe('role eq "admin" and plan eq "pro"')
  })

  it('wraps nested groups in parentheses', () => {
    expect(
      serializeGroup(
        group(
          'and',
          cond('role', 'eq', 'admin'),
          group('or', cond('country', 'eq', 'TH'), cond('country', 'eq', 'SG')),
        ),
      ),
    ).toBe('role eq "admin" and (country eq "TH" or country eq "SG")')
  })

  it('does not wrap a nested group with a single child', () => {
    expect(
      serializeGroup(
        group(
          'and',
          cond('role', 'eq', 'admin'),
          group('or', cond('a', 'eq', 'x')),
        ),
      ),
    ).toBe('role eq "admin" and a eq "x"')
  })

  it('escapes quotes and backslashes', () => {
    expect(serializeGroup(group('and', cond('name', 'eq', 'a"b\\c')))).toBe(
      'name eq "a\\"b\\\\c"',
    )
  })

  it('skips empty nested groups and returns "" for an empty root', () => {
    expect(
      serializeGroup(group('and', cond('role', 'eq', 'admin'), group('or'))),
    ).toBe('role eq "admin"')
    expect(serializeGroup(group('and'))).toBe('')
  })

  it('skips conditions with no attribute', () => {
    expect(
      serializeGroup(
        group('and', cond('', 'eq', 'x'), cond('role', 'eq', 'a')),
      ),
    ).toBe('role eq "a"')
  })
})
