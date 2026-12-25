import React from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Modal from './Modal';
import Button from './Button';

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
  children,
}) => {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} size="sm" hideCloseButton={loading}>
      <div className="text-center">
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            variant === 'danger'
              ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
              : 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400'
          }`}
        >
          <ExclamationTriangleIcon className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-navy-900 dark:text-white mb-2">
          {title}
        </h3>
        {message && (
          <p className="text-sm text-muted dark:text-slate-400 mb-4">{message}</p>
        )}
        {children && <div className="mb-5 text-left">{children}</div>}
        <div className="flex flex-col-reverse sm:flex-row gap-2.5 justify-center mt-5">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            className="sm:flex-1"
          >
            {cancelText}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : variant === 'teal' ? 'teal' : 'primary'}
            onClick={onConfirm}
            loading={loading}
            className="sm:flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
