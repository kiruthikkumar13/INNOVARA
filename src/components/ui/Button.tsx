import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'navy' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#15966B] text-white hover:bg-[#117d59] border border-transparent',
  navy: 'bg-[#102A43] text-white hover:bg-[#0B1F33] border border-transparent',
  secondary: 'bg-[#F6F8FA] text-[#102A43] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0]',
  outline: 'bg-white text-[#102A43] hover:bg-[#F6F8FA] border border-[#E2E8F0]',
  ghost: 'bg-transparent text-[#172B3A] hover:bg-[#F6F8FA] border border-transparent',
  danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs min-h-[36px]',
  md: 'px-4.5 py-2.5 text-sm min-h-[40px]',
  lg: 'px-6 py-3 text-sm min-h-[44px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
