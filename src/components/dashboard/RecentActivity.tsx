'use client';

import React from 'react';
import { Card } from '@/components/ui';
import {
  RECENT_ACTIVITIES,
  type RecentActivity as RecentActivityType,
} from '@/utils/mockData';

const getActivityColor = (type: RecentActivityType['type']) => {
  switch (type) {
    case 'leave':
      return 'bg-emerald-500';
    case 'inventory':
      return 'bg-indigo-500';
    case 'profile':
      return 'bg-blue-500';
    case 'system':
      return 'bg-rose-500';
    default:
      return 'bg-gray-400';
  }
};

export const RecentActivity: React.FC = () => {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent activity</h3>
        <span className="text-xs text-gray-500">
          Last updates in your HR system
        </span>
      </div>

      <div className="space-y-3">
        {RECENT_ACTIVITIES.map((activity) => {
          const Icon = activity.icon;
          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-gray-50 transition-colors"
            >
              <div
                className={`mt-1 w-2 h-2 rounded-full ${getActivityColor(
                  activity.type,
                )}`}
              />
              <div className="flex-1 flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {activity.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.description}
                  </p>
                </div>
              </div>
              <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                {activity.timeAgo}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};