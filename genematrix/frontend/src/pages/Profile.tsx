import { useState } from 'react'
import { useAuth } from '@/context'
import { Card, CardHeader, CardBody, Button, Input } from '@/components/ui'
import { User, Mail, Building, Calendar, Shield } from 'lucide-react'
import { useToast } from '@/context'

export function Profile() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [institution, setInstitution] = useState('')

  const handleSave = () => {
    addToast('success', 'Profile Updated', 'Your profile changes have been saved.')
    setIsEditing(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Profile</h1>
        <p className="text-text-secondary">Manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold">Personal Information</h2>
            </CardHeader>
            <CardBody className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-bg-tertiary rounded-xl">
                <div className="w-16 h-16 rounded-full bg-accent-purple flex items-center justify-center text-2xl font-bold">
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??'}
                </div>
                <div>
                  <div className="font-semibold text-lg">{user?.name}</div>
                  <div className="text-sm text-text-muted">{user?.email}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    <User className="w-4 h-4 inline mr-1" /> Full Name
                  </label>
                  {isEditing ? (
                    <Input value={name} onChange={(e) => setName(e.target.value)} />
                  ) : (
                    <div className="p-3 bg-bg-tertiary rounded-xl text-sm">{user?.name}</div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    <Mail className="w-4 h-4 inline mr-1" /> Email
                  </label>
                  <div className="p-3 bg-bg-tertiary rounded-xl text-sm">{user?.email}</div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    <Building className="w-4 h-4 inline mr-1" /> Institution
                  </label>
                  {isEditing ? (
                    <Input 
                      value={institution} 
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="University or Organization"
                    />
                  ) : (
                    <div className="p-3 bg-bg-tertiary rounded-xl text-sm text-text-muted">Not set</div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                    <Calendar className="w-4 h-4 inline mr-1" /> Member Since
                  </label>
                  <div className="p-3 bg-bg-tertiary rounded-xl text-sm">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                {isEditing ? (
                  <>
                    <Button onClick={handleSave}>Save Changes</Button>
                    <Button variant="secondary" onClick={() => setIsEditing(false)}>Cancel</Button>
                  </>
                ) : (
                  <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                <Shield className="w-5 h-5" /> Security
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <Button variant="secondary" className="w-full" onClick={() => addToast('info', 'Navigate', 'Go to Settings to change password')}>
                Change Password
              </Button>
              <Button variant="secondary" className="w-full">
                Enable 2FA
              </Button>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold">Account Stats</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Analyses</span>
                <span className="font-mono text-accent-green">4</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Sequences</span>
                <span className="font-mono text-accent-green">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-text-secondary">Hypotheses</span>
                <span className="font-mono text-accent-green">2</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}