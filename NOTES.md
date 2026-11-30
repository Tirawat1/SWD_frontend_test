# Technical Notes — Feature Flag Editor

The editor lives in `src/features/feature-flag/`. The challenge page
(`src/pages/code-challenge/feature-flag-form/your-codes/index.tsx`) only
renders `<FeatureFlagEditor />`.

## Layers

```
model/       types, defaults/factories, Zod schema        (no React)
lib/         query serializer, GoFeatureFlag mapper        (no React)
form/        TanStack Form setup + typed path helpers
components/  UI only — each section reads/writes through the form
```

Dependencies only point downward. `model` and `lib` are pure functions with
unit tests, so the logic that matters for grading doesn't depend on the UI.

| Folder | Responsibility |
| --- | --- |
| `model/types.ts` | Form-side domain types. `ConditionNode = Condition \| ConditionGroup` is recursive. |
| `model/schema.ts` | `flagFormSchema`: shape checks plus one root `superRefine` for cross-field rules. |
| `lib/serialize-query.ts` | Condition tree → GoFeatureFlag query (`role eq "admin" and (country in ["TH","SG"])`). |
| `lib/to-go-feature-flag.ts` | Form values → `{ flags: { <key>: { variations, targeting, defaultRule, ... } } }`. |
| `form/use-flag-form.ts` | `useForm` with the Zod schema as the form-level `onChange` validator. |
| `components/condition-group-field.tsx` | Recursive AND/OR group: conditions and nested groups, up to 5 levels. |

## Decisions

**Recursive targeting rules.** Each rule owns a root `ConditionGroup`. A group
holds conditions or more groups, and each group picks `and` / `or`. The
serializer wraps a nested group in parentheses only when it has more than one
child. Empty groups and conditions with no attribute are skipped, so the
preview stays a valid query while you edit. The schema still reports them.

**One schema, errors at the exact field.** Zod is the only source of truth.
Cross-field rules live in a single root `superRefine` that walks the tree and
reports issues with exact paths, for example
`rules[0].condition.children[1].value`. TanStack Form maps those paths straight
onto fields. The cross-field rules are: unique variation and rule names,
values that match the variation type, rules that reference existing
variations, percentages that add up to 100 (±0.001), and no empty groups. I
avoided a `z.union` for nodes with nested content checks because a union
reports one "invalid union" error at the node and loses the inner path.

**Typing recursive paths.** TanStack's `DeepKeys` recurses forever on a
recursive type (TS2589). Form state is typed one level deep (`FlagFormData`),
and runtime paths are cast to a static path with the same value type
(`form/paths.ts`). The casts live in two small files, and runtime data has the
same shape as the domain type.

**Re-renders.**
- Each input is its own `form.Field`, so typing re-renders only that field.
- Rows and groups are `memo` components with primitive props (`form`, `path`,
  `index`), so an array change doesn't re-render unchanged siblings.
- The preview is the only subscriber to all values (`form.Subscribe`). It
  derives JSON and the error list with `useMemo`.
- Each rule's query preview subscribes to a selector that returns a string, so
  it re-renders only when the query text changes.

**Error communication.** Errors show under the field that caused them. An empty
required field stays quiet until it is touched. Cross-field errors, like a
rule pointing at a deleted variation, show right away. The preview header
shows `Valid` / `N errors`, and a summary lists every problem with its path.
"Validate flag" touches all fields.

**Output format.** The output follows GoFeatureFlag: `percentage` is a map of
variation to weight, and queries use the nikunjy/rules operators
(`eq ne lt gt le ge co sw ew in pr`). It is wrapped in `flags`, as the
assignment's `expected.json` shows. `description` goes into `metadata`,
because GoFeatureFlag has no top-level description.

**Rule order matters** (the first match wins). Rules can be reordered by
dragging (HTML5 DnD, no extra dependency) or with the up/down buttons for
keyboard users.

**Monaco + SSR.** TanStack Start renders on the server, so Monaco is wrapped in
`ClientOnly`. A plain `<pre>` with the same JSON is the fallback.

## Testing

```
npm test
```

- `model/schema.test.ts`: every validation rule, including nested paths.
- `lib/*.test.ts`: serializer (escaping, `in` lists, nesting) and output mapper.
- `feature-flag-editor.test.tsx`: integration tests covering add/remove
  variations, building a nested OR group, inline errors, a deleted variation
  being flagged, the live preview and error count, reordering, and percentage
  rollout.

## Not done / next steps

- Renaming a variation does not update the rules that reference it. Validation
  flags them instead.
- Progressive/scheduled rollouts and experimentation from GoFeatureFlag are
  out of scope.
- Import an existing flag JSON into the form (the reverse of the mapper).
