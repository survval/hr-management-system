"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';

export const PublicHome = () => {
  const router = useRouter();
  const goToLogin = () => router.push('/login');

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
      <h1 className="text-3xl font-bold mb-4">Welcome to HR Management</h1>
      <p className="text-gray-600 mb-6">Sign in to access attendance, leave management, inventory and more.</p>
      <Button onClick={goToLogin}>Login</Button>
      {/* The original detailed landing content has been removed to keep the page minimal. */}
    </div>
  );
};