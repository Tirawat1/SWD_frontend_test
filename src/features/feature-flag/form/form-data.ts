import type {
  Condition,
  ConditionGroup,
  FlagFormValues,
  TargetingRule,
} from '../model/types'

// TanStack's DeepKeys recurses forever on the recursive ConditionNode type,
// so form state is typed one level deep; runtime data is the same shape.
type OpaqueGroup = Omit<ConditionGroup, 'children'> & { children: unknown[] }

export type FormConditionGroup = Omit<ConditionGroup, 'children'> & {
  children: (Condition | OpaqueGroup)[]
}

export type FormRule = Omit<TargetingRule, 'condition'> & {
  condition: FormConditionGroup
}

export type FlagFormData = Omit<FlagFormValues, 'rules'> & { rules: FormRule[] }

export const toFlagFormValues = (data: FlagFormData) =>
  data as unknown as FlagFormValues
