import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  title,
  subtitle,
  icon,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClose: () => void;
  maxWidth?: 'max-w-md' | 'max-w-lg';
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`animate-modal-in max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border border-line bg-surface px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-elevated)] sm:rounded-[28px] sm:p-7 ${maxWidth}`}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong sm:hidden" aria-hidden="true" />
        <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
          <div className="flex min-w-0 items-center gap-3">
            {icon}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold leading-tight text-obsidian">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 truncate text-xs font-medium text-ink-muted">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-ink-subtle transition-colors hover:border-line-strong hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
