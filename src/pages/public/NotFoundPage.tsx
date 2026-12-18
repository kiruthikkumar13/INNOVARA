import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Button } from '../../components/ui/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      <section className="py-24 px-4 sm:px-6 lg:px-8 text-center">
        <p className="font-mono text-sm font-medium text-[#15966B] tabular-nums">404</p>
        <h1 className="mt-2 text-3xl font-bold text-[#102A43] tracking-[-0.02em]">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#64748B] leading-relaxed">
          The page you are looking for does not exist or may have moved. Return to the main
          directory or homepage to continue exploring INNOVARA.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Button variant="navy" onClick={() => navigate('/')}>
            Return Home
          </Button>
          <Button variant="outline" onClick={() => navigate('/explore')}>
            Explore Innovations
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
