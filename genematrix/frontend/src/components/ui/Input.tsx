import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full border-2 border-border rounded-xl px-5 py-3 text-sm',
          'bg-bg-tertiary text-text-primary placeholder-text-muted',
          'focus:outline-none focus:border-accent-green focus:ring-4 focus:ring-accent-green/20',
          'hover:border-text-muted transition-all duration-300',
          className
        )}
        {...props}
      />
    )
  }
)

Input.displayName = 'Input'

export { Input }