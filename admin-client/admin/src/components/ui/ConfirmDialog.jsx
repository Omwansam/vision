import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { AlertTriangle, HelpCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

const ConfirmContext = createContext(null)

const variantStyles = {
  danger: { icon: AlertTriangle, iconWrap: 'bg-destructive/10 text-destructive', button: 'destructive' },
  default: { icon: HelpCircle, iconWrap: 'bg-primary/10 text-primary', button: 'default' },
}

/**
 * In-app replacement for window.confirm.
 *
 *   const confirm = useConfirm()
 *   await confirm({
 *     title: 'Delete image?',
 *     description: 'This removes it from the public gallery.',
 *     confirmLabel: 'Delete',
 *     onConfirm: () => api.deleteGalleryItem(id),   // optional: runs with a loading state
 *     successMessage: 'Image deleted',              // optional toast after onConfirm succeeds
 *   })
 *
 * Resolves true when confirmed (and onConfirm succeeded), false otherwise.
 */
export function ConfirmProvider({ children }) {
  const { toast } = useToast()
  const [dialog, setDialog] = useState(null)
  const [busy, setBusy] = useState(false)
  const resolverRef = useRef(null)
  const confirmButtonRef = useRef(null)

  const close = useCallback((result) => {
    resolverRef.current?.(result)
    resolverRef.current = null
    setDialog(null)
    setBusy(false)
  }, [])

  const confirm = useCallback((options) => {
    resolverRef.current?.(false)
    return new Promise((resolve) => {
      resolverRef.current = resolve
      setDialog({ variant: 'danger', confirmLabel: 'Confirm', cancelLabel: 'Cancel', ...options })
    })
  }, [])

  const handleConfirm = async () => {
    if (!dialog?.onConfirm) {
      close(true)
      return
    }

    setBusy(true)
    try {
      await dialog.onConfirm()
      if (dialog.successMessage) toast({ message: dialog.successMessage })
      close(true)
    } catch (err) {
      toast({ message: err?.message || 'Something went wrong. Please try again.', variant: 'error' })
      close(false)
    }
  }

  useEffect(() => {
    if (!dialog) return undefined
    confirmButtonRef.current?.focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) close(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialog, busy, close])

  const style = variantStyles[dialog?.variant] || variantStyles.danger
  const Icon = style.icon

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            aria-label="Cancel"
            onClick={() => !busy && close(false)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby={dialog.description ? 'confirm-dialog-description' : undefined}
            className="relative z-10 w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-2xl animate-fade-in"
          >
            <div className="flex items-start gap-4">
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', style.iconWrap)}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="confirm-dialog-title" className="text-base font-semibold text-foreground">
                  {dialog.title}
                </h2>
                {dialog.description && (
                  <p id="confirm-dialog-description" className="mt-1.5 text-sm text-muted-foreground">
                    {dialog.description}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => close(false)} disabled={busy}>
                {dialog.cancelLabel}
              </Button>
              <Button ref={confirmButtonRef} variant={style.button} onClick={handleConfirm} disabled={busy}>
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? dialog.busyLabel || 'Working…' : dialog.confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error('useConfirm must be used within ConfirmProvider')
  }
  return context
}
