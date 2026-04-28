'use client';
import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, className, ...props }, ref) => (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-sm font-medium text-[--forest]/80">{label}</label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-[--mist] bg-[--paper] px-4 py-3 text-sm text-[--forest] placeholder:text-[--forest]/30 outline-none focus:border-[--rose] transition-colors',
          error && 'border-red-400 focus:border-red-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Input.displayName = 'Input';
