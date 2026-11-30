import { isValidVariationValue } from '../model/schema'
import type {
  FlagFormValues,
  ServeRule,
  Variation,
  VariationType,
} from '../model/types'
import { serializeGroup } from './serialize-query'

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

export type GoServe =
  | { variation: string }
  | { percentage: Record<string, number> }

export type GoTargetingRule = { name: string; query: string } & GoServe

export type GoFeatureFlagConfig = {
  variations: Record<string, JsonValue>
  targeting?: GoTargetingRule[]
  defaultRule: GoServe
  disable: boolean
  trackEvents: boolean
  version: string
  metadata?: Record<string, string>
}

export type GoFeatureFlagDocument = {
  flags: Record<string, GoFeatureFlagConfig>
}

// Invalid input falls back to the raw string so the preview never throws mid-edit.
function parseValue(type: VariationType, raw: string): JsonValue {
  if (!isValidVariationValue(type, raw)) return raw
  switch (type) {
    case 'boolean':
      return raw === 'true'
    case 'number':
      return Number(raw)
    case 'json':
      return JSON.parse(raw) as JsonValue
    case 'string':
      return raw
  }
}

function toVariations(type: VariationType, variations: Variation[]) {
  return Object.fromEntries(
    variations.map((v) => [v.name.trim(), parseValue(type, v.value)]),
  )
}

function toServe(serve: ServeRule): GoServe {
  if (serve.mode === 'variation') return { variation: serve.variation }
  return {
    percentage: Object.fromEntries(
      serve.percentages.map((s) => [s.variation, s.weight]),
    ),
  }
}

function toMetadata(values: FlagFormValues) {
  const entries = values.metadata
    .filter((m) => m.key.trim())
    .map((m) => [m.key.trim(), m.value] as const)
  const description = values.description.trim()
  const all = description
    ? [['description', description] as const, ...entries]
    : entries
  return all.length > 0 ? Object.fromEntries(all) : undefined
}

export function toGoFeatureFlag(values: FlagFormValues): GoFeatureFlagDocument {
  const config: GoFeatureFlagConfig = {
    variations: toVariations(values.variationType, values.variations),
    defaultRule: toServe(values.defaultRule),
    disable: values.disable,
    trackEvents: values.trackEvents,
    version: values.version,
  }

  if (values.rules.length > 0) {
    config.targeting = values.rules.map((rule) => ({
      name: rule.name,
      query: serializeGroup(rule.condition),
      ...toServe(rule.serve),
    }))
  }

  const metadata = toMetadata(values)
  if (metadata) config.metadata = metadata

  return { flags: { [values.key.trim()]: config } }
}
