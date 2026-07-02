export function formatRelativeTime(isoDate: string, now = new Date()): string {
  const date = new Date(isoDate)
  const diffMs = Math.max(0, now.getTime() - date.getTime())
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) {
    return 'baru saja'
  }
  if (diffMin < 60) {
    return `${diffMin} menit lalu`
  }
  if (diffHour < 24) {
    return `${diffHour} jam lalu`
  }
  if (diffDay < 30) {
    return `${diffDay} hari lalu`
  }

  const diffMonth = Math.floor(diffDay / 30)
  if (diffMonth < 12) {
    return `${diffMonth} bulan lalu`
  }

  return `${Math.floor(diffMonth / 12)} tahun lalu`
}
