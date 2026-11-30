import { describe, expect, it } from 'vitest'

import {
  defaultFlagForm,
  newCondition,
  newGroup,
  newRule,
  newVariation,
} from './defaults'
import { flagFormSchema } from './schema'
import type { FlagFormValues } from './types'

function issuesFor(values: FlagFormValues) {
  const result = flagFormSchema.safeParse(values)
  return result.success ? [] : result.error.issues
}

function issueAt(values: FlagFormValues, path: (string | number)[]) {
  return issuesFor(values).find(
    (issue) => JSON.stringify(issue.path) === JSON.stringify(path),
  )
}

function formWithRule(): FlagFormValues {
  const form = defaultFlagForm()
  const rule = newRule('enabled')
  rule.condition.children = [
    { ...newCondition(), attribute: 'role', value: 'admin' },
  ]
  form.rules = [rule]
  return form
}

describe('flagFormSchema', () => {
  it('accepts defaultFlagForm()', () => {
    expect(flagFormSchema.safeParse(defaultFlagForm()).success).toBe(true)
  })

  it('rejects an empty key', () => {
    const form = { ...defaultFlagForm(), key: '' }
    expect(issueAt(form, ['key'])?.message).toBe('Flag name is required')
  })

  it('rejects invalid key', () => {
    const form = { ...defaultFlagForm(), key: 'my flag' }
    expect(issueAt(form, ['key'])?.message).toContain('letters, numbers, - _ .')
  })

  it('requires at least 2 variations', () => {
    const form = defaultFlagForm()
    form.variations = [form.variations[0]]
    expect(issueAt(form, ['variations'])?.message).toContain('at least 2')
  })

  it('rejects duplicate variation names', () => {
    const form = defaultFlagForm()
    form.variations = [newVariation('on', 'true'), newVariation('on', 'false')]
    form.defaultRule.variation = 'on'
    expect(issueAt(form, ['variations', 1, 'name'])?.message).toBe(
      'Variation names must be unique',
    )
  })

  it.each([
    ['boolean', 'yes'],
    ['number', 'abc'],
    ['json', '{bad'],
  ] as const)('rejects %s variation value %s', (type, value) => {
    const form = defaultFlagForm()
    form.variationType = type
    form.variations = [newVariation('a', value), newVariation('b', value)]
    form.defaultRule.variation = 'a'
    expect(issueAt(form, ['variations', 0, 'value'])).toBeDefined()
  })

  it('rejects rule pointing to unknown variation', () => {
    const form = formWithRule()
    form.rules[0].serve.variation = 'ghost'
    expect(issueAt(form, ['rules', 0, 'serve', 'variation'])?.message).toContain(
      'ghost',
    )
  })

  it('rejects default rule pointing to unknown variation', () => {
    const form = defaultFlagForm()
    form.defaultRule.variation = 'ghost'
    expect(issueAt(form, ['defaultRule', 'variation'])).toBeDefined()
  })

  it('rejects percentages not summing to 100', () => {
    const form = formWithRule()
    form.rules[0].serve = {
      mode: 'percentage',
      variation: '',
      percentages: [
        { variation: 'enabled', weight: 50 },
        { variation: 'disabled', weight: 40 },
      ],
    }
    expect(
      issueAt(form, ['rules', 0, 'serve', 'percentages'])?.message,
    ).toContain('90')
  })

  it('accepts 33.3/33.3/33.4', () => {
    const form = formWithRule()
    form.variations.push(newVariation('maybe', 'true'))
    form.rules[0].serve = {
      mode: 'percentage',
      variation: '',
      percentages: [
        { variation: 'enabled', weight: 33.3 },
        { variation: 'disabled', weight: 33.3 },
        { variation: 'maybe', weight: 33.4 },
      ],
    }
    expect(issuesFor(form)).toEqual([])
  })

  it('rejects empty nested group', () => {
    const form = formWithRule()
    form.rules[0].condition.children = [{ ...newGroup(), children: [] }]
    expect(
      issueAt(form, ['rules', 0, 'condition', 'children', 0, 'children'])
        ?.message,
    ).toBe('Group needs at least one condition')
  })

  it('rejects empty attribute', () => {
    const form = formWithRule()
    form.rules[0].condition.children = [newCondition()]
    expect(
      issueAt(form, ['rules', 0, 'condition', 'children', 0, 'attribute']),
    ).toBeDefined()
  })

  it('rejects empty value unless operator is pr', () => {
    const form = formWithRule()
    const condition = { ...newCondition(), attribute: 'email' }
    form.rules[0].condition.children = [condition]
    expect(
      issueAt(form, ['rules', 0, 'condition', 'children', 0, 'value']),
    ).toBeDefined()

    condition.operator = 'pr'
    expect(issuesFor(form)).toEqual([])
  })

  it('rejects duplicate rule names', () => {
    const form = formWithRule()
    form.rules.push({ ...formWithRule().rules[0] })
    expect(issueAt(form, ['rules', 1, 'name'])).toBeDefined()
  })
})

describe('flagFormSchema reporting', () => {
  it('reports cross-field issues even when a basic field is invalid', () => {
    const form = { ...defaultFlagForm(), key: '' }
    form.defaultRule = { ...form.defaultRule, variation: 'ghost' }
    expect(issueAt(form, ['key'])).toBeDefined()
    expect(issueAt(form, ['defaultRule', 'variation'])).toBeDefined()
  })
})
