import { useStore } from '@tanstack/react-form'
import { Plus, Trash2 } from 'lucide-react'
import { memo } from 'react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

import type { FlagForm } from '../form/use-flag-form'
import { defaultValueFor, newVariation } from '../model/defaults'
import { FieldError, invalidProps, NativeSelect, Section } from './primitives'

const VariationRow = memo(function VariationRow({
  form,
  index,
}: {
  form: FlagForm
  index: number
}) {
  const variationType = useStore(form.store, (s) => s.values.variationType)
  const n = index + 1

  return (
    <div className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
      <form.Field name={`variations[${index}].name`}>
        {(field) => (
          <div className="grid gap-1">
            <Input
              aria-label={`Variation name ${n}`}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="name"
              {...invalidProps(field)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
      <form.Field name={`variations[${index}].value`}>
        {(field) => (
          <div className="grid gap-1">
            {variationType === 'boolean' ? (
              <NativeSelect
                aria-label={`Variation value ${n}`}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                {...invalidProps(field)}
              >
                <option value="true">true</option>
                <option value="false">false</option>
              </NativeSelect>
            ) : (
              <Input
                aria-label={`Variation value ${n}`}
                className="font-mono"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder={
                  variationType === 'json' ? '{"key": "value"}' : 'value'
                }
                {...invalidProps(field)}
              />
            )}
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove variation ${n}`}
        onClick={() => form.removeFieldValue('variations', index)}
      >
        <Trash2 />
      </Button>
    </div>
  )
})

export function VariationsField({ form }: { form: FlagForm }) {
  return (
    <form.Field name="variations" mode="array">
      {(field) => (
        <Section
          title="Variations"
          description="The values this flag can return"
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const index = field.state.value.length
                const type = form.getFieldValue('variationType')
                field.pushValue(
                  newVariation(
                    `variation-${index + 1}`,
                    defaultValueFor(type, index),
                  ),
                )
              }}
            >
              <Plus /> Add variation
            </Button>
          }
        >
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2 text-xs font-medium text-muted-foreground">
            <span>Name</span>
            <span>Value</span>
            <span className="w-8" />
          </div>
          {field.state.value.map((variation, i) => (
            <VariationRow key={variation.id} form={form} index={i} />
          ))}
          <FieldError field={field} />
        </Section>
      )}
    </form.Field>
  )
}
