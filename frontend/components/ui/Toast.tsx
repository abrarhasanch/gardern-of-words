'use client';
import { Toaster } from 'react-hot-toast';

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        success: { style: { background: '#d1fae5', color: '#065f46' } },
        error:   { style: { background: '#fee2e2', color: '#991b1b' } },
      }}
    />
  );
}
