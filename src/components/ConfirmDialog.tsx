import React, { ReactNode } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string | ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
  icon?: ReactNode;
}

/**
 * Confirmation dialog component
 * Shows a modal dialog asking for user confirmation
 *
 * @example
 * <ConfirmDialog
 *   isOpen={isOpen}
 *   title="Delete Story"
 *   message="Are you sure you want to delete this story? This action cannot be undone."
 *   confirmText="Delete"
 *   cancelText="Cancel"
 *   onConfirm={handleDelete}
 *   onCancel={() => setIsOpen(false)}
 *   variant="danger"
 * />
 */
export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'info',
  icon,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: 'text-red-600',
      button: 'bg-red-600 hover:bg-red-700',
    },
    warning: {
      icon: 'text-yellow-600',
      button: 'bg-yellow-600 hover:bg-yellow-700',
    },
    info: {
      icon: 'text-blue-600',
      button: 'bg-blue-600 hover:bg-blue-700',
    },
  };

  const styles = variantStyles[variant];
  const defaultIcon = <AlertTriangle className={`w-6 h-6 ${styles.icon}`} />;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 animate-fade-in"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full animate-fade-in">
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              {icon || defaultIcon}
              <h2 id="dialog-title" className="text-xl font-semibold text-gray-900">
                {title}
              </h2>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {typeof message === 'string' ? (
              <p className="text-gray-600">{message}</p>
            ) : (
              message
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-lg">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onCancel();
              }}
              className={`px-4 py-2 text-white rounded-lg transition-colors ${styles.button}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Hook for managing confirm dialog state
 *
 * @returns Object with dialog state and control functions
 *
 * @example
 * const confirmDialog = useConfirmDialog();
 *
 * const handleDelete = () => {
 *   confirmDialog.show({
 *     title: 'Delete Item',
 *     message: 'Are you sure?',
 *     onConfirm: () => deleteItem(),
 *   });
 * };
 *
 * return (
 *   <>
 *     <button onClick={handleDelete}>Delete</button>
 *     <ConfirmDialog {...confirmDialog.props} />
 *   </>
 * );
 */
export function useConfirmDialog() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [dialogProps, setDialogProps] = React.useState<Omit<ConfirmDialogProps, 'isOpen'>>({
    title: '',
    message: '',
    onConfirm: () => {},
    onCancel: () => setIsOpen(false),
  });

  const show = React.useCallback(
    (props: Omit<ConfirmDialogProps, 'isOpen' | 'onCancel'>) => {
      setDialogProps({
        ...props,
        onCancel: () => {
          setIsOpen(false);
          props.onCancel?.();
        },
      });
      setIsOpen(true);
    },
    []
  );

  const hide = React.useCallback(() => {
    setIsOpen(false);
  }, []);

  return {
    show,
    hide,
    props: {
      isOpen,
      ...dialogProps,
    },
  };
}
