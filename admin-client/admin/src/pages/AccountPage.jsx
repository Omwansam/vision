import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, Mail, Shield } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { Alert, Avatar, FormSection, PageHeader } from '@/components/ui/Common'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Label, PasswordInput } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

const MIN_PASSWORD_LENGTH = 8

const emptyForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export default function AccountPage() {
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const mustChange = Boolean(user?.mustChangePassword)

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters`)
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match')
      return
    }
    if (form.newPassword === form.currentPassword) {
      setError('New password must be different from the current password')
      return
    }

    setSubmitting(true)
    try {
      await api.changePassword(form.currentPassword, form.newPassword)
      setForm(emptyForm)
      toast({ message: 'Password updated successfully' })
      await refreshUser()
      if (mustChange) navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="My account" description="Your profile details and sign-in password." />

      {mustChange && (
        <Alert variant="warning" className="mb-6">
          You signed in with a one-time password. Please set a new password before continuing.
        </Alert>
      )}

      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-center gap-4 pt-6">
          <Avatar name={user?.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{user?.name}</p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <Badge variant={user?.role} />
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <FormSection
          title="Change password"
          description={`Enter your current (or one-time) password, then choose a new one of at least ${MIN_PASSWORD_LENGTH} characters.`}
        >
          {error && <Alert className="mb-4">{error}</Alert>}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current password</Label>
              <PasswordInput
                id="currentPassword"
                autoComplete="current-password"
                required
                value={form.currentPassword}
                onChange={update('currentPassword')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New password</Label>
              <PasswordInput
                id="newPassword"
                autoComplete="new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                value={form.newPassword}
                onChange={update('newPassword')}
                placeholder={`Minimum ${MIN_PASSWORD_LENGTH} characters`}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                required
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
              />
            </div>
          </div>
        </FormSection>

        <Button type="submit" disabled={submitting}>
          <KeyRound className="h-4 w-4" />
          {submitting ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </div>
  )
}
