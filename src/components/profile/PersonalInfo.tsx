'use client';

import React, { useState, useEffect } from 'react';
import { Edit } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useAuthUser } from '@/hooks/useAuthUser';
import hrApi from '@/services/hrApi';

export const PersonalInfo: React.FC = () => {
  const { user, loading, refreshAuth } = useAuthUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    phone: '',
    employeeId: '',
    joinDate: '',
    address: '',
  });

  const { showToast } = useToast();

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const p = await hrApi.getProfile();
        if (!mounted) return;

        const profile = p as any; // 👈 loosen type here

        setFormData(prev => ({
          ...prev,
          name: profile.fullName ?? profile.name ?? prev.name,
          email: profile.email ?? prev.email,
          department: profile.department ?? prev.department,
          phone: profile.phone ?? prev.phone,
          // employeeId is auto-generated, just display if backend sends it
          employeeId: String(profile.employeeId ?? profile.id ?? prev.employeeId ?? ''),
          joinDate: profile.joinDate ?? prev.joinDate,
          address: profile.address ?? prev.address,
        }));
      } catch {
        // ignore for now, could show toast if you want
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async () => {
    try {
      const payload = {
        employeeId:   formData.employeeId,
        fullName: formData.name,
        email: formData.email,
        department: formData.department,
        phone: formData.phone,
        address: formData.address,
      };
      await hrApi.updateProfile(payload as any);
      showToast('Profile updated successfully!');
      setIsEditing(false);
      try {
        await refreshAuth();
      } catch {
        // ignore
      }
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        err?.message ??
        'Save failed';
      showToast(message);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <Card>
        <div className="animate-pulse text-sm text-gray-500">
          Loading personal information…
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Personal Information
        </h3>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
        >
          <Edit className="w-4 h-4" />
          <span>{isEditing ? 'Cancel' : 'Edit'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Department
          </label>
          <input
            type="text"
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>

        {/* EMPID: auto-generated, always read-only, label-style */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Employee ID
          </label>
          <div className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-700 text-sm">
            {formData.employeeId || '—'}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Join Date
          </label>
          <input
            type="date"
            name="joinDate"
            value={formData.joinDate}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={3}
            placeholder="Enter your address"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            readOnly={!isEditing}
          />
        </div>
      </div>

      {isEditing && (
        <div className="mt-6">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      )}
    </Card>
  );
};