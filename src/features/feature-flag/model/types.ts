export const VARIATION_TYPES = ['boolean', 'string', 'number', 'json'] as const
export type VariationType = (typeof VARIATION_TYPES)[number]

export const OPERATORS = [
  'eq',
  'ne',
  'lt',
  'gt',
  'le',
  'ge',
  'co',
  'sw',
  'ew',
  'in',
  'pr',
] as const
export type Operator = (typeof OPERATORS)[number]

export const COMBINATORS = ['and', 'or'] as const
export type Combinator = (typeof COMBINATORS)[number]

export type Variation = { id: string; name: string; value: string }

export type Condition = {
  id: string
  kind: 'condition'
  attribute: string
  operator: Operator
  value: string
}

export type ConditionGroup = {
  id: string
  kind: 'group'
  combinator: Combinator
  children: ConditionNode[]
}

export type ConditionNode = Condition | ConditionGroup

export type PercentageSplit = { variation: string; weight: number }

export type ServeRule = {
  mode: 'variation' | 'percentage'
  variation: string
  percentages: PercentageSplit[]
}

export type TargetingRule = {
  id: string
  name: string
  condition: ConditionGroup
  serve: ServeRule
}

export type MetadataEntry = { key: string; value: string }

export type FlagFormValues = {
  key: string
  description: string
  variationType: VariationType
  variations: Variation[]
  rules: TargetingRule[]
  defaultRule: ServeRule
  disable: boolean
  trackEvents: boolean
  version: string
  metadata: MetadataEntry[]
}
