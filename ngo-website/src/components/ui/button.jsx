import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// Every size stays at least 44px tall: the site-wide minimum tap target.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[15px] font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bg-navy text-white hover:bg-ink',
        sun: 'bg-sun text-ink hover:bg-sun-deep',
        mist: 'bg-mist text-navy hover:bg-line',
        outline: 'border-[1.5px] border-navy bg-white text-navy hover:bg-mist',
        // On navy, ink and photo surfaces
        'outline-light': 'border-[1.5px] border-white/80 bg-transparent text-white hover:bg-white/10',
        white: 'bg-white text-ink hover:bg-mist',
        ink: 'bg-ink text-white hover:bg-navy',
        forest: 'bg-forest text-white hover:bg-ink',
        destructive: 'bg-destructive text-white hover:bg-destructive/90',
        ghost: 'text-navy hover:bg-mist',
        link: 'text-navy underline underline-offset-4',
      },
      size: {
        default: 'min-h-11 px-5 py-2',
        sm: 'min-h-11 px-4 py-2 text-sm',
        lg: 'min-h-13 px-7 py-3',
        icon: 'size-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button }
