import { Badge } from '@/components/ui/badge'
import type { BookingStatus, ReportStatus } from '@/lib/types'

interface StatusBadgeProps {
  status: BookingStatus | ReportStatus
  className?: string
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  approved: {
    label: 'Approved',
    className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  },
  active: {
    label: 'Active',
    className: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
  },
  returned: {
    label: 'Returned',
    className: 'bg-muted text-muted-foreground border-border',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-muted text-muted-foreground border-border',
  },
  open: {
    label: 'Open',
    className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  claimed: {
    label: 'Claimed',
    className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  resolved: {
    label: 'Resolved',
    className: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: 'bg-muted text-muted-foreground',
  }

  return (
    <Badge
      variant="outline"
      className={`${config.className} ${className || ''}`}
    >
      {config.label}
    </Badge>
  )
}
