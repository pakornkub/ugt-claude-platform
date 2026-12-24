'use client';
import { useEffect, useState } from 'react';

export type LeadNote = { status: 'new' | 'contacted' | 'won' | 'lost'; note: string };
const KEY = 'lead-finder:notes';

export function useLeadNotes() {
  const [notes, setNotes] = useState<Record<number, LeadNote>>({});
  useEffect(() => {
    setNotes(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  }, []);
  function save(id: number, next: LeadNote) {
    const all = { ...notes, [id]: next };
    setNotes(all);
    localStorage.setItem(KEY, JSON.stringify(all));
  }
  return { notes, save };
}
