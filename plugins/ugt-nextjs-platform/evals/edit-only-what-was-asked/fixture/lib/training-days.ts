export function countTrainingDays(from: string, to: string) {
  const start = new Date(from + 'T00:00:00Z')
  const end = new Date(to + 'T00:00:00Z')
  return Math.round((end.getTime() - start.getTime()) / 86400000)
}
