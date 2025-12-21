import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User,
  Bell,
  Shield,
  Globe,
  CreditCard,
  HelpCircle,
  LogOut,
  Check,
  AlertCircle,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import clsx from 'clsx';

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'preferences', label: 'Preferences', icon: Globe },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'help', label: 'Help & Support', icon: HelpCircle },
];

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    updateProfile(data);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6" data-testid="profile-settings">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
              <p className="text-gray-600">Update your personal information</p>
            </div>

            {saveSuccess && (
              <div className="p-4 bg-success-50 border border-success-200 rounded-lg flex items-center gap-3">
                <Check className="w-5 h-5 text-success-500" />
                <p className="text-sm text-success-600">Profile updated successfully</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-primary-600" />
                </div>
                <button type="button" className="btn-secondary" data-testid="change-avatar">
                  Change Avatar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="label">
                    First Name
                  </label>
                  <input
                    {...register('firstName')}
                    type="text"
                    id="firstName"
                    className={clsx('input', errors.firstName && 'input-error')}
                    data-testid="firstname-input"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-danger-500">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="label">
                    Last Name
                  </label>
                  <input
                    {...register('lastName')}
                    type="text"
                    id="lastName"
                    className={clsx('input', errors.lastName && 'input-error')}
                    data-testid="lastname-input"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-danger-500">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="label">
                  Email Address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  id="email"
                  className={clsx('input', errors.email && 'input-error')}
                  data-testid="email-input"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-danger-500">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="label">
                  Phone Number
                </label>
                <input
                  {...register('phone')}
                  type="tel"
                  id="phone"
                  className="input"
                  placeholder="+1 (555) 000-0000"
                  data-testid="phone-input"
                />
              </div>

              <button
                type="submit"
                disabled={!isDirty}
                className="btn-primary"
                data-testid="save-profile"
              >
                Save Changes
              </button>
            </form>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6" data-testid="notification-settings">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Notification Preferences</h2>
              <p className="text-gray-600">Manage how you receive notifications</p>
            </div>

            <div className="space-y-4">
              {[
                { id: 'email', label: 'Email Notifications', description: 'Receive notifications via email' },
                { id: 'push', label: 'Push Notifications', description: 'Receive push notifications in browser' },
                { id: 'sms', label: 'SMS Notifications', description: 'Receive notifications via text message' },
                { id: 'transactionAlerts', label: 'Transaction Alerts', description: 'Get notified for each transaction' },
                { id: 'securityAlerts', label: 'Security Alerts', description: 'Get notified about security events' },
                { id: 'marketingEmails', label: 'Marketing Emails', description: 'Receive promotional emails and offers' },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  data-testid={`notification-${item.id}`}
                >
                  <div>
                    <p className="font-medium text-gray-900">{item.label}</p>
                    <p className="text-sm text-gray-500">{item.description}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={user?.preferences?.notifications?.[item.id as keyof typeof user.preferences.notifications]}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6" data-testid="security-settings">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Security Settings</h2>
              <p className="text-gray-600">Manage your account security</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Password</p>
                    <p className="text-sm text-gray-500">Last changed 30 days ago</p>
                  </div>
                  <button className="btn-secondary" data-testid="change-password">
                    Change Password
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                    <p className="text-sm text-gray-500">
                      {user?.preferences?.twoFactorEnabled
                        ? 'Enabled - Using authenticator app'
                        : 'Add an extra layer of security'}
                    </p>
                  </div>
                  <button
                    className={user?.preferences?.twoFactorEnabled ? 'btn-secondary' : 'btn-primary'}
                    data-testid="toggle-2fa"
                  >
                    {user?.preferences?.twoFactorEnabled ? 'Manage' : 'Enable'}
                  </button>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Active Sessions</p>
                    <p className="text-sm text-gray-500">Manage your active sessions</p>
                  </div>
                  <button className="btn-secondary" data-testid="view-sessions">
                    View Sessions
                  </button>
                </div>
              </div>

              <div className="p-4 border border-danger-200 bg-danger-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-danger-600">Delete Account</p>
                    <p className="text-sm text-danger-500">Permanently delete your account and data</p>
                  </div>
                  <button className="btn-danger" data-testid="delete-account">
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'preferences':
        return (
          <div className="space-y-6" data-testid="preference-settings">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Preferences</h2>
              <p className="text-gray-600">Customize your experience</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Currency</label>
                <select className="input w-auto" defaultValue={user?.preferences?.currency} data-testid="currency-select">
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="JPY">JPY - Japanese Yen</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                  <option value="AUD">AUD - Australian Dollar</option>
                </select>
              </div>

              <div>
                <label className="label">Language</label>
                <select className="input w-auto" defaultValue={user?.preferences?.language} data-testid="language-select">
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                  <option value="ja">日本語</option>
                </select>
              </div>

              <div>
                <label className="label">Timezone</label>
                <select className="input w-auto" defaultValue={user?.preferences?.timezone} data-testid="timezone-select">
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="America/Chicago">Central Time (CT)</option>
                  <option value="America/Denver">Mountain Time (MT)</option>
                  <option value="America/Los_Angeles">Pacific Time (PT)</option>
                  <option value="Europe/London">GMT (London)</option>
                  <option value="Europe/Paris">CET (Paris)</option>
                  <option value="Asia/Tokyo">JST (Tokyo)</option>
                </select>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">This section is coming soon.</p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="card h-fit" data-testid="settings-sidebar">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
                data-testid={`tab-${tab.id}`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-danger-600 hover:bg-danger-50 transition-colors"
              data-testid="logout-button"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 card">{renderTabContent()}</div>
      </div>
    </div>
  );
}
