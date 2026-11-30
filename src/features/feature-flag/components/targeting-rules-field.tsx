import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from 'lucide-react'
import { memo, useState } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

import { serializeGroup } from '../lib/serialize-query'
import type { ConditionGroup } from '../model/types'
import type { FlagForm } from '../form/use-flag-form'
import { newRule } from '../model/defaults'
import { ConditionGroupField } from './condition-group-field'
import { FieldError, invalidProps, Section } from './primitives'
import { ServeRuleField } from './serve-rule-field'

type DragHandlers = {
  onDragStart: (index: number) => void
  onDropAt: (index: number) => void
}

const RuleCard = memo(function RuleCard({
  form,
  index,
  total,
  isDragOver,
  drag,
}: {
  form: FlagForm
  index: number
  total: number
  isDragOver: boolean
  drag: DragHandlers
}) {
  const n = index + 1
  const path = `rules[${index}]` as const

  return (
    <article
      className={cn(
        'grid gap-3 rounded-xl border border-border bg-card p-4 transition-shadow',
        isDragOver && 'ring-2 ring-primary/50',
      )}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        drag.onDropAt(index)
      }}
    >
      <header className="flex items-start gap-2">
        <button
          type="button"
          draggable
          aria-label={`Drag rule ${n}`}
          className="mt-1.5 cursor-grab text-muted-foreground active:cursor-grabbing"
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = 'move'
            const card = e.currentTarget.closest('article')
            if (card) e.dataTransfer.setDragImage(card, 16, 16)
            drag.onDragStart(index)
          }}
        >
          <GripVertical className="size-4" />
        </button>
        <form.Field name={`${path}.name`}>
          {(field) => (
            <div className="grid flex-1 gap-1">
              <Input
                aria-label={`Rule name ${n}`}
                className="font-medium"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="rule name"
                {...invalidProps(field)}
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>
        <div className="flex">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Move rule ${n} up`}
            disabled={index === 0}
            onClick={() => form.moveFieldValues('rules', index, index - 1)}
          >
            <ArrowUp />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Move rule ${n} down`}
            disabled={index === total - 1}
            onClick={() => form.moveFieldValues('rules', index, index + 1)}
          >
            <ArrowDown />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove rule ${n}`}
            onClick={() => form.removeFieldValue('rules', index)}
          >
            <Trash2 />
          </Button>
        </div>
      </header>

      <ConditionGroupField form={form} path={`${path}.condition`} depth={0} />

      <form.Subscribe
        selector={(s) => {
          const condition = s.values.rules[index]?.condition
          return condition ? serializeGroup(condition as ConditionGroup) : ''
        }}
      >
        {(query) => (
          <p className="truncate rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
            <span className="mr-1 select-none">query:</span>
            <span data-testid="query-preview">{query}</span>
          </p>
        )}
      </form.Subscribe>

      <ServeRuleField form={form} path={`${path}.serve`} label={`Rule ${n}`} />
    </article>
  )
})

export function TargetingRulesField({ form }: { form: FlagForm }) {
  const [dragFrom, setDragFrom] = useState<number | null>(null)

  const drag: DragHandlers = {
    onDragStart: setDragFrom,
    onDropAt: (to) => {
      if (dragFrom !== null && dragFrom !== to)
        form.moveFieldValues('rules', dragFrom, to)
      setDragFrom(null)
    },
  }

  return (
    <form.Field name="rules" mode="array">
      {(field) => (
        <Section
          title="Targeting rules"
          description="Evaluated top to bottom — the first match wins. Drag to reorder."
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const firstVariation =
                  form.getFieldValue('variations')[0]?.name ?? ''
                field.pushValue(
                  newRule(firstVariation, field.state.value.length),
                )
              }}
            >
              <Plus /> Add rule
            </Button>
          }
        >
          {field.state.value.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No rules yet — everyone gets the default rule.
            </p>
          )}
          {field.state.value.map((rule, i) => (
            <RuleCard
              key={rule.id}
              form={form}
              index={i}
              total={field.state.value.length}
              isDragOver={dragFrom !== null && dragFrom !== i}
              drag={drag}
            />
          ))}
        </Section>
      )}
    </form.Field>
  )
}
