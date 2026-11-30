import { useState } from 'react'

import { Button } from '#/components/ui/button'

import { useFlagForm } from '../form/use-flag-form'
import { ServeRuleField } from './serve-rule-field'
import { AttributePresets } from './condition-row'
import { GeneralSection } from './general-section'
import { JsonPreview } from './json-preview'
import { MetadataField } from './metadata-field'
import { Section } from './primitives'
import { TargetingRulesField } from './targeting-rules-field'
import { VariationsField } from './variations-field'

export function FeatureFlagEditor() {
  const [status, setStatus] = useState<'idle' | 'valid'>('idle')
  const form = useFlagForm(() => setStatus('valid'))

  return (
    <form
      noValidate
      className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]"
      onSubmit={(e) => {
        e.preventDefault()
        setStatus('idle')
        void form.handleSubmit()
      }}
    >
      <AttributePresets />
      <div className="min-w-0 space-y-5">
        <GeneralSection form={form} />
        <VariationsField form={form} />
        <TargetingRulesField form={form} />
        <Section
          title="Default rule"
          description="Served when no targeting rule matches"
        >
          <ServeRuleField form={form} path="defaultRule" label="Default rule" />
        </Section>
        <MetadataField form={form} />
      </div>

      <aside className="min-w-0 space-y-3 lg:sticky lg:top-4 lg:self-start">
        <form.Subscribe selector={(s) => s.values}>
          {(values) => <JsonPreview data={values} />}
        </form.Subscribe>
        <div className="flex items-center gap-3">
          <Button type="submit">Validate flag</Button>
          {status === 'valid' && (
            <span
              role="status"
              className="text-sm text-emerald-600 dark:text-emerald-400"
            >
              Flag is valid ✓
            </span>
          )}
        </div>
      </aside>
    </form>
  )
}
