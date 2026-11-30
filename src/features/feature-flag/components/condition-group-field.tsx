import { FolderPlus, Plus, Trash2 } from 'lucide-react'
import { memo } from 'react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

import { asPath } from '../form/paths'
import type { GroupPath } from '../form/paths'
import type { FlagForm } from '../form/use-flag-form'
import { MAX_GROUP_DEPTH, newCondition, newGroup } from '../model/defaults'
import type { Combinator } from '../model/types'
import { ConditionRow } from './condition-row'
import { FieldError, NativeSelect } from './primitives'

type Props = {
  form: FlagForm
  path: string
  depth: number
  parentPath?: string
  index?: number
}

export const ConditionGroupField = memo(function ConditionGroupField({
  form,
  path,
  depth,
  parentPath,
  index,
}: Props) {
  const p = <TSuffix extends string>(suffix: TSuffix) =>
    asPath<`${GroupPath}${TSuffix}`>(`${path}${suffix}`)
  const isRoot = parentPath === undefined || index === undefined

  return (
    <form.Field name={p('.children')} mode="array">
      {(childrenField) => (
        <div
          className={cn(
            'grid gap-2 rounded-lg border p-3',
            isRoot
              ? 'border-border bg-muted/30'
              : 'border-l-4 border-l-primary/40 bg-background',
          )}
        >
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Match</span>
            <form.Field name={p('.combinator')}>
              {(field) => (
                <NativeSelect
                  aria-label="Combinator"
                  className="w-auto"
                  value={field.state.value}
                  onChange={(e) =>
                    field.handleChange(e.target.value as Combinator)
                  }
                >
                  <option value="and">ALL (and)</option>
                  <option value="or">ANY (or)</option>
                </NativeSelect>
              )}
            </form.Field>
            <span className="text-muted-foreground">of the following</span>
            <div className="ml-auto flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => childrenField.pushValue(newCondition())}
              >
                <Plus /> Add condition
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={depth + 1 >= MAX_GROUP_DEPTH}
                title={
                  depth + 1 >= MAX_GROUP_DEPTH
                    ? `Max nesting is ${MAX_GROUP_DEPTH}`
                    : undefined
                }
                onClick={() => childrenField.pushValue(newGroup())}
              >
                <FolderPlus /> Add group
              </Button>
              {!isRoot && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Remove group"
                  onClick={() =>
                    form.removeFieldValue(
                      asPath<`${GroupPath}.children`>(`${parentPath}.children`),
                      index,
                    )
                  }
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          </div>

          {childrenField.state.value.map((child, i) => {
            const childPath = `${path}.children[${i}]`
            return child.kind === 'group' ? (
              <ConditionGroupField
                key={child.id}
                form={form}
                path={childPath}
                depth={depth + 1}
                parentPath={path}
                index={i}
              />
            ) : (
              <ConditionRow
                key={child.id}
                form={form}
                path={childPath}
                parentPath={path}
                index={i}
              />
            )
          })}
          <FieldError field={childrenField} />
        </div>
      )}
    </form.Field>
  )
})
