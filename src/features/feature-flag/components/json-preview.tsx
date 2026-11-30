import Editor from '@monaco-editor/react'
import { ClientOnly } from '@tanstack/react-router'
import { Check, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

import { toFlagFormValues } from '../form/form-data'
import type { FlagFormData } from '../form/form-data'
import { toGoFeatureFlag } from '../lib/to-go-feature-flag'
import { flagFormSchema } from '../model/schema'
import { ErrorSummary, formatIssues } from './error-summary'

export function JsonPreview({ data }: { data: FlagFormData }) {
  const [copied, setCopied] = useState(false)
  const { json, issues } = useMemo(() => {
    const values = toFlagFormValues(data)
    const result = flagFormSchema.safeParse(values)
    return {
      json: JSON.stringify(toGoFeatureFlag(values), null, 2),
      issues: result.success ? [] : formatIssues(result.error.issues),
    }
  }, [data])

  const copy = async () => {
    await navigator.clipboard.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const count = issues.length
  return (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-xl border border-border bg-slate-950">
        <div className="flex items-center justify-between border-b border-border bg-slate-900 px-4 py-2">
          <span className="font-mono text-xs text-slate-400">flag.json</span>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-medium',
                count === 0
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-red-500/15 text-red-400',
              )}
            >
              {count === 0
                ? 'Valid'
                : `${count} ${count === 1 ? 'error' : 'errors'}`}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-slate-300 hover:bg-slate-800 hover:text-slate-100"
              onClick={copy}
            >
              {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
        <ClientOnly fallback={<FallbackJson json={json} />}>
          <Editor
            height="28rem"
            language="json"
            theme="vs-dark"
            value={json}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              wordWrap: 'on',
            }}
            loading={<FallbackJson json={json} />}
          />
        </ClientOnly>
      </div>
      <ErrorSummary issues={issues} />
    </div>
  )
}

function FallbackJson({ json }: { json: string }) {
  return (
    <pre className="h-[28rem] overflow-auto p-4 font-mono text-sm text-blue-300">
      {json}
    </pre>
  )
}
