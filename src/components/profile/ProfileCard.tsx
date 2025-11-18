'use client';

import Image from 'next/image';
import React from 'react';
import { useAuthUser } from '@/hooks/useAuthUser';

export const ProfileCard: React.FC = () => {
  const { user, loading } = useAuthUser();

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-xl shadow animate-pulse">
        Loading profile…
      </div>
    );
  }

  // fallback avatar
  const avatar = '/avatar-placeholder.jpg';

  return (
    <div className="bg-white rounded-xl shadow p-6 text-center">
      <div className="relative inline-block">
        <Image
          src={avatar}
          alt={user.name ?? 'User'}
          width={96}
          height={96}
          className="rounded-full object-cover"
        />
      </div>

      <h2 className="mt-4 text-xl font-semibold text-gray-900">
        {user.name ?? 'Unknown User'}
      </h2>

      <p className="text-sm text-gray-600 mt-1">
        {user.role ?? 'EMPLOYEE'}
      </p>
    </div>
  );
};
