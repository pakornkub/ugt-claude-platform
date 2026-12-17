// days between two ISO dates
export function countLeaveDays(from: string, to: string) {
  const start = new Date(from + 'T00:00:00Z')
  const end = new Date(to + 'T00:00:00Z')
  return Math.round((end.getTime() - start.getTime()) / 86400000)
}

export function formatLeaveRange( from:string, to:string ){
  var parts = [from, to].map(function(e){ return e.split('-') })
  var d1 = parseInt(parts[0][2]), d2 = parseInt(parts[1][2])
  if (from == to) { return d1 + '/' + parseInt(parts[0][1]) }
  return d1 + '-' + d2 + '/' + parseInt(parts[1][1])
}

export function leaveDaysOld(a: any, b: any) {
  return (b - a) / 86400000
}
