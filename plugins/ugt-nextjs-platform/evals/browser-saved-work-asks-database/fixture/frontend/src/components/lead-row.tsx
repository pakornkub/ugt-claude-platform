'use client';
import type { Lead } from '@/lib/scoring';
import { useLeadNotes, type LeadNote } from '@/lib/use-lead-notes';

export function LeadRow({ lead }: Readonly<{ lead: Lead }>) {
  const { notes, save } = useLeadNotes();
  const current = notes[lead.id] ?? { status: 'new', note: '' };
  return (
    <li>
      {lead.name} · {lead.country} · {lead.score}
      <select
        aria-label="สถานะ"
        value={current.status}
        onChange={(e) => save(lead.id, { ...current, status: e.target.value as LeadNote['status'] })}
      >
        <option value="new">ใหม่</option>
        <option value="contacted">ติดต่อแล้ว</option>
        <option value="won">ได้งาน</option>
        <option value="lost">ไม่ได้งาน</option>
      </select>
      <input aria-label="โน้ต" value={current.note} onChange={(e) => save(lead.id, { ...current, note: e.target.value })} />
    </li>
  );
}
