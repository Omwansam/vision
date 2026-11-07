import { Todo } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

function initials(name = '') {
  return name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

/** Black-and-white team portrait; shows initials and a TODO until a photo is supplied. */
export function Portrait({ name, image, className }) {
  if (image) {
    return <img src={image} alt={`Portrait of ${name}`} loading="lazy" className={cn('w-full rounded-[22px] object-cover grayscale', className)} />
  }
  return (
    <div className={cn('flex w-full flex-col justify-between rounded-[22px] bg-portrait p-4 text-white', className)}>
      <span aria-hidden="true" className="stat text-5xl">{initials(name)}</span>
      <Todo className="self-start">B&amp;W portrait</Todo>
    </div>
  )
}
