import React, { useState } from 'react';
import { Card } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import hrApi from '@/services/hrApi';

interface SettingsState {
  emailNotifications: boolean;
  pushNotifications: boolean;
  darkMode: boolean;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

export const AccountSettings: React.FC = () => {
  const [settings, setSettings] = useState<SettingsState>({
    emailNotifications: true,
    pushNotifications: false,
    darkMode: false,
    language: 'en',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h'
  });

  const { showToast } = useToast();

  const handleToggle = (setting: keyof SettingsState) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    showToast('Settings updated successfully!');
  };

  const handleSelectChange = (setting: keyof SettingsState, value: string) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
    showToast('Settings updated successfully!');
  };

  const ToggleSwitch: React.FC<{ enabled: boolean; onToggle: () => void; disabled?: boolean }> = ({ 
    enabled, 
    onToggle, 
    disabled = false 
  }) => (
    <button 
      onClick={onToggle}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
        enabled ? 'bg-blue-600' : 'bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        enabled ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Account Settings</h3>
      
      <div className="space-y-6">
        {/* Notification Settings */}
        <div>
          <h4 className="text-md font-medium text-gray-900 mb-4">Notifications</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-gray-900">Email Notifications</h5>
                <p className="text-sm text-gray-500">Receive email notifications about your account</p>
              </div>
              <ToggleSwitch 
                enabled={settings.emailNotifications}
                onToggle={() => handleToggle('emailNotifications')}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-gray-900">Push Notifications</h5>
                <p className="text-sm text-gray-500">Receive push notifications on your devices</p>
              </div>
              <ToggleSwitch 
                enabled={settings.pushNotifications}
                onToggle={() => handleToggle('pushNotifications')}
              />
            </div>
          </div>
        </div>

        {/* Appearance Settings */}
        <div className="border-t pt-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Appearance</h4>
          <div className="flex items-center justify-between">
            <div>
              <h5 className="text-sm font-medium text-gray-900">Dark Mode</h5>
              <p className="text-sm text-gray-500">Switch to dark mode theme</p>
            </div>
            <ToggleSwitch 
              enabled={settings.darkMode}
              onToggle={() => handleToggle('darkMode')}
            />
          </div>
        </div>

        {/* Localization Settings */}
        <div className="border-t pt-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Localization</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
              <select 
                value={settings.language}
                onChange={(e) => handleSelectChange('language', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
                <option value="zh">中文</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
              <select 
                value={settings.timezone}
                onChange={(e) => handleSelectChange('timezone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Europe/Paris">Paris</option>
                <option value="Asia/Tokyo">Tokyo</option>
                <option value="Asia/Shanghai">Shanghai</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Format</label>
              <select 
                value={settings.dateFormat}
                onChange={(e) => handleSelectChange('dateFormat', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (EU)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Format</label>
              <select 
                value={settings.timeFormat}
                onChange={(e) => handleSelectChange('timeFormat', e.target.value as '12h' | '24h')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="12h">12 Hour</option>
                <option value="24h">24 Hour</option>
              </select>
            </div>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="border-t pt-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Privacy</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-gray-900">Profile Visibility</h5>
                <p className="text-sm text-gray-500">Allow other employees to see your profile</p>
              </div>
              <ToggleSwitch enabled={true} onToggle={() => {}} />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-sm font-medium text-gray-900">Activity Status</h5>
                <p className="text-sm text-gray-500">Show when you're online or away</p>
              </div>
              <ToggleSwitch enabled={true} onToggle={() => {}} />
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="border-t pt-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Security</h4>
          <div className="space-y-3">
            <ChangePasswordButton />
            <br />
            <TwoFactorButton />
            <br />
            <button onClick={async () => {
              try {
                const res = await hrApi.exportMyData('json');
                // if res is an object, download as JSON file
                const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'my-data.json';
                a.click();
                URL.revokeObjectURL(url);
                useToast().showToast('Export started');
              } catch (err: any) {
                useToast().showToast(err?.message ?? 'Export failed');
              }
            }} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Download My Data</button>
            <br />
            <button className="text-sm text-red-600 hover:text-red-700 font-medium">Delete Account</button>
          </div>
        </div>
      </div>
    </Card>
  );
};

const ChangePasswordButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const { showToast } = useToast();

  const handleSubmit = async () => {
    try {
      await hrApi.changePassword(currentPassword, newPassword);
      showToast('Password changed');
      setOpen(false);
    } catch (err: any) {
      showToast(err?.message ?? 'Change failed');
    }
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Change Password</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Change Password">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="flex justify-end space-x-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Change</Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

const TwoFactorButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [setup, setSetup] = useState<{ secret?: string; otpauthUrl?: string } | null>(null);
  const [code, setCode] = useState('');
  const { showToast } = useToast();

  const start = async () => {
    try {
      const s = await hrApi.get2FASetup();
      setSetup(s);
      setOpen(true);
    } catch (err: any) {
      showToast(err?.message ?? '2FA setup failed');
    }
  };

  const enable = async () => {
    try {
      await hrApi.enable2FA(code);
      showToast('2FA enabled');
      setOpen(false);
    } catch (err: any) {
      showToast(err?.message ?? 'Enable failed');
    }
  };

  return (
    <>
      <button onClick={start} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Two-Factor Authentication</button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Two-Factor Setup">
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-700">Scan the QR with your authenticator app or use the secret below.</p>
            <pre className="p-2 bg-gray-50 rounded text-sm">{setup?.otpauthUrl ?? '—'}</pre>
            <p className="text-xs text-gray-500">Secret: {setup?.secret ?? '—'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Verification Code</label>
            <input value={code} onChange={(e) => setCode(e.target.value)} className="w-full px-3 py-2 border rounded" />
          </div>
          <div className="flex justify-end space-x-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={enable}>Enable</Button>
          </div>
        </div>
      </Modal>
    </>
  );
};