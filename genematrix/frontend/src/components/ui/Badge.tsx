import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'green' | 'blue' | 'purple' | 'amber' | 'red' | 'cyan' | 'muted'
}

export function Badge({ className, variant = 'green', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-xl border',
        {
          'bg-accent-green/20 text-accent-green border-accent-green/30 shadow-[0_0_10px_rgba(0,217,165,0.2)]': variant === 'green',
        },
        {
          'bg-accent-blue/20 text-accent-blue border-accent-blue/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]': variant === 'blue',
        },
        {
          'bg-accent-purple/20 text-accent-purple border-accent-purple/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]': variant === 'purple',
        },
        {
          'bg-accent-amber/20 text-accent-amber border-accent-amber/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]': variant === 'amber',
        },
        {
          'bg-accent-red/20 text-accent-red border-accent-red/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]': variant === 'red',
        },
        {
          'bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]': variant === 'cyan',
        },
        {
          'bg-surface text-text-muted border border-border/50': variant === 'muted',
        },
        className
      )}
      {...props}
    />
  )
}