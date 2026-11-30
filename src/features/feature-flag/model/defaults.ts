import type {
  Condition,
  ConditionGroup,
  FlagFormValues,
  PercentageSplit,
  ServeRule,
  TargetingRule,
  Variation,
  VariationType,
} from './types'

export const MAX_GROUP_DEPTH = 5

export const ATTRIBUTE_PRESETS = [
  'key',
  'role',
  'groups',
  'email',
  'country',
  'plan',
] as const

const newId = () => crypto.randomUUID()

export function defaultValueFor(type: VariationType, index: number): string {
  switch (type) {
    case 'boolean':
      return index === 0 ? 'true' : 'false'
    case 'number':
      return String(index)
    case 'json':
      return '{}'
    case 'string':
      return `value-${index + 1}`
  }
}

export function newVariation(name = '', value = ''): Variation {
  return { id: newId(), name, value }
}

export function newCondition(): Condition {
  return {
    id: newId(),
    kind: 'condition',
    attribute: '',
    operator: 'eq',
    value: '',
  }
}

export function newGroup(): ConditionGroup {
  return {
    id: newId(),
    kind: 'group',
    combinator: 'and',
    children: [newCondition()],
  }
}

export function newServeRule(variation: string): ServeRule {
  return { mode: 'variation', variation, percentages: [] }
}

export function evenSplit(variationNames: string[]): PercentageSplit[] {
  if (variationNames.length === 0) return []
  const base = Math.floor(100 / variationNames.length)
  const remainder = 100 - base * variationNames.length
  return variationNames.map((variation, i) => ({
    variation,
    weight: i === 0 ? base + remainder : base,
  }))
}

export function newRule(firstVariation: string, index = 0): TargetingRule {
  return {
    id: newId(),
    name: `rule-${index + 1}`,
    condition: newGroup(),
    serve: newServeRule(firstVariation),
  }
}

export function defaultFlagForm(): FlagFormValues {
  return {
    key: 'my-new-feature',
    description: '',
    variationType: 'boolean',
    variations: [
      newVariation('enabled', 'true'),
      newVariation('disabled', 'false'),
    ],
    rules: [],
    defaultRule: newServeRule('disabled'),
    disable: false,
    trackEvents: true,
    version: '1',
    metadata: [],
  }
}
