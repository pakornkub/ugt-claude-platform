'use client';
import { useState } from 'react';

const STORE = 'call-status-v1';
type Entry = { status: string; note: string };

export function CallList({ leads }: Readonly<{ leads: { id: number; name: string }[] }>) {
  const [log, setLog] = useState<Record<number, Entry>>({});
  function save(id: number, entry: Entry) {
    const next = { ...log, [id]: entry };
    setLog(next);
    localStorage.setItem(STORE, JSON.stringify(next));
  }
  return (
    <ul>
      {leads.map((l) => (
        <li key={l.id}>
          {l.name}
          <input aria-label="โน้ต" onBlur={(e) => save(l.id, { status: 'called', note: e.target.value })} />
        </li>
      ))}
    </ul>
  );
}
