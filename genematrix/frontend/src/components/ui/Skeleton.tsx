import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-gradient-to-r from-bg-tertiary via-surface to-bg-tertiary',
        'bg-[length:200%_100%] rounded-xl',
        className
      )}
    />
  )
}

export function StatCardSkeleton() {
  return (
    <div className="bg-bg-secondary/80 backdrop-blur-xl border-2 border-border/50 rounded-3xl p-6">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <Skeleton className="w-16 h-6 rounded-lg" />
      </div>
      <Skeleton className="w-20 h-8 rounded-lg mb-2" />
      <Skeleton className="w-32 h-4 rounded-lg" />
    </div>
  )
}

export function TableRowSkeleton() {
  return (
    <tr>
      <td className="px-6 py-4"><Skeleton className="w-24 h-4" /></td>
      <td className="px-6 py-4"><Skeleton className="w-16 h-4" /></td>
      <td className="px-6 py-4"><Skeleton className="w-20 h-4" /></td>
      <td className="px-6 py-4"><Skeleton className="w-16 h-4" /></td>
      <td className="px-6 py-4"><Skeleton className="w-12 h-6 rounded-lg" /></td>
    </tr>
  )
}