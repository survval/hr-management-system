import React, { useEffect, useState } from 'react';
import { Card, Badge } from '@/components/ui';
import hrApi from '@/services/hrApi';
import { LeaveRequest } from '@/utils/types';
import { useAuthUser } from '@/hooks/useAuthUser';

interface LeaveHistoryProps {
  filterStatus?: string;
  filterType?: string;
}

export const LeaveHistory: React.FC<LeaveHistoryProps> = ({
  filterStatus,
  filterType
}) => {
  const { user } = useAuthUser();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      if (user.role === 'MANAGER' || user.role === 'SYSTEM_ENGINEER') {
        const data = await hrApi.getAllLeaves();
        setRequests(Array.isArray(data) ? data : []);
      } else {
        const data = await hrApi.getLeavesByEmployee();
        setRequests(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      setError('Failed to load leave requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const handler = () => void load();
    window.addEventListener('leaves-changed', handler);
    return () => window.removeEventListener('leaves-changed', handler);
  }, [user.role]);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      default: return 'neutral';
    }
  };

  const filteredRequests = requests.filter((req) => {
    return (!filterStatus || req.status === filterStatus) &&
           (!filterType || req.type === filterType);
  });

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Requests</h3>
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-gray-500">Loading…</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : filteredRequests.map((request) => (
          <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900">{request.type}</p>
                <Badge variant={getStatusVariant(request.status)}>
                  {request.status}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{request.dates}</p>
              <p className="text-sm text-gray-500 mt-1">{request.employee}</p>
              {request.reason && (
                <p className="text-xs text-gray-400 mt-1">Reason: {request.reason}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
