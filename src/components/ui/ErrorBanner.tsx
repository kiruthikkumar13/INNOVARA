import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  title?: string;
}

export function ErrorBanner({ message, title }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
    >
      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold text-red-900">{title}</p>}
        <p className={title ? 'mt-0.5 text-red-700' : ''}>{message}</p>
      </div>
    </div>
  );
}
