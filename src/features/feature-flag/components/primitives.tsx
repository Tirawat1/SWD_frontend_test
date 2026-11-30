import type { AnyFieldApi } from '@tanstack/react-form'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '#/lib/utils'

const controlClass =
  'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30'

export function NativeSelect({
  className,
  ...props
}: ComponentProps<'select'>) {
  return <select className={cn(controlClass, 'pr-7', className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(controlClass, 'h-auto min-h-16 py-1.5', className)}
      {...props}
    />
  )
}

export function LabeledField({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('grid gap-1.5 text-sm', className)}>
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function Section({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{title}</h3>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions}
      </header>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

function errorMessages(errors: unknown[]): string[] {
  const messages = errors.map((error) => {
    if (typeof error === 'string') return error
    if (error && typeof error === 'object' && 'message' in error) {
      return String(error.message)
    }
    return ''
  })
  return [...new Set(messages.filter(Boolean))]
}

// Empty required inputs stay quiet until touched; anything with content or
// structural (array) errors is reported immediately.
export function visibleErrors(field: AnyFieldApi): string[] {
  const { meta, value } = field.state
  const isEmptyText = typeof value === 'string' && value.trim() === ''
  if (isEmptyText && !meta.isTouched) return []
  return errorMessages(meta.errors)
}

export function FieldError({ field }: { field: AnyFieldApi }) {
  const messages = visibleErrors(field)
  if (messages.length === 0) return null
  return (
    <p role="alert" className="text-xs text-destructive">
      {messages.join(' · ')}
    </p>
  )
}

export function invalidProps(field: AnyFieldApi) {
  return { 'aria-invalid': visibleErrors(field).length > 0 || undefined }
}
