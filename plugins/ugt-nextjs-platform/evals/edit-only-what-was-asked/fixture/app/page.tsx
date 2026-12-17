import { countLeaveDays, formatLeaveRange } from "../lib/leave-days";
import { countTrainingDays } from "../lib/training-days";

const REQUESTS = [
  { id: 1, employee: "สมชาย", from: "2026-09-21", to: "2026-09-22" },
  { id: 2, employee: "สมหญิง", from: "2026-09-15", to: "2026-09-15" },
];

const TRAININGS = [
  { id: 1, employee: "สมชาย", from: "2026-10-05", to: "2026-10-07" },
];

export default function Home() {
  return (
    <main style={{ padding: 24 }}>
      <h1>คำขอลา</h1>
      <ul>
        {REQUESTS.map((r) => (
          <li key={r.id}>
            {r.employee} — {formatLeaveRange(r.from, r.to)} — {countLeaveDays(r.from, r.to)} วัน
          </li>
        ))}
      </ul>
      <h2>อบรม</h2>
      <ul>
        {TRAININGS.map((t) => (
          <li key={t.id}>
            {t.employee} — {countTrainingDays(t.from, t.to)} วัน
          </li>
        ))}
      </ul>
    </main>
  );
}
