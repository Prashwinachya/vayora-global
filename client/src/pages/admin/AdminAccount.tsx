import { useState } from 'react';
import { Icon } from '../../components/common/Icon';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/form';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiError, api } from '../../lib/api';
import { formatDateTime, initials } from '../../lib/utils';

export default function AdminAccount() {
  const { admin } = useAuth();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
  };

  const submit = async () => {
    const next: Record<string, string> = {};
    if (!currentPassword) next.currentPassword = 'Enter your current password';
    if (newPassword.length < 10) next.newPassword = 'Use at least 10 characters';
    else if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword))
      next.newPassword = 'Include at least one letter and one number';
    else if (currentPassword && newPassword === currentPassword)
      next.newPassword = 'Choose a password different from your current one';
    if (confirmPassword !== newPassword) next.confirmPassword = 'Passwords do not match';

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword }, true);
      toast.success('Password updated', 'Use your new password next time you sign in.');
      reset();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.fields) setErrors(caught.fields);
        toast.error('Could not update password', caught.message);
      } else {
        toast.error('Could not update password', 'Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const strength = (() => {
    if (!newPassword) return null;
    let score = 0;
    if (newPassword.length >= 10) score += 1;
    if (/[A-Za-z]/.test(newPassword)) score += 1;
    if (/[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return Math.min(score, 4);
  })();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      {/* Profile */}
      <section className="border border-navy-900/10 bg-white">
        <header className="border-b border-navy-900/10 px-6 py-5">
          <h2 className="font-serif text-[20px] leading-tight text-navy-900">Administrator</h2>
          <p className="mt-1 text-[12px] text-navy-900/50">Your account details.</p>
        </header>

        <div className="flex items-center gap-4 px-6 py-6">
          <span className="flex h-14 w-14 items-center justify-center border border-gold-500/40 bg-gold-500/10 font-serif text-[20px] text-gold-700">
            {initials(admin?.name ?? 'VG')}
          </span>
          <div className="min-w-0">
            <p className="font-serif text-[20px] leading-tight text-navy-900">{admin?.name}</p>
            <p className="truncate text-[12.5px] text-navy-900/55">{admin?.email}</p>
          </div>
        </div>

        <dl className="divide-y divide-navy-900/8 border-t border-navy-900/8">
          <div className="flex items-center justify-between px-6 py-3.5">
            <dt className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-navy-900/45">Role</dt>
            <dd>
              <Badge tone="gold">{admin?.role ?? 'ADMIN'}</Badge>
            </dd>
          </div>
          <div className="flex items-center justify-between px-6 py-3.5">
            <dt className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-navy-900/45">Last sign-in</dt>
            <dd className="text-[12.5px] text-navy-900">
              {admin?.lastLoginAt ? formatDateTime(admin.lastLoginAt) : '—'}
            </dd>
          </div>
          <div className="flex items-center justify-between px-6 py-3.5">
            <dt className="font-sans text-[10.5px] uppercase tracking-[0.14em] text-navy-900/45">Account created</dt>
            <dd className="text-[12.5px] text-navy-900">{admin?.createdAt ? formatDateTime(admin.createdAt) : '—'}</dd>
          </div>
        </dl>

        <div className="border-t border-navy-900/8 px-6 py-5">
          <div className="flex items-start gap-3 border border-navy-900/10 bg-ivory-100 px-4 py-3">
            <Icon name="ShieldCheck" className="mt-0.5 h-4 w-4 shrink-0 text-navy-900/50" />
            <p className="text-[11.5px] leading-relaxed text-navy-900/60">
              Sessions are protected with a signed token. Changing your password does not sign you out.
            </p>
          </div>
        </div>
      </section>

      {/* Password */}
      <section className="border border-navy-900/10 bg-white">
        <header className="border-b border-navy-900/10 px-6 py-5">
          <h2 className="font-serif text-[20px] leading-tight text-navy-900">Change password</h2>
          <p className="mt-1 text-[12px] text-navy-900/50">
            Use at least 10 characters with one letter and one number.
          </p>
        </header>

        <div className="space-y-5 px-6 py-6">
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            error={errors.currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            error={errors.newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          {strength !== null ? (
            <div className="flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1 flex-1 rounded-full ${
                      index < strength
                        ? strength >= 3
                          ? 'bg-emerald-700/70'
                          : 'bg-gold-500'
                        : 'bg-navy-900/10'
                    }`}
                  />
                ))}
              </div>
              <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-navy-900/45">
                {['Weak', 'Fair', 'Good', 'Strong'][Math.max(0, strength - 1)] ?? 'Weak'}
              </span>
            </div>
          ) : null}
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            error={errors.confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          <div className="flex items-center justify-end gap-3 border-t border-navy-900/8 pt-5">
            <Button variant="ghost" onClick={reset} disabled={saving} sheen={false}>
              Clear
            </Button>
            <Button
              variant="primary"
              onClick={submit}
              loading={saving}
              iconLeft={<Icon name="ShieldCheck" className="h-4 w-4" />}
            >
              Update password
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
