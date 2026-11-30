import type { Condition, ConditionGroup, ConditionNode } from '../model/types'

const BARE_LITERAL = /^(-?\d+(\.\d+)?|true|false)$/

function formatLiteral(raw: string): string {
  const value = raw.trim()
  if (BARE_LITERAL.test(value)) return value
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

function serializeCondition(condition: Condition): string {
  const attribute = condition.attribute.trim()
  if (!attribute) return ''

  switch (condition.operator) {
    case 'pr':
      return `${attribute} pr`
    case 'in': {
      const items = condition.value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .map(formatLiteral)
      return `${attribute} in [${items.join(',')}]`
    }
    default:
      return `${attribute} ${condition.operator} ${formatLiteral(condition.value)}`
  }
}

function serializeNode(node: ConditionNode): string {
  if (node.kind === 'condition') return serializeCondition(node)
  const parts = node.children.map(serializeNode).filter(Boolean)
  if (parts.length > 1) return `(${parts.join(` ${node.combinator} `)})`
  return parts[0] ?? ''
}

export function serializeGroup(group: ConditionGroup): string {
  return group.children
    .map(serializeNode)
    .filter(Boolean)
    .join(` ${group.combinator} `)
}
