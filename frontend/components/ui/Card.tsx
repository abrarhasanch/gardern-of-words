import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  children:   ReactNode;
  className?: string;
}

export function Card({ children, className }: Props) {
  return (
    <div className={cn('bg-[--paper] border border-[--mist] rounded-2xl p-6', className)}>
      {children}
    </div>
  );
}
