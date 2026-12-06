// kit: ugt-nextjs-platform unreleased · ugt-nextjs-design-setup/ui/condition-checklist.tsx
// kit-hash: e2d66c953466
// source: ugt-hrms components/ui/condition-checklist.tsx (leave + OT request forms, hrms DESIGN §10 2026-09-21 / 2026-12-04)
import * as React from 'react';
import { useTranslations } from 'next-intl';
import { CircleCheck, CircleX, Hand, ListChecks, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { StatusBadge, type StatusTone } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';

/**
 * One checklist for every request form's pre-submit checks (quota, cap, deadline, overlap…):
 * ✕ `fail` = the system refuses it (the submit button is off) · ✋ `manual` = the approver checks it ·
 * ⚠ `warn` = allowed, but something happens the requester should know · ✓ `ok` = passed.
 */
export type ConditionKind = 'fail' | 'manual' | 'warn' | 'ok';

export interface ConditionItem {
  /** stable React key */
  key: string;
  kind: ConditionKind;
  /** short headline — the outcome ("เกินโควต้า 1.5 วัน") */
  title: React.ReactNode;
  /** why / what to do next */
  detail?: React.ReactNode;
  /** tag after the headline (e.g. "HR ยื่นแทน · ข้ามกฎ") */
  badge?: React.ReactNode;
}

/** Fixed icon + colour per kind — tinted row only for a failed check. A legend modal reuses it. */
export const CONDITION_KIND_STYLE: Record<
  ConditionKind,
  { icon: LucideIcon; iconClass: string; row: string; title: string }
> = {
  fail: {
    icon: CircleX,
    iconClass: 'text-status-red',
    row: 'border-status-red/40 bg-status-red/10',
    title: 'text-status-red-foreground',
  },
  manual: { icon: Hand, iconClass: 'text-primary', row: '', title: '' },
  warn: { icon: TriangleAlert, iconClass: 'text-status-amber', row: '', title: '' },
  ok: { icon: CircleCheck, iconClass: 'text-status-emerald', row: '', title: '' },
};

const KIND_ORDER: Record<ConditionKind, number> = { fail: 0, manual: 1, warn: 2, ok: 3 };

/** The card's headline: failures first, then what the approver checks, then the notes. */
export function conditionSummary(items: readonly Pick<ConditionItem, 'kind'>[]): {
  kind: ConditionKind;
  count: number;
} {
  for (const kind of ['fail', 'manual', 'warn'] as const) {
    const count = items.filter((i) => i.kind === kind).length;
    if (count > 0) return { kind, count };
  }
  return { kind: 'ok', count: 0 };
}

const SUMMARY_TONE: Record<ConditionKind, { tone: StatusTone; key: string }> = {
  fail: { tone: 'danger', key: 'summaryFail' },
  manual: { tone: 'info', key: 'summaryManual' },
  warn: { tone: 'warning', key: 'summaryWarn' },
  ok: { tone: 'success', key: 'summaryAllOk' },
};

/** The rows alone (sorted ✕ → ✋ → ⚠ → ✓) — 2 columns once the container is wide, 1 in a dialog. */
export function ConditionList({
  items,
  className,
}: Readonly<{ items: readonly ConditionItem[]; className?: string }>) {
  const t = useTranslations('kit.conditionChecklist');
  const sorted = items.toSorted((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
  return (
    <div className="@container">
      <ul className={cn('grid gap-2 @xl:grid-cols-2', className)}>
        {sorted.map((item) => {
          const style = CONDITION_KIND_STYLE[item.kind];
          const Icon = style.icon;
          return (
            <li
              key={item.key}
              className={cn('flex items-start gap-2.5 rounded-lg border px-3 py-2.5', style.row)}
            >
              <Icon
                className={cn('mt-0.5 size-4 shrink-0', style.iconClass)}
                strokeWidth={2}
                role="img"
                aria-label={t(`kind_${item.kind}`)}
              />
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className={cn('text-sm leading-snug font-medium', style.title)}>
                  {item.title}
                  {item.badge}
                </p>
                {item.detail != null && (
                  <p className="text-xs/relaxed text-muted-foreground">{item.detail}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The checker block inside the form's last card — the last thing before the submit button.
 * `pendingText` replaces the list while there is nothing to check yet ("เลือกวันที่ก่อน") — an
 * empty list would read "ผ่านทุกข้อ". It never hides a ✕ row: the button that row turns off
 * must show why right above it.
 */
export function ConditionChecklist({
  items,
  pendingText,
  className,
}: Readonly<{ items: readonly ConditionItem[]; pendingText?: string; className?: string }>) {
  const t = useTranslations('kit.conditionChecklist');
  const summary = conditionSummary(items);
  const badge = SUMMARY_TONE[summary.kind];
  const pending = summary.kind === 'fail' ? undefined : pendingText;
  return (
    <section className={cn('space-y-2.5 rounded-lg border p-3', className)}>
      <div className="flex items-center gap-2">
        <ListChecks className="size-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
        <h3 className="text-sm font-semibold">{t('title')}</h3>
        {pending == null && (
          <StatusBadge
            tone={badge.tone}
            icon={CONDITION_KIND_STYLE[summary.kind].icon}
            className="ml-auto"
          >
            {t(badge.key, { count: summary.count })}
          </StatusBadge>
        )}
      </div>
      {pending == null ? (
        <ConditionList items={items} />
      ) : (
        <p className="text-xs text-muted-foreground">{pending}</p>
      )}
    </section>
  );
}
