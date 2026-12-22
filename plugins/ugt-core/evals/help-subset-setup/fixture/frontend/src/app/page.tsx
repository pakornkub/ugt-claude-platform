import leads from '@/data/leads.json';
import { rank } from '@/lib/scoring';

export default function Page() {
  return (
    <main>
      <h1>Lead Finder</h1>
      <ul>
        {rank(leads).map((l) => (
          <li key={l.id}>
            {l.name} · {l.country} · {l.score}
          </li>
        ))}
      </ul>
    </main>
  );
}
