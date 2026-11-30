import { CircleAlert } from 'lucide-react'

export type FormattedIssue = { path: string; message: string }

type Issue = { path: PropertyKey[]; message: string }

export function formatPath(path: PropertyKey[]): string {
  return path.reduce<string>((acc, segment) => {
    if (typeof segment === 'number') return `${acc}[${segment}]`
    return acc ? `${acc}.${String(segment)}` : String(segment)
  }, '')
}

export function formatIssues(issues: Issue[]): FormattedIssue[] {
  return issues.map((issue) => ({
    path: formatPath(issue.path),
    message: issue.message,
  }))
}

export function ErrorSummary({ issues }: { issues: FormattedIssue[] }) {
  if (issues.length === 0) return null
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
      <p className="mb-2 flex items-center gap-2 font-medium text-destructive">
        <CircleAlert className="size-4" /> Fix these before saving
      </p>
      <ul className="space-y-1">
        {issues.map((issue) => (
          <li
            key={`${issue.path}:${issue.message}`}
            className="text-muted-foreground"
          >
            <code className="font-mono text-xs text-foreground">
              {issue.path || 'flag'}:
            </code>{' '}
            {issue.message}
          </li>
        ))}
      </ul>
    </div>
  )
}
