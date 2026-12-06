# Form validation — RHF × zod, two layers on purpose, limits defined once

**Architecture context:** every form on this stack validates **twice**, and
that is not duplication. The browser layer (react-hook-form + zod) exists for
UX — instant feedback under the field. The Server Action layer exists for
security — an action is a **public HTTP endpoint**; anyone can call it with
anything, no form involved, and TypeScript types are erased at runtime.
Skipping the server layer because "the form already validates" is the classic
hole. HRMS runs this pattern at 48 action boundaries.

## 1. The form side — one schema factory per form

One file per feature under `lib/validations/`, exporting a **factory** that
takes the translated messages:

```ts
// lib/validations/role.ts
export function createRoleFormSchema(msgs: Readonly<RoleFormMessages>) {
  return z.object({
    name: z.string().trim().min(1, msgs.nameRequired).max(NAME_MAX, msgs.nameMax),
    description: z.string().max(DESCRIPTION_MAX, msgs.descriptionMax),
    permissionIds: z.array(z.string()),
  });
}
export type RoleFormValues = z.infer<ReturnType<typeof createRoleFormSchema>>;
```

- **Messages are injected, never hardcoded** — the schema stays testable
  without next-intl, and the component owns the wording. (A th-only project
  may inline Thai messages; the factory shape still pays off in tests.)
- Wire with `useForm({ resolver: zodResolver(schema) })`.
- **Do not set `mode` / `reValidateMode`** — RHF's defaults (validate on
  submit, then re-validate per field) are the org behavior.
- `.trim()` on user-typed strings at the schema, not in the submit handler.

## 2. The boundary side — the action re-validates, always

```ts
export async function createRoleAction(values: CreateRoleInput) {
  const parsed = createRoleSchema.safeParse(values);   // ← the real gate
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  // …session → permission → action → audit log (auth contract order)
}
```

- `safeParse`, never `parse` — an exception here becomes an opaque 500.
- The action's schema may be **narrower** than the form's (server-only checks:
  uniqueness, referential rules) but never *looser*.
- **Choice values are literal unions** — `z.enum(['MAX_WEEKLY_HOURS', …])`,
  never `z.string()` — so a fabricated value dies at the boundary instead of
  landing in the database as a status nothing renders.
- Anything path-like, id-like, or identifier-like gets a format check even
  when it is "just passed through" (see `hardening.md` and the
  `IDENTIFIER` regexes in the auth kit) — a malformed value reaching a raw
  query means something upstream skipped validation; fail here, loudly.

## 3. The rule that prevents the real bug — define limits ONCE

Two schemas of the same data drift. HRMS documents the risk in its own
comment: *"ขอบเขตความยาวตรงกับ createRoleSchema/updateRoleSchema ใน
lib/actions/roles.ts"* — a promise kept by hand. When the form allows 100
chars and the action allows 50, the user passes the form and gets rejected at
save with no field highlighted.

So: **numbers, regexes and enums live in one module; both schemas import it.**

```ts
// lib/validations/role.ts (or a shared constants module)
export const ROLE_NAME_MAX = 100;

// form schema:    .max(ROLE_NAME_MAX, msgs.nameMax)
// action schema:  .max(ROLE_NAME_MAX)
```

The kit already ships the canonical example: `lib/password-policy.ts` is one
schema consumed by the reset form, the change-password dialog **and** the
admin create-user action — three surfaces, one definition, drift impossible.
`lib/actions/admin-users.ts` shows the boundary side consuming it.

## 4. Select shows an id / `__none__` after choosing — give the root `items`

Base UI `<SelectValue>` renders the selected **value** unless the `Select` root
knows the labels. Any Select whose value is not the visible text (a cuid, a
role id, the `__none__` / `__all__` sentinel) needs `items`:

```tsx
<Select
  items={[{ value: NO_ROLE, label: t('noRole') }, ...roles.map((r) => ({ value: r.id, label: r.name }))]}
  value={field.value}
  onValueChange={field.onChange}
>
```

The `<SelectItem>` children stay as they are — `items` only feeds the trigger's
text. Shipped in the auth kit (`user-role-select`, `admin-user-actions`,
`audit-logs-table`) since 4.67.0.

## 5. A field set with `setValue` fails validation silently — no error under it

**Symptom.** Pressing save on a form with the date range empty does nothing —
no toast, no red text. Other fields show their messages; the schema test for
"กรุณาเลือกวันที่เริ่ม" passes.
**Root cause.** The picker (`DateRangePicker`, a custom chip group, a map…) was
placed in the form bare and written with `form.setValue('effectiveDate', v)`
instead of through a `<Controller>` / `<FormField>`. Zod rejects the value and
the error sits in `formState.errors.effectiveDate`, but nothing renders it —
only fields with their own `<FieldError>` / `<FormMessage>` show anything.
**Fix.** Every schema field needs a visible error slot, bound or not. Wrap the
custom control in `<Controller>` (or `<FormField>`) and render its error:

```tsx
<Controller
  control={form.control}
  name="effectiveDate"
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel>{t('effectiveDate')}</FieldLabel>
      <DateRangePicker value={field.value} onChange={field.onChange} />
      <FieldError errors={fieldError(fieldState.error)} />
    </Field>
  )}
/>
```

Test a changed validation message by rendering the form and finding the text
on screen — `schema.safeParse` alone passes while the user sees nothing.

**Origin.** ugt-hrms · 2026-11-03

## 6. A field outside react-hook-form — the same error under the field

**Symptom.** An inline editor or a small dialog keeps its fields in `useState`
(a rule card, an edit-one-row dialog). Typing an invalid value and pressing
save sends it anyway; the user gets a toast from the Server Action that
vanishes before it is read, and nothing marks which field is wrong
("กดบันทึกแล้วเด้ง error แต่ไม่รู้ช่องไหน").

**Root cause.** §1's behaviour (error under the field, nothing sent while
invalid) comes from RHF + `zodResolver`. A field that never joined `useForm`
gets none of it — only the server layer (§2) is left, and its answer is a
toast, not a field error.

**Fix.** Mirror RHF's default behaviour by hand — check with the **same zod
schema** (§3: never a re-typed range), show errors only after the first save
attempt, then follow every keystroke, and don't send while anything is invalid:

```tsx
const [submitted, setSubmitted] = useState(false);
const monthsError = !paramsSchema.shape.months.safeParse(Number(months)).success;
const errorId = `months-${row.id}-error`;

function handleSave() {
  setSubmitted(true);
  if (monthsError) return; // nothing goes to the action
  startSave(async () => { /* action(...) — still re-validates (§2) */ });
}

<Input
  value={months}
  onChange={(e) => setMonths(e.target.value)}
  aria-invalid={submitted && monthsError}
  aria-describedby={submitted && monthsError ? errorId : undefined}
/>
{submitted && monthsError && (
  <p id={errorId} className="text-xs text-destructive">{t('monthsInvalid')}</p>
)}
```

`aria-invalid` gives the red ring (the shadcn inputs style it) and tells a
screen reader; `aria-describedby` reads the message with the field. The id must
be unique per row when the editor repeats in a list. A form with more than two
or three such fields → move it to `useForm` instead of growing this by hand.

**Origin.** ugt-hrms · 2026-12-04 (OT edit dialogs, blackbox rule card)

## Quick table

| DO ✅ | DON'T ❌ |
| --- | --- |
| Schema factory in `lib/validations/`, messages injected | Hardcode messages inside the schema (untestable, i18n leaks in) |
| Validate again in the Server Action with `safeParse` | Trust the form — the action is a public endpoint |
| Limits/enums defined once, imported by both schemas | Two hand-synced copies (the form-passes-save-fails bug) |
| `z.enum([...])` for choice values | `z.string()` for something with 3 legal values |
| RHF defaults for `mode`/`reValidateMode` | Restating or overriding them |
| A `useState` field outside RHF: same schema, error under it after the first save, `aria-invalid` + `aria-describedby`, nothing sent while invalid | Let the action's toast be the only error a non-RHF field ever gets |
| Action schema narrower than the form's | Action schema looser than the form's |
