import { z } from 'zod'

import { COMBINATORS, OPERATORS, VARIATION_TYPES } from './types'
import type {
  ConditionGroup,
  ConditionNode,
  FlagFormValues,
  ServeRule,
  VariationType,
} from './types'

const PERCENT_TOLERANCE = 0.001
const KEY_PATTERN = /^[A-Za-z0-9._-]+$/
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/

type Path = (string | number)[]

const conditionSchema = z.object({
  id: z.string(),
  kind: z.literal('condition'),
  attribute: z.string(),
  operator: z.enum(OPERATORS),
  value: z.string(),
})

// Content rules are checked by walkGroup so nested issue paths stay exact.
const groupSchema: z.ZodType<ConditionGroup, ConditionGroup> = z.lazy(() =>
  z.object({
    id: z.string(),
    kind: z.literal('group'),
    combinator: z.enum(COMBINATORS),
    children: z.array(nodeSchema),
  }),
)

const nodeSchema: z.ZodType<ConditionNode, ConditionNode> = z.lazy(() =>
  z.union([conditionSchema, groupSchema]),
)

const serveRuleSchema = z.object({
  mode: z.enum(['variation', 'percentage']),
  variation: z.string(),
  percentages: z.array(
    z.object({
      variation: z.string(),
      weight: z
        .number({ error: 'Weight must be a number' })
        .min(0, 'Weight cannot be negative')
        .max(100, 'Weight cannot exceed 100'),
    }),
  ),
})

const baseSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, 'Flag name is required')
    .regex(KEY_PATTERN, 'Use only letters, numbers, - _ . (no spaces)'),
  description: z.string(),
  variationType: z.enum(VARIATION_TYPES),
  variations: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().trim().min(1, 'Variation name is required'),
        value: z.string(),
      }),
    )
    .min(2, 'Add at least 2 variations'),
  rules: z.array(
    z.object({
      id: z.string(),
      name: z.string().trim().min(1, 'Rule name is required'),
      condition: groupSchema,
      serve: serveRuleSchema,
    }),
  ),
  defaultRule: serveRuleSchema,
  disable: z.boolean(),
  trackEvents: z.boolean(),
  version: z.string(),
  metadata: z.array(
    z.object({
      key: z.string().trim().min(1, 'Metadata key is required'),
      value: z.string(),
    }),
  ),
})

export function isValidVariationValue(
  type: VariationType,
  raw: string,
): boolean {
  switch (type) {
    case 'boolean':
      return raw === 'true' || raw === 'false'
    case 'number':
      return NUMBER_PATTERN.test(raw.trim())
    case 'string':
      return true
    case 'json':
      try {
        JSON.parse(raw)
        return true
      } catch {
        return false
      }
  }
}

const VALUE_HINT: Record<VariationType, string> = {
  boolean: 'Value must be true or false',
  number: 'Value must be a number',
  string: '',
  json: 'Value must be valid JSON',
}

export const flagFormSchema = baseSchema.superRefine((values, ctx) => {
  const report = (path: Path, message: string) =>
    ctx.addIssue({ code: 'custom', path, message })

  checkVariations(values, report)

  const names = new Set(values.variations.map((v) => v.name.trim()))
  const seenRuleNames = new Set<string>()
  values.rules.forEach((rule, i) => {
    const name = rule.name.trim()
    if (name && seenRuleNames.has(name)) {
      report(['rules', i, 'name'], 'Rule names must be unique')
    }
    seenRuleNames.add(name)
    walkGroup(rule.condition, ['rules', i, 'condition'], report)
    checkServeRule(rule.serve, ['rules', i, 'serve'], names, report)
  })

  checkServeRule(values.defaultRule, ['defaultRule'], names, report)
})

type Report = (path: Path, message: string) => void

function checkVariations(values: FlagFormValues, report: Report) {
  const seen = new Set<string>()
  values.variations.forEach((variation, i) => {
    const name = variation.name.trim()
    if (name && seen.has(name)) {
      report(['variations', i, 'name'], 'Variation names must be unique')
    }
    seen.add(name)
    if (!isValidVariationValue(values.variationType, variation.value)) {
      report(['variations', i, 'value'], VALUE_HINT[values.variationType])
    }
  })
}

function walkGroup(group: ConditionGroup, path: Path, report: Report) {
  if (group.children.length === 0) {
    report([...path, 'children'], 'Group needs at least one condition')
  }
  group.children.forEach((child, i) => {
    const childPath = [...path, 'children', i]
    if (child.kind === 'group') {
      walkGroup(child, childPath, report)
      return
    }
    if (!child.attribute.trim()) {
      report([...childPath, 'attribute'], 'Attribute is required')
    }
    if (child.operator !== 'pr' && !child.value.trim()) {
      report([...childPath, 'value'], 'Value is required')
    }
  })
}

function checkServeRule(
  serve: ServeRule,
  path: Path,
  variationNames: Set<string>,
  report: Report,
) {
  const unknown = (name: string) =>
    `Variation "${name}" does not exist — pick another one`

  if (serve.mode === 'variation') {
    if (!serve.variation) {
      report([...path, 'variation'], 'Select a variation')
    } else if (!variationNames.has(serve.variation)) {
      report([...path, 'variation'], unknown(serve.variation))
    }
    return
  }

  if (serve.percentages.length === 0) {
    report([...path, 'percentages'], 'Add at least one percentage split')
    return
  }
  const seen = new Set<string>()
  serve.percentages.forEach((split, i) => {
    if (!variationNames.has(split.variation)) {
      report([...path, 'percentages', i, 'variation'], unknown(split.variation))
    } else if (seen.has(split.variation)) {
      report(
        [...path, 'percentages', i, 'variation'],
        'Each variation can appear only once',
      )
    }
    seen.add(split.variation)
  })
  const total = serve.percentages.reduce((sum, s) => sum + s.weight, 0)
  if (Math.abs(total - 100) > PERCENT_TOLERANCE) {
    report(
      [...path, 'percentages'],
      `Percentages must add up to 100 (currently ${Number(total.toFixed(3))})`,
    )
  }
}
