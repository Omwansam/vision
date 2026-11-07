import { cn } from '@/lib/utils'

const statusConfig = {
  open: { label: 'Open', className: 'bg-mint-soft text-forest' },
  closed: { label: 'Closed', className: 'bg-mist text-slate' },
  awarded: { label: 'Awarded', className: 'bg-sun-soft text-sun-ink' },
}

export function TenderStatus({ status, className }) {
  const config = statusConfig[status] ?? statusConfig.closed
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold leading-5', config.className, className)}>
      {config.label}
    </span>
  )
}
