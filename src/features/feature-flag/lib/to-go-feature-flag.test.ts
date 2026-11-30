import { describe, expect, it } from 'vitest'

import {
  defaultFlagForm,
  newCondition,
  newRule,
  newVariation,
} from '../model/defaults'
import type { FlagFormValues } from '../model/types'
import { toGoFeatureFlag } from './to-go-feature-flag'

function formWithAdminRule(): FlagFormValues {
  const form = defaultFlagForm()
  const rule = newRule('enabled')
  rule.name = 'admins'
  rule.condition.children = [
    { ...newCondition(), attribute: 'role', value: 'admin' },
  ]
  form.rules = [rule]
  return form
}

describe('toGoFeatureFlag', () => {
  it('maps the default form', () => {
    expect(toGoFeatureFlag(defaultFlagForm())).toEqual({
      flags: {
        'my-new-feature': {
          variations: { enabled: true, disabled: false },
          defaultRule: { variation: 'disabled' },
          disable: false,
          trackEvents: true,
          version: '1',
        },
      },
    })
  })

  it('maps a rule serving a single variation', () => {
    const flag = toGoFeatureFlag(formWithAdminRule()).flags['my-new-feature']
    expect(flag.targeting).toEqual([
      { name: 'admins', query: 'role eq "admin"', variation: 'enabled' },
    ])
  })

  it('maps a percentage split without a variation key', () => {
    const form = formWithAdminRule()
    form.rules[0].serve = {
      mode: 'percentage',
      variation: 'enabled',
      percentages: [
        { variation: 'enabled', weight: 20 },
        { variation: 'disabled', weight: 80 },
      ],
    }
    const [rule] = toGoFeatureFlag(form).flags['my-new-feature'].targeting!
    expect(rule).toEqual({
      name: 'admins',
      query: 'role eq "admin"',
      percentage: { enabled: 20, disabled: 80 },
    })
  })

  it('parses typed variation values', () => {
    const form = defaultFlagForm()
    form.variationType = 'json'
    form.variations = [
      newVariation('obj', '{"a":1}'),
      newVariation('broken', '{bad'),
    ]
    expect(toGoFeatureFlag(form).flags['my-new-feature'].variations).toEqual({
      obj: { a: 1 },
      broken: '{bad',
    })

    form.variationType = 'number'
    form.variations = [newVariation('one', '1.5'), newVariation('nan', 'x')]
    expect(toGoFeatureFlag(form).flags['my-new-feature'].variations).toEqual({
      one: 1.5,
      nan: 'x',
    })
  })

  it('includes description and metadata only when present', () => {
    const form = defaultFlagForm()
    form.description = 'New checkout'
    form.metadata = [
      { key: 'owner', value: 'payments' },
      { key: '', value: 'ignored' },
    ]
    expect(toGoFeatureFlag(form).flags['my-new-feature'].metadata).toEqual({
      description: 'New checkout',
      owner: 'payments',
    })
    expect(
      toGoFeatureFlag(defaultFlagForm()).flags['my-new-feature'],
    ).not.toHaveProperty('metadata')
  })

  it('omits targeting when there are no rules', () => {
    expect(
      toGoFeatureFlag(defaultFlagForm()).flags['my-new-feature'],
    ).not.toHaveProperty('targeting')
  })

  it('trims the flag key', () => {
    const form = { ...defaultFlagForm(), key: '  checkout-v2 ' }
    expect(Object.keys(toGoFeatureFlag(form).flags)).toEqual(['checkout-v2'])
  })
})
