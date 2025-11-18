'use client';

import React from 'react';
import { Card } from '@/components/ui';
import { EMPLOYEES, INVENTORY, LEAVE_REQUESTS } from '@/utils/mockData';
import { Users, Package, Calendar, Clock } from 'lucide-react';

export const StatsCards = () => {
  const stats = [
    {
      title: 'Total Employees',
      value: EMPLOYEES.length,
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Active Leave Requests',
      value: LEAVE_REQUESTS.filter(req => req.status === 'pending').length,
      icon: Calendar,
      color: 'yellow',
    },
    {
      title: 'Total Inventory Items',
      value: INVENTORY.length,
      icon: Package,
      color: 'indigo',
    },
    {
      title: 'Today Attendance Activity',
      value: Math.floor(EMPLOYEES.length * 0.7), // temporary demo value
      icon: Clock,
      color: 'green',
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: Record<string, string> = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      indigo: 'bg-indigo-100 text-indigo-600',
    };
    return colors[color] ?? 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card 
            key={idx} 
            className="flex items-center space-x-4 p-5 hover:shadow-md transition-shadow"
          >
            <div className={`p-3 rounded-xl ${getColorClasses(stat.color)}`}>
              <Icon className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
};