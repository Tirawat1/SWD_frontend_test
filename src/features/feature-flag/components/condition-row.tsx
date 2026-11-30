import { useStore } from '@tanstack/react-form'
import { X } from 'lucide-react'
import { memo } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

import { asPath } from '../form/paths'
import type { ConditionPath, GroupPath } from '../form/paths'
import type { FlagForm } from '../form/use-flag-form'
import { ATTRIBUTE_PRESETS } from '../model/defaults'
import { OPERATORS } from '../model/types'
import type { Operator } from '../model/types'
import { FieldError, invalidProps, NativeSelect } from './primitives'

export const ATTRIBUTE_LIST_ID = 'flag-attribute-presets'

const OPERATOR_LABELS: Record<Operator, string> = {
  eq: 'equals',
  ne: 'not equals',
  lt: 'less than',
  gt: 'greater than',
  le: 'less or equal',
  ge: 'greater or equal',
  co: 'contains',
  sw: 'starts with',
  ew: 'ends with',
  in: 'is one of',
  pr: 'is present',
}

export function AttributePresets() {
  return (
    <datalist id={ATTRIBUTE_LIST_ID}>
      {ATTRIBUTE_PRESETS.map((attr) => (
        <option key={attr} value={attr} />
      ))}
    </datalist>
  )
}

export const ConditionRow = memo(function ConditionRow({
  form,
  path,
  parentPath,
  index,
}: {
  form: FlagForm
  path: string
  parentPath: string
  index: number
}) {
  const p = <TSuffix extends string>(suffix: TSuffix) =>
    asPath<`${ConditionPath}${TSuffix}`>(`${path}${suffix}`)
  const operator = useStore(form.store, () =>
    form.getFieldValue(p('.operator')),
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_9rem_minmax(0,1fr)_auto] items-start gap-2">
      <form.Field name={p('.attribute')}>
        {(field) => (
          <div className="grid gap-1">
            <Input
              aria-label="Attribute"
              list={ATTRIBUTE_LIST_ID}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="attribute (e.g. role)"
              {...invalidProps(field)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
      <form.Field name={p('.operator')}>
        {(field) => (
          <NativeSelect
            aria-label="Operator"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value as Operator)}
          >
            {OPERATORS.map((op) => (
              <option key={op} value={op}>
                {OPERATOR_LABELS[op]}
              </option>
            ))}
          </NativeSelect>
        )}
      </form.Field>
      <form.Field name={p('.value')}>
        {(field) => (
          <div className="grid gap-1">
            <Input
              aria-label="Value"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              disabled={operator === 'pr'}
              placeholder={operator === 'in' ? 'TH, SG, VN' : 'value'}
              {...invalidProps(field)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove condition"
        onClick={() =>
          form.removeFieldValue(
            asPath<`${GroupPath}.children`>(`${parentPath}.children`),
            index,
          )
        }
      >
        <X />
      </Button>
    </div>
  )
})
