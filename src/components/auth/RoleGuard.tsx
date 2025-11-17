// src/components/auth/RoleGuard.tsx
import React from 'react';
import type { Role } from '@/utils/mockData';

interface RoleGuardProps {
  userRole: Role | null;
  allowed: Role[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  userRole,
  allowed,
  fallback = null,
  children,
}) => {
  if (!userRole || !allowed.includes(userRole)) return <>{fallback}</>;
  return <>{children}</>;
};
