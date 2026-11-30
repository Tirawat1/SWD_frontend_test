import { Input } from '#/components/ui/input'

import type { FlagForm } from '../form/use-flag-form'
import { defaultValueFor } from '../model/defaults'
import { VARIATION_TYPES } from '../model/types'
import type { VariationType } from '../model/types'
import {
  FieldError,
  invalidProps,
  LabeledField,
  NativeSelect,
  Section,
  Textarea,
} from './primitives'

export function GeneralSection({ form }: { form: FlagForm }) {
  return (
    <Section title="Flag" description="Name, description and status">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
        <form.Field name="key">
          {(field) => (
            <LabeledField label="Flag name">
              <Input
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="my-new-feature"
                {...invalidProps(field)}
              />
              <FieldError field={field} />
            </LabeledField>
          )}
        </form.Field>
        <form.Field name="version">
          {(field) => (
            <LabeledField label="Version">
              <Input
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="1"
              />
            </LabeledField>
          )}
        </form.Field>
      </div>

      <form.Field name="description">
        {(field) => (
          <LabeledField label="Description">
            <Textarea
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="What does this flag control?"
            />
          </LabeledField>
        )}
      </form.Field>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <form.Field name="disable">
          {(field) => (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={!field.state.value}
                onChange={(e) => field.handleChange(!e.target.checked)}
              />
              <span>Enabled</span>
            </label>
          )}
        </form.Field>
        <form.Field name="trackEvents">
          {(field) => (
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={field.state.value}
                onChange={(e) => field.handleChange(e.target.checked)}
              />
              <span>Track events</span>
            </label>
          )}
        </form.Field>
      </div>

      <form.Field
        name="variationType"
        listeners={{
          onChange: ({ value }) =>
            form.setFieldValue('variations', (variations) =>
              variations.map((v, i) => ({
                ...v,
                value: defaultValueFor(value, i),
              })),
            ),
        }}
      >
        {(field) => (
          <LabeledField
            label="Variation type"
            hint="Changing the type resets variation values."
            className="max-w-48"
          >
            <NativeSelect
              value={field.state.value}
              onChange={(e) =>
                field.handleChange(e.target.value as VariationType)
              }
            >
              {VARIATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </NativeSelect>
          </LabeledField>
        )}
      </form.Field>
    </Section>
  )
}
