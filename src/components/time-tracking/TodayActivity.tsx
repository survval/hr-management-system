import React, { useEffect, useState } from 'react';
import { useAuthUser } from '@/hooks/useAuthUser';

import { Card } from '@/components/ui';
import hrApi from '@/services/hrApi';
import { TimeEntry } from '@/utils/types';

interface TodayActivityProps {
  isClocked: boolean;
}

export const TodayActivity: React.FC<TodayActivityProps> = ({ isClocked }) => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

   const { user } = useAuthUser(); // <-- wherever you store logged-in user
  const employeeId = user?.name || 0; // adjust to your real field

  const load = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await hrApi.getAttendance(id);
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

   useEffect(() => {
    if (!employeeId) return;

    void load(employeeId);
    const handler = () => void load(employeeId);
    window.addEventListener('attendance-changed', handler);
    return () => window.removeEventListener('attendance-changed', handler);
  }, [employeeId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
      case 'completed':
        return 'text-green-600';
      case 'late':
      case 'active':
        return 'text-blue-600';
      case 'absent':
      case 'pending':
        return 'text-gray-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Activity</h3>
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-gray-500">No activity recorded for today</p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{entry.method} {entry.location ? `— ${entry.location}` : ''}</span>
              <span className={`text-sm font-medium ${getStatusColor(entry.status)}`}>
                {entry.clockIn}{entry.clockOut ? ` — ${entry.clockOut}` : ''}
              </span>
            </div>
          ))
        )}

        <div className="pt-4 border-t">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-900">Total Hours</span>
            <span className="text-lg font-bold text-blue-600">{entries.reduce((acc, e) => acc + (Number(e.totalHours) || 0), 0)}h</span>
          </div>
        </div>
      </div>
    </Card>
  );
};