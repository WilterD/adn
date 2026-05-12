import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full border-2 border-border rounded-xl px-5 py-3 text-sm resize-none',
          'bg-bg-tertiary text-text-primary placeholder-text-muted',
          'focus:outline-none focus:border-accent-green focus:ring-4 focus:ring-accent-green/20',
          'hover:border-text-muted transition-all duration-300',
          'font-mono',
          className
        )}
        {...props}
      />
    )
  }
)

Textarea.displayName = 'Textarea'

export { Textarea }