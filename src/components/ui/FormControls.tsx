import React from 'react';

interface FieldBaseProps {
  label: string;
  id: string;
  helperText?: string;
  error?: string;
  required?: boolean;
}

interface InputFieldProps
  extends FieldBaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {}

export function InputField({
  label,
  id,
  helperText,
  error,
  required,
  className = '',
  ...rest
}: InputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#172B3A]">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </label>
      <input
        id={id}
        required={required}
        className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-[#172B3A] placeholder:text-[#94A3B8] transition-colors ${
          error ? 'border-red-400 focus:border-red-500' : 'border-[#E2E8F0] focus:border-[#15966B]'
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#64748B]">{helperText}</p>
      ) : null}
    </div>
  );
}

interface TextareaFieldProps
  extends FieldBaseProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {}

export function TextareaField({
  label,
  id,
  helperText,
  error,
  required,
  rows = 4,
  className = '',
  ...rest
}: TextareaFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#172B3A]">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        required={required}
        className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-[#172B3A] placeholder:text-[#94A3B8] transition-colors leading-relaxed ${
          error ? 'border-red-400 focus:border-red-500' : 'border-[#E2E8F0] focus:border-[#15966B]'
        } ${className}`}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#64748B]">{helperText}</p>
      ) : null}
    </div>
  );
}

interface SelectFieldProps
  extends FieldBaseProps,
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  options: Array<{ value: string; label: string }>;
}

export function SelectField({
  label,
  id,
  helperText,
  error,
  required,
  options,
  className = '',
  ...rest
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#172B3A]">
        {label}
        {required && <span className="text-red-600 ml-0.5">*</span>}
      </label>
      <select
        id={id}
        required={required}
        className={`w-full rounded-lg bg-white border px-3.5 py-2.5 text-sm text-[#172B3A] transition-colors ${
          error ? 'border-red-400 focus:border-red-500' : 'border-[#E2E8F0] focus:border-[#15966B]'
        } ${className}`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#64748B]">{helperText}</p>
      ) : null}
    </div>
  );
}
