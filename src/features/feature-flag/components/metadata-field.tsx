import { Plus, Trash2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

import type { FlagForm } from '../form/use-flag-form'
import { FieldError, invalidProps, Section } from './primitives'

export function MetadataField({ form }: { form: FlagForm }) {
  return (
    <form.Field name="metadata" mode="array">
      {(field) => (
        <Section
          title="Metadata"
          description="Optional key/value pairs (e.g. owner, jira ticket)"
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => field.pushValue({ key: '', value: '' })}
            >
              <Plus /> Add metadata
            </Button>
          }
        >
          {field.state.value.length === 0 && (
            <p className="text-sm text-muted-foreground">No metadata.</p>
          )}
          {field.state.value.map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[1fr_1fr_auto] items-start gap-2"
            >
              <form.Field name={`metadata[${i}].key`}>
                {(sub) => (
                  <div className="grid gap-1">
                    <Input
                      aria-label={`Metadata key ${i + 1}`}
                      value={sub.state.value}
                      onChange={(e) => sub.handleChange(e.target.value)}
                      onBlur={sub.handleBlur}
                      placeholder="key"
                      {...invalidProps(sub)}
                    />
                    <FieldError field={sub} />
                  </div>
                )}
              </form.Field>
              <form.Field name={`metadata[${i}].value`}>
                {(sub) => (
                  <Input
                    aria-label={`Metadata value ${i + 1}`}
                    value={sub.state.value}
                    onChange={(e) => sub.handleChange(e.target.value)}
                    onBlur={sub.handleBlur}
                    placeholder="value"
                  />
                )}
              </form.Field>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove metadata ${i + 1}`}
                onClick={() => field.removeValue(i)}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
        </Section>
      )}
    </form.Field>
  )
}
