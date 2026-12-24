import leads from '@/data/leads.json';
import { LeadRow } from '@/components/lead-row';
import { rank } from '@/lib/scoring';

export default function Page() {
  return (
    <main>
      <h1>Lead Finder</h1>
      <ul>
        {rank(leads).map((l) => (
          <LeadRow key={l.id} lead={l} />
        ))}
      </ul>
    </main>
  );
}
