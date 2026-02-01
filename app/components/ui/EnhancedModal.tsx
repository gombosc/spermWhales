'use client';

import { useEffect, useRef, ReactNode } from 'react';

interface EnhancedModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'info' | 'warning' | 'data';
}

export default function EnhancedModal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  variant = 'default',
}: EnhancedModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  // Handle escape key and focus trap
  useEffect(() => {
    if (!isOpen) return;

    // Store currently focused element
    previousFocus.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }

      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    // Focus the modal
    modalRef.current?.focus();

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      previousFocus.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  const variantStyles = {
    default: {
      accent: '#00FFFF',
      headerBg: 'rgba(0, 255, 255, 0.1)',
    },
    info: {
      accent: '#00BFFF',
      headerBg: 'rgba(0, 191, 255, 0.1)',
    },
    warning: {
      accent: '#FFB800',
      headerBg: 'rgba(255, 184, 0, 0.1)',
    },
    data: {
      accent: '#00FF88',
      headerBg: 'rgba(0, 255, 136, 0.1)',
    },
  };

  const style = variantStyles[variant];

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 modal-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className={`relative ${sizeClasses[size]} w-full modal-content`}
      >
        {/* Container with effects */}
        <div className="relative terminal-panel-enhanced rounded-lg overflow-hidden">
          {/* Scanlines overlay */}
          <div className="absolute inset-0 crt-scanlines pointer-events-none opacity-30" />

          {/* Animated border glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: `0 0 30px ${style.accent}33, inset 0 0 30px ${style.accent}11`,
            }}
          />

          {/* Corner decorations */}
          <div className="absolute top-0 left-0 w-6 h-6 border-l-2 border-t-2" style={{ borderColor: style.accent }} />
          <div className="absolute top-0 right-0 w-6 h-6 border-r-2 border-t-2" style={{ borderColor: style.accent }} />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-l-2 border-b-2" style={{ borderColor: style.accent }} />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-r-2 border-b-2" style={{ borderColor: style.accent }} />

          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b"
            style={{
              background: style.headerBg,
              borderColor: `${style.accent}33`,
            }}
          >
            {/* Terminal dots */}
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors"
                  aria-label="Close"
                />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>

              <h2
                id="modal-title"
                className="text-sm font-bold"
                style={{ color: style.accent }}
              >
                {title}
              </h2>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="p-1 text-gray-300 hover:text-white transition-colors focus-ring rounded"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 relative z-10">
            {children}
          </div>

          {/* Data stream effect in background */}
          <div className="absolute inset-0 data-stream-bg pointer-events-none opacity-30" />
        </div>
      </div>
    </div>
  );
}

// Compact info modal for quick information
export function InfoModal({
  isOpen,
  onClose,
  title,
  content,
  icon,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
  icon?: ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <EnhancedModal isOpen={isOpen} onClose={onClose} title={title} size="sm" variant="info">
      <div className="flex gap-4">
        {icon && (
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-[#00FFFF]/10 flex items-center justify-center text-[#00FFFF]">
            {icon}
          </div>
        )}
        <div>
          <p className="text-gray-300 leading-relaxed">{content}</p>
          <button
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-[#00FFFF] text-[#0A0F1E] rounded font-bold text-sm hover:bg-[#00CCCC] transition-colors focus-ring"
          >
            Got it
          </button>
        </div>
      </div>
    </EnhancedModal>
  );
}

// Data display modal for statistics
export function DataModal({
  isOpen,
  onClose,
  title,
  data,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  data: Array<{ label: string; value: string | number; unit?: string }>;
}) {
  if (!isOpen) return null;

  return (
    <EnhancedModal isOpen={isOpen} onClose={onClose} title={title} size="md" variant="data">
      <div className="space-y-4">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between py-3 border-b border-[#00FF88]/20 last:border-0"
          >
            <span className="text-gray-300 text-sm">{item.label}</span>
            <div className="text-right">
              <span className="text-xl font-bold text-[#00FF88]">{item.value}</span>
              {item.unit && <span className="text-xs text-gray-500 ml-1">{item.unit}</span>}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onClose}
        className="mt-6 w-full py-2 border border-[#00FF88] text-[#00FF88] rounded font-bold hover:bg-[#00FF88]/10 transition-colors focus-ring"
      >
        Close Data View
      </button>
    </EnhancedModal>
  );
}

// Confirmation modal
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}) {
  if (!isOpen) return null;

  return (
    <EnhancedModal isOpen={isOpen} onClose={onClose} title={title} size="sm" variant="warning">
      <p className="text-gray-300 mb-6">{message}</p>
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 py-2 border border-gray-600 text-gray-300 rounded font-medium hover:bg-gray-800 transition-colors focus-ring"
        >
          {cancelText}
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="flex-1 py-2 bg-[#FFB800] text-[#0A0F1E] rounded font-bold hover:bg-[#FFA500] transition-colors focus-ring"
        >
          {confirmText}
        </button>
      </div>
    </EnhancedModal>
  );
}

// Toast notification
export function Toast({
  message,
  type = 'info',
  isVisible,
  onClose,
}: {
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  isVisible: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const typeStyles = {
    info: { bg: 'bg-[#00FFFF]/10', border: 'border-[#00FFFF]', text: 'text-[#00FFFF]' },
    success: { bg: 'bg-green-500/10', border: 'border-green-500', text: 'text-green-400' },
    warning: { bg: 'bg-yellow-500/10', border: 'border-yellow-500', text: 'text-yellow-400' },
    error: { bg: 'bg-red-500/10', border: 'border-red-500', text: 'text-red-400' },
  };

  const style = typeStyles[type];

  return (
    <div
      className={`fixed bottom-4 right-4 z-[9999] ${style.bg} ${style.border} border rounded-lg p-4 flex items-center gap-3 animate-slide-left shadow-lg`}
      role="alert"
    >
      <span className={`${style.text}`}>{message}</span>
      <button
        onClick={onClose}
        className="text-gray-300 hover:text-white transition-colors"
        aria-label="Dismiss"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
