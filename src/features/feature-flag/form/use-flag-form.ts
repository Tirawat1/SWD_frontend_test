import { useForm, useStore } from '@tanstack/react-form'
import type { FormValidateOrFn } from '@tanstack/react-form'
import { useState } from 'react'

import { defaultFlagForm } from '../model/defaults'
import { flagFormSchema } from '../model/schema'
import type { FlagFormValues } from '../model/types'
import { toFlagFormValues } from './form-data'
import type { FlagFormData } from './form-data'

const formValidator =
  flagFormSchema as unknown as FormValidateOrFn<FlagFormData>

export function useFlagForm(onValidSubmit?: (values: FlagFormValues) => void) {
  // Default values hold random ids, so they must be created once per mount.
  const [defaultValues] = useState<FlagFormData>(defaultFlagForm)
  return useForm({
    defaultValues,
    validators: { onChange: formValidator },
    onSubmit: ({ value }) => onValidSubmit?.(toFlagFormValues(value)),
  })
}

export type FlagForm = ReturnType<typeof useFlagForm>

export function useVariationNames(form: FlagForm): string[] {
  return useStore(form.store, (state) => [
    ...new Set(
      state.values.variations.map((v) => v.name.trim()).filter(Boolean),
    ),
  ])
}
