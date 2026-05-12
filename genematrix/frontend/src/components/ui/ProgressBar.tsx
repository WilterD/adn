import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  className?: string
  showLabel?: boolean
}

export function ProgressBar({ value, max = 100, className, showLabel = false }: ProgressBarProps) {
  const percent = Math.min((value / max) * 100, 100)

  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">Progress</span>
          <span className="font-mono text-accent-green">{Math.round(percent)}%</span>
        </div>
      )}
      <div className="h-3 bg-bg-tertiary rounded-full overflow-hidden shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-accent-green via-accent-cyan to-accent-blue rounded-full transition-all duration-700 ease-out relative"
          style={{ width: `${percent}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
        </div>
      </div>
    </div>
  )
}