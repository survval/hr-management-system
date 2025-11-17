// src/components/layout/Navigation.tsx
'use client';

import React from 'react';
import { NAVIGATION_ITEMS, Role } from '@/utils/mockData';

interface NavigationProps {
  items: typeof NAVIGATION_ITEMS;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: Role | null; // new
}

export const Navigation: React.FC<NavigationProps> = ({
  items,
  activeTab,
  setActiveTab,
  userRole,
}) => {
  const visibleItems = items.filter((item) => {
    if (!item.allowedRoles) return true;
    if (!userRole) return false; // not logged in -> hide role-specific tabs
    return item.allowedRoles.includes(userRole);
  });

  return (
    <nav className="hidden md:flex space-x-4">
      {visibleItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setActiveTab(item.id)}
          className={`inline-flex items-center px-3 py-2 text-sm rounded-md ${
            activeTab === item.id
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <item.icon className="w-4 h-4 mr-1" />
          {item.label}
        </button>
      ))}
    </nav>
  );
};