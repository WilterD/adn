import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: React.ReactNode
  className?: string
}

export function Modal({ open, onOpenChange, title, children, className }: ModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fade-in"
        />
        <DialogPrimitive.Content
          className={cn(
            'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
            'w-full max-w-lg max-h-[90vh] overflow-auto',
            'bg-bg-secondary/95 backdrop-blur-xl border-2 border-border/50 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.6)]',
            className
          )}
        >
          <div className="p-6 border-b-2 border-border/50 bg-gradient-to-r from-transparent via-surface/50 to-transparent">
            <DialogPrimitive.Title className="text-xl font-heading font-semibold">
              {title}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className="absolute top-4 right-4 p-2 rounded-xl hover:bg-surface transition-colors">
              <X className="w-5 h-5" />
            </DialogPrimitive.Close>
          </div>
          <div className="p-6">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

interface ModalFooterProps {
  className?: string
  children: React.ReactNode
}

export function ModalFooter({ className, children }: ModalFooterProps) {
  return (
    <div className={cn('p-6 border-t-2 border-border/50 flex justify-end gap-3', className)}>
      {children}
    </div>
  )
}