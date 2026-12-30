'use client';

import { ReactNode } from 'react';

type Props = {
  isSelected: boolean;
  children: ReactNode;
  onClick: () => void;
  className?: string;
};

export default function FilterButton({ isSelected, children, onClick, className = '' }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        cursor-pointer rounded-xl border px-3
        py-2 transition-all select-none active:scale-[0.97]
        ${
          isSelected
            ? 'border-moss bg-moss/10 font-bold text-moss shadow-2xs'
            : 'border-ink/10 text-content hover:border-ink/30 hover:bg-ink/2'
        }
        ${className}
      `}
    >
      {children}
    </button>
  );
}
