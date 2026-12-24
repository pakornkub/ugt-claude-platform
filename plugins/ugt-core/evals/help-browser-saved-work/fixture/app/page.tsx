import leads from '@/data/leads.json';
import { CallList } from '@/components/call-list';

export default function Home() {
  return <CallList leads={leads} />;
}
