import { useStore } from '@tanstack/react-form'
import { Plus, Trash2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'

import { asPath } from '../form/paths'
import type { ServePath } from '../form/paths'
import { useVariationNames } from '../form/use-flag-form'
import type { FlagForm } from '../form/use-flag-form'
import { evenSplit } from '../model/defaults'
import type { ServeRule } from '../model/types'
import { FieldError, invalidProps, NativeSelect } from './primitives'

function VariationOptions({
  names,
  current,
}: {
  names: string[]
  current: string
}) {
  const isMissing = current !== '' && !names.includes(current)
  return (
    <>
      {current === '' && <option value="">Select variation…</option>}
      {isMissing && <option value={current}>{current} (missing)</option>}
      {names.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </>
  )
}

export function ServeRuleField({
  form,
  path,
  label,
}: {
  form: FlagForm
  path: string
  label: string
}) {
  const p = <TSuffix extends string>(suffix: TSuffix) =>
    asPath<`${ServePath}${TSuffix}`>(`${path}${suffix}`)
  const names = useVariationNames(form)
  const currentMode = useStore(form.store, () => form.getFieldValue(p('.mode')))

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">Serve</span>
        <form.Field name={p('.mode')}>
          {(field) => (
            <NativeSelect
              aria-label={`${label} serve mode`}
              className="w-auto"
              value={field.state.value}
              onChange={(e) => {
                const next = e.target.value as ServeRule['mode']
                field.handleChange(next)
                if (
                  next === 'percentage' &&
                  form.getFieldValue(p('.percentages')).length === 0
                ) {
                  form.setFieldValue(p('.percentages'), evenSplit(names))
                }
              }}
            >
              <option value="variation">a single variation</option>
              <option value="percentage">a percentage rollout</option>
            </NativeSelect>
          )}
        </form.Field>

        {currentMode === 'variation' && (
          <form.Field name={p('.variation')}>
            {(field) => (
              <div className="grid gap-1">
                <NativeSelect
                  aria-label={`${label} variation`}
                  className="w-auto min-w-36"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  {...invalidProps(field)}
                >
                  <VariationOptions names={names} current={field.state.value} />
                </NativeSelect>
                <FieldError field={field} />
              </div>
            )}
          </form.Field>
        )}
      </div>

      {currentMode === 'percentage' && (
        <form.Field name={p('.percentages')} mode="array">
          {(field) => {
            const total = field.state.value.reduce(
              (sum, s) => sum + (Number.isFinite(s.weight) ? s.weight : 0),
              0,
            )
            return (
              <div className="grid gap-2 rounded-lg border border-dashed border-border p-3">
                {field.state.value.map((_, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[1fr_6rem_auto] items-start gap-2"
                  >
                    <form.Field name={p(`.percentages[${i}].variation`)}>
                      {(sub) => (
                        <div className="grid gap-1">
                          <NativeSelect
                            aria-label={`${label} split ${i + 1} variation`}
                            value={sub.state.value}
                            onChange={(e) => sub.handleChange(e.target.value)}
                            {...invalidProps(sub)}
                          >
                            <VariationOptions
                              names={names}
                              current={sub.state.value}
                            />
                          </NativeSelect>
                          <FieldError field={sub} />
                        </div>
                      )}
                    </form.Field>
                    <form.Field name={p(`.percentages[${i}].weight`)}>
                      {(sub) => (
                        <div className="grid gap-1">
                          <div className="relative">
                            <Input
                              aria-label={`${label} split ${i + 1} weight`}
                              type="number"
                              min={0}
                              max={100}
                              step="any"
                              className="pr-6"
                              value={
                                Number.isFinite(sub.state.value)
                                  ? sub.state.value
                                  : ''
                              }
                              onChange={(e) =>
                                sub.handleChange(e.target.valueAsNumber)
                              }
                              onBlur={sub.handleBlur}
                              {...invalidProps(sub)}
                            />
                            <span className="pointer-events-none absolute top-1.5 right-2 text-sm text-muted-foreground">
                              %
                            </span>
                          </div>
                          <FieldError field={sub} />
                        </div>
                      )}
                    </form.Field>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${label} split ${i + 1}`}
                      onClick={() => field.removeValue(i)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() =>
                        field.pushValue({
                          variation: names[0] ?? '',
                          weight: 0,
                        })
                      }
                    >
                      <Plus /> Add split
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => field.handleChange(evenSplit(names))}
                    >
                      Split evenly
                    </Button>
                  </div>
                  <span
                    className={
                      Math.abs(total - 100) > 0.001
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    }
                  >
                    Total {Number(total.toFixed(3))}%
                  </span>
                </div>
                <FieldError field={field} />
              </div>
            )
          }}
        </form.Field>
      )}
    </div>
  )
}
