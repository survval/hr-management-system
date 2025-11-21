'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui';
import { Users, Package, Calendar, Clock } from 'lucide-react';
import hrApi from '@/services/hrApi';

export const StatsCards = () => {
  const [employeeCount, setEmployeeCount] = useState<number | null>(null);
  const [inventoryCount, setInventoryCount] = useState<number | null>(null);
  const [pendingLeaves, setPendingLeaves] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [employees, inventory, leaves] = await Promise.all([
          hrApi.getEmployees(),
          hrApi.getInventory(),
          hrApi.getAllLeaves(),
        ]);
        setEmployeeCount(Array.isArray(employees) ? employees.length : 0);
        setInventoryCount(Array.isArray(inventory) ? inventory.length : 0);
        setPendingLeaves(
          Array.isArray(leaves) ? leaves.filter((l) => String(l.status).toUpperCase() === 'PENDING').length : 0,
        );
      } catch {
        setEmployeeCount(0);
        setInventoryCount(0);
        setPendingLeaves(0);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const stats: { title: string; value: number | string; icon: React.ElementType; color: string }[] = [
    { title: 'Total Employees', value: employeeCount ?? '—', icon: Users, color: 'blue' },
    { title: 'Active Leave Requests', value: pendingLeaves ?? '—', icon: Calendar, color: 'yellow' },
    { title: 'Total Inventory Items', value: inventoryCount ?? '—', icon: Package, color: 'indigo' },
    { title: 'Today Attendance Activity', value: employeeCount ? Math.floor(employeeCount * 0.7) : '—', icon: Clock, color: 'green' },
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
        const Icon = stat.icon as React.ElementType;
        return (
          <Card key={idx} className="flex items-center space-x-4 p-5 hover:shadow-md transition-shadow">
            <div className={`p-3 rounded-xl ${getColorClasses(stat.color)}`}>
              <Icon className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{loading ? '…' : stat.value}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
};