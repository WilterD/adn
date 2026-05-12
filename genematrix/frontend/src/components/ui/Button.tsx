import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-300',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-primary',
          'disabled:opacity-50 disabled:pointer-events-none',
          variant === 'primary' && [
            'bg-gradient-to-r from-accent-green to-emerald-400 text-bg-primary hover:from-emerald-400 hover:to-accent-green shadow-[0_4px_15px_rgba(0,217,165,0.4)] hover:shadow-[0_6px_20px_rgba(0,217,165,0.5)]',
            'focus:ring-accent-green/50',
          ],
          variant === 'secondary' && [
            'bg-surface text-text-primary border border-border hover:border-accent-blue/50 hover:bg-bg-tertiary hover:shadow-[0_4px_15px_rgba(59,130,246,0.2)]',
            'focus:ring-accent-blue/50',
          ],
          variant === 'danger' && [
            'bg-gradient-to-r from-accent-red to-red-500 text-white hover:from-red-500 hover:to-accent-red shadow-[0_4px_15px_rgba(239,68,68,0.4)] hover:shadow-[0_6px_20px_rgba(239,68,68,0.5)]',
            'focus:ring-accent-red/50',
          ],
          variant === 'ghost' && 'text-text-secondary hover:text-accent-green hover:bg-surface/50',
          size === 'sm' && 'px-3 py-1.5 text-sm',
          size === 'md' && 'px-6 py-3 text-sm',
          size === 'lg' && 'px-8 py-4 text-base',
          className
        )}
        {...props}
      />
    )
  }
)

Button.displayName = 'Button'

export { Button }