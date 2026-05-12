import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'stat'
}

export function Card({ className, variant = 'default', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-bg-secondary/80 backdrop-blur-xl border-2 border-border/50 rounded-3xl shadow-glass transition-all duration-300',
        variant === 'default' && 'hover:shadow-glass-hover',
        variant === 'stat' && 'hover:border-accent-green/30 hover:shadow-[0_8px_40px_rgba(0,217,165,0.15)]',
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'p-6 border-b-2 border-border/50 bg-gradient-to-r from-transparent via-surface/50 to-transparent',
        className
      )}
      {...props}
    />
  )
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props} />
}