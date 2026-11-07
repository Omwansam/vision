import { cn } from '@/lib/utils'

function Card({ className, ...props }) {
  return (
    <div
      data-slot="card"
      className={cn('rounded-[22px] border border-line bg-card text-card-foreground', className)}
      {...props}
    />
  )
}

export { Card }
