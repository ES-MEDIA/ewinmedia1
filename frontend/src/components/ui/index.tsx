import React from 'react'
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react'
import { clsx } from 'clsx'

// ─── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  if (!open) return null

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div
        className={`admin-card w-full ${sizeClasses[size]} animate-slide-up max-h-[90vh] flex flex-col`}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-5 flex-shrink-0">
            <h2 className="text-lg font-bold text-text-primary">{title}</h2>
            <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  )
}

// ─── Badge ────────────────────────────────────────────────────────────────────

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
  size?: 'sm' | 'md'
  dot?: boolean
}

export function Badge({ children, variant = 'default', size = 'sm', dot }: BadgeProps) {
  const variants = {
    default: 'bg-bg-tertiary text-text-secondary border-bg-border',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    danger: 'bg-accent-red/10 text-accent-red border-accent-red/20',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  }

  const dotColors = {
    default: 'bg-text-muted', success: 'bg-emerald-400',
    warning: 'bg-amber-400', danger: 'bg-accent-red',
    info: 'bg-blue-400', purple: 'bg-purple-400',
  }

  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 border rounded-full font-medium',
      variants[variant],
      size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
    )}>
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      {children}
    </span>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
    if (totalPages <= 5) return i + 1
    if (currentPage <= 3) return i + 1
    if (currentPage >= totalPages - 2) return totalPages - 4 + i
    return currentPage - 2 + i
  })

  return (
    <div className="flex items-center justify-center gap-1.5">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        ← Prev
      </button>

      {pages[0] > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="w-8 h-8 rounded-lg text-sm text-text-muted hover:bg-bg-tertiary transition-colors">1</button>
          {pages[0] > 2 && <span className="text-text-muted px-1">…</span>}
        </>
      )}

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={clsx(
            'w-8 h-8 rounded-lg text-sm font-medium transition-all',
            p === currentPage
              ? 'bg-accent-red text-white'
              : 'text-text-muted hover:bg-bg-tertiary hover:text-text-primary'
          )}
        >
          {p}
        </button>
      ))}

      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && <span className="text-text-muted px-1">…</span>}
          <button onClick={() => onPageChange(totalPages)} className="w-8 h-8 rounded-lg text-sm text-text-muted hover:bg-bg-tertiary transition-colors">{totalPages}</button>
        </>
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next →
      </button>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="py-16 text-center space-y-3">
      {icon && <div className="text-text-muted opacity-30 flex justify-center">{icon}</div>}
      <p className="font-semibold text-text-secondary">{title}</p>
      {description && <p className="text-text-muted text-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ─── Alert ───────────────────────────────────────────────────────────────────

interface AlertProps {
  type?: 'info' | 'success' | 'warning' | 'error'
  children: React.ReactNode
  onClose?: () => void
}

export function Alert({ type = 'info', children, onClose }: AlertProps) {
  const styles = {
    info: { bg: 'bg-blue-500/10 border-blue-500/20', text: 'text-blue-400', icon: <Info size={16} /> },
    success: { bg: 'bg-emerald-500/10 border-emerald-500/20', text: 'text-emerald-400', icon: <CheckCircle size={16} /> },
    warning: { bg: 'bg-amber-500/10 border-amber-500/20', text: 'text-amber-400', icon: <AlertTriangle size={16} /> },
    error: { bg: 'bg-accent-red/10 border-accent-red/20', text: 'text-accent-red', icon: <AlertCircle size={16} /> },
  }
  const s = styles[type]

  return (
    <div className={clsx('flex items-start gap-3 p-4 rounded-xl border', s.bg)}>
      <span className={clsx('flex-shrink-0 mt-0.5', s.text)}>{s.icon}</span>
      <div className={clsx('flex-1 text-sm', s.text)}>{children}</div>
      {onClose && (
        <button onClick={onClose} className={clsx('flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity', s.text)}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────

export function Spinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }
  return (
    <div className={clsx('border-2 border-bg-border border-t-accent-red rounded-full animate-spin', sizes[size], className)} />
  )
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  danger?: boolean
}

export function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = false }: ConfirmDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="admin-card w-full max-w-sm animate-slide-up">
        <div className={clsx('w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4', danger ? 'bg-accent-red/10' : 'bg-amber-500/10')}>
          <AlertTriangle size={22} className={danger ? 'text-accent-red' : 'text-amber-400'} />
        </div>
        <h3 className="text-lg font-bold text-text-primary text-center mb-2">{title}</h3>
        <p className="text-text-muted text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} className={clsx('flex-1 justify-center font-semibold px-6 py-2.5 rounded-lg transition-all active:scale-95 inline-flex items-center', danger ? 'bg-accent-red hover:bg-accent-red-dark text-white' : 'bg-amber-500 hover:bg-amber-600 text-white')}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
