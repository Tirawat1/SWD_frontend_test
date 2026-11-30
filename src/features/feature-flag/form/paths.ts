// TanStack's DeepKeys cannot express recursive paths, so runtime paths are cast
// to a representative static path whose value type is identical.
export type GroupPath = `rules[${number}].condition`
export type ConditionPath = `rules[${number}].condition.children[${number}]`
export type ServePath = `rules[${number}].serve`

export const asPath = <TPath extends string>(path: string) => path as TPath
