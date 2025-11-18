import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ToastContainer, Toast, ToastType } from '../components/Toast';
import { TIMEOUT } from '../constants';

interface ToastContextValue {
  /** Show a toast notification */
  showToast: (message: string, type?: ToastType, duration?: number, action?: Toast['action']) => string;
  /** Show a success toast */
  success: (message: string, duration?: number) => string;
  /** Show an error toast */
  error: (message: string, duration?: number) => string;
  /** Show an info toast */
  info: (message: string, duration?: number) => string;
  /** Show a warning toast */
  warning: (message: string, duration?: number) => string;
  /** Dismiss a specific toast */
  dismiss: (id: string) => void;
  /** Dismiss all toasts */
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let toastId = 0;
function generateToastId(): string {
  return `toast-${++toastId}-${Date.now()}`;
}

interface ToastProviderProps {
  children: ReactNode;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

/**
 * Provider component for toast notifications
 * Wrap your app with this to enable toast notifications
 *
 * @example
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 */
export function ToastProvider({ children, position = 'top-right' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', duration?: number, action?: Toast['action']): string => {
      const id = generateToastId();
      const defaultDuration =
        type === 'error' ? TIMEOUT.ERROR_TOAST_DURATION : TIMEOUT.TOAST_DURATION;

      const newToast: Toast = {
        id,
        type,
        message,
        duration: duration ?? defaultDuration,
        action,
      };

      setToasts((prev) => [...prev, newToast]);
      return id;
    },
    []
  );

  const success = useCallback(
    (message: string, duration?: number): string => {
      return showToast(message, 'success', duration);
    },
    [showToast]
  );

  const error = useCallback(
    (message: string, duration?: number): string => {
      return showToast(message, 'error', duration);
    },
    [showToast]
  );

  const info = useCallback(
    (message: string, duration?: number): string => {
      return showToast(message, 'info', duration);
    },
    [showToast]
  );

  const warning = useCallback(
    (message: string, duration?: number): string => {
      return showToast(message, 'warning', duration);
    },
    [showToast]
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const value: ToastContextValue = {
    showToast,
    success,
    error,
    info,
    warning,
    dismiss,
    dismissAll,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} position={position} />
    </ToastContext.Provider>
  );
}

/**
 * Hook to access toast notifications
 *
 * @returns Toast context value with methods to show/dismiss toasts
 *
 * @example
 * const toast = useToast();
 *
 * toast.success('Operation completed!');
 * toast.error('Something went wrong');
 * toast.info('Just so you know...');
 * toast.warning('Be careful!');
 *
 * // With custom duration
 * toast.success('Saved!', 5000);
 *
 * // With action button
 * const id = toast.info('File deleted', 3000, {
 *   label: 'Undo',
 *   onClick: () => {
 *     restoreFile();
 *     toast.dismiss(id);
 *   },
 * });
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
