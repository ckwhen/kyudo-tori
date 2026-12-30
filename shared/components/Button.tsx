import { ComponentPropsWithoutRef, ReactNode } from 'react';

type Props = ComponentPropsWithoutRef<'button'> & {
  children: ReactNode;
};

export default function Button({ children, className = '', type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={`
        min-h-9 cursor-pointer rounded-sm
        border border-ink/10 bg-surface px-3 text-sm font-medium text-content
        shadow-2xs transition-all duration-200 select-none
        hover:border-moss/40 hover:text-moss
        active:scale-95
        disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
