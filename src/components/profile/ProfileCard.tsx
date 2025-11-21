'use client';

import Image from 'next/image';
import React, { useEffect, useState, useRef } from 'react';
import { useAuthUser } from '@/hooks/useAuthUser';
import hrApi from '@/services/hrApi';
import { useToast } from '@/hooks/useToast';

export const ProfileCard: React.FC = () => {
  const { user, loading, refreshAuth } = useAuthUser();
  const [profile, setProfile] = useState<any | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const p = await hrApi.getProfile();
        if (mounted) setProfile(p);
      } catch {
        // ignore
      }
    };
    void load();
    return () => { mounted = false; };
  }, []);

  if (loading && !profile) {
    return (
      <div className="p-6 bg-white rounded-xl shadow animate-pulse">Loading profile…</div>
    );
  }

  const avatarSrc = profile?.photoUrl ?? '/avatar-placeholder.jpg';

  const onChoose = () => fileRef.current?.click();

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    try {
      const res = await hrApi.uploadAvatar(f);
      showToast('Avatar uploaded');
      setProfile((p: any) => ({ ...(p || {}), photoUrl: res.photoUrl }));
      // refresh auth context (name/avatar) if needed
      try { await refreshAuth(); } catch {}
    } catch (err: any) {
      showToast(err?.message ?? 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 text-center">
      <div className="relative inline-block">
        <Image
          src={avatarSrc}
          alt={user.name ?? 'User'}
          width={96}
          height={96}
          className="rounded-full object-cover"
        />
      </div>

      <h2 className="mt-4 text-xl font-semibold text-gray-900">{profile?.fullName ?? user.name ?? 'Unknown User'}</h2>
      <p className="text-sm text-gray-600 mt-1">{profile?.role ?? user.role ?? 'EMPLOYEE'}</p>

      <div className="mt-4">
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        <button onClick={onChoose} className="text-sm text-blue-600 hover:text-blue-700">
          {uploading ? 'Uploading…' : 'Upload avatar'}
        </button>
      </div>
    </div>
  );
};
