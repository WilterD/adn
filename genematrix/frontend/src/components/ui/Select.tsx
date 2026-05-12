import { forwardRef, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'w-full border-2 border-border rounded-xl px-5 py-3 text-sm appearance-none',
          'bg-bg-tertiary text-text-primary',
          'bg-[url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%238B97A8\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d="M6 8l4 4 4-4\'/%3e%3c/svg%3e")]',
          'bg-[length:1.5em] bg-[right_1rem_center] bg-no-repeat',
          'focus:outline-none focus:border-accent-green focus:ring-4 focus:ring-accent-green/20',
          'hover:border-text-muted transition-all duration-300',
          className
        )}
        {...props}
      >
        {children}
      </select>
    )
  }
)

Select.displayName = 'Select'

export { Select }