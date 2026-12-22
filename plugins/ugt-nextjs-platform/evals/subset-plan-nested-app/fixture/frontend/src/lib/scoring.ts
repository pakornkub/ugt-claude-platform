export type Lead = { id: number; name: string; country: string; score: number };

export function rank(leads: Lead[]): Lead[] {
  return [...leads].sort((a, b) => b.score - a.score);
}
