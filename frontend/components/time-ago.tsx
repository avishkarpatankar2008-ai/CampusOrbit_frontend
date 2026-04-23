'use client'

import { formatDistanceToNow, format } from 'date-fns'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface TimeAgoProps {
  date: string | Date
  className?: string
}

export function TimeAgo({ date, className }: TimeAgoProps) {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const relative = formatDistanceToNow(dateObj, { addSuffix: true })
  const absolute = format(dateObj, 'PPpp')

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <time dateTime={dateObj.toISOString()} className={className}>
            {relative}
          </time>
        </TooltipTrigger>
        <TooltipContent>
          <p>{absolute}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
