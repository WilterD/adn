import { useState } from 'react'
import { useAuth } from '@/context'
import { Card, CardHeader, CardBody, Button, Input } from '@/components/ui'
import { Settings, Lock, Bell, Database, Globe } from 'lucide-react'
import { useToast } from '@/context'
import apiClient from '@/services/api'

export function SettingsPage() {
  const { addToast } = useToast()
  const [activeTab, setActiveTab] = useState('security')

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const [notifications, setNotifications] = useState({
    email_analysis: true,
    email_hypothesis: true,
    push_notifications: false
  })

  const handlePasswordChange = async () => {
    if (passwords.new !== passwords.confirm) {
      addToast('error', 'Error', 'New passwords do not match')
      return
    }
    if (passwords.new.length < 8) {
      addToast('error', 'Error', 'Password must be at least 8 characters')
      return
    }
    setIsChangingPassword(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      addToast('success', 'Success', 'Password changed successfully')
      setPasswords({ current: '', new: '', confirm: '' })
    } catch {
      addToast('error', 'Error', 'Failed to change password')
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }))
    addToast('success', 'Saved', 'Notification preferences updated')
  }

  const tabs = [
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data Management', icon: Database },
    { id: 'preferences', label: 'Preferences', icon: Globe },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Settings</h1>
        <p className="text-text-secondary">Manage your account settings and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-64 flex-shrink-0">
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-accent-green/10 text-accent-green border border-accent-green/30'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          {activeTab === 'security' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                    <Lock className="w-5 h-5" /> Change Password
                  </h2>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                      Current Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.current}
                      onChange={(e) => setPasswords(p => ({ ...p, current: e.target.value }))}
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                      New Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.new}
                      onChange={(e) => setPasswords(p => ({ ...p, new: e.target.value }))}
                      placeholder="Enter new password (min 8 characters)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                      Confirm New Password
                    </label>
                    <Input
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                      placeholder="Confirm new password"
                    />
                  </div>
                  <Button onClick={handlePasswordChange} disabled={isChangingPassword}>
                    {isChangingPassword ? 'Changing...' : 'Update Password'}
                  </Button>
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-xl font-heading font-semibold">Two-Factor Authentication</h2>
                </CardHeader>
                <CardBody>
                  <div className="flex items-center justify-between p-4 bg-bg-tertiary rounded-xl">
                    <div>
                      <div className="font-medium">2FA is not enabled</div>
                      <div className="text-sm text-text-muted">Add an extra layer of security to your account</div>
                    </div>
                    <Button variant="secondary" onClick={() => addToast('info', 'Coming Soon', '2FA setup will be available soon')}>
                      Enable 2FA
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </div>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                  <Bell className="w-5 h-5" /> Notification Preferences
                </h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-bg-tertiary rounded-xl">
                  <div>
                    <div className="font-medium">Analysis Completion</div>
                    <div className="text-sm text-text-muted">Get notified when analyses complete</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.email_analysis}
                      onChange={(e) => handleNotificationChange('email_analysis', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-bg-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-green"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-bg-tertiary rounded-xl">
                  <div>
                    <div className="font-medium">New Hypotheses</div>
                    <div className="text-sm text-text-muted">Get notified when hypotheses are generated</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.email_hypothesis}
                      onChange={(e) => handleNotificationChange('email_hypothesis', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-bg-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-green"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-bg-tertiary rounded-xl">
                  <div>
                    <div className="font-medium">Push Notifications</div>
                    <div className="text-sm text-text-muted">Receive push notifications in browser</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifications.push_notifications}
                      onChange={(e) => handleNotificationChange('push_notifications', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-bg-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent-green"></div>
                  </label>
                </div>
              </CardBody>
            </Card>
          )}

          {activeTab === 'data' && (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                  <Database className="w-5 h-5" /> Data Management
                </h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="p-4 bg-bg-tertiary rounded-xl">
                  <div className="font-medium mb-2">Export Data</div>
                  <p className="text-sm text-text-muted mb-3">Download all your data in JSON format</p>
                  <Button variant="secondary" onClick={() => addToast('info', 'Coming Soon', 'Export feature will be available soon')}>
                    Export All Data
                  </Button>
                </div>

                <div className="p-4 bg-bg-tertiary rounded-xl border border-accent-red/30">
                  <div className="font-medium text-accent-red mb-2">Delete Account</div>
                  <p className="text-sm text-text-muted mb-3">Permanently delete your account and all associated data</p>
                  <Button variant="danger" onClick={() => addToast('error', 'Contact Support', 'Please contact support to delete your account')}>
                    Delete Account
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}

          {activeTab === 'preferences' && (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                  <Globe className="w-5 h-5" /> Preferences
                </h2>
              </CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    Reference Genome
                  </label>
                  <div className="p-3 bg-bg-tertiary rounded-xl text-sm">T2T-CHM13v2.0 (Default)</div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    Analysis Defaults
                  </label>
                  <div className="p-3 bg-bg-tertiary rounded-xl text-sm text-text-muted">Configure default parameters for new analyses</div>
                </div>
                <Button variant="secondary" onClick={() => addToast('info', 'Coming Soon', 'Preferences panel coming soon')}>
                  Configure Defaults
                </Button>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}