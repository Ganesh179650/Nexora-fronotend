'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileSchema, type ProfileFormValues } from '@/schemas';
import { useAuth } from '@/hooks/use-auth';
import { userApi } from '@/services/api';
import { PageHeader } from '@/components/shared/states';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar } from '@/components/ui/avatar';
import { Select } from '@/components/ui/select';
import { toast } from '@/components/shared/toast';
import { ApiError } from '@/lib/api';

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data: auth } = useAuth();
  const user = auth?.user;

  const prefs = useQuery({ queryKey: ['preferences'], queryFn: userApi.getPreferences });
  const [notifPrefs, setNotifPrefs] = React.useState({ email: true, deadlines: true, taskUpdates: true, projectUpdates: true });

  React.useEffect(() => {
    if (prefs.data?.notifications) setNotifPrefs(prefs.data.notifications);
  }, [prefs.data]);

  const savePrefs = useMutation({
    mutationFn: () => userApi.updatePreferences({ theme: 'dark', notifications: notifPrefs }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['preferences'] }); toast('success', 'Preferences saved'); },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to save preferences'),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', email: user?.email ?? '', currentPassword: '', newPassword: '' },
  });

  const updateProfile = useMutation({
    mutationFn: (values: ProfileFormValues) => userApi.update({
      name: values.name,
      email: values.email,
      ...(values.newPassword ? { currentPassword: values.currentPassword, newPassword: values.newPassword } : {}),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['auth'] });
      reset({ name: user?.name ?? '', email: user?.email ?? '', currentPassword: '', newPassword: '' });
      toast('success', 'Profile updated');
    },
    onError: (e) => toast('error', e instanceof ApiError ? e.message : 'Failed to update profile'),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your profile, appearance and notifications" />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-4">
              <Avatar name={user?.name ?? '?'} className="h-14 w-14 text-lg" />
              <div>
                <p className="font-semibold">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <form onSubmit={handleSubmit((v) => updateProfile.mutate(v))} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" {...register('name')} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="border-t pt-4">
                <p className="mb-3 text-sm font-medium">Change password <span className="font-normal text-muted-foreground">(optional)</span></p>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current password</Label>
                    <Input id="currentPassword" type="password" autoComplete="current-password" {...register('currentPassword')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New password</Label>
                    <Input id="newPassword" type="password" autoComplete="new-password" {...register('newPassword')} />
                    {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
                  </div>
                </div>
              </div>
              <Button type="submit" disabled={isSubmitting || updateProfile.isPending}>
                {isSubmitting || updateProfile.isPending ? 'Saving…' : 'Save profile'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notification preferences</CardTitle>
              <CardDescription>Choose what you want to be notified about</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {([
                ['email', 'Email notifications'],
                ['deadlines', 'Deadline reminders'],
                ['taskUpdates', 'Task status updates'],
                ['projectUpdates', 'Project updates'],
              ] as const).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label htmlFor={`notif-${key}`} className="font-normal">{label}</Label>
                  <Switch
                    id={`notif-${key}`}
                    checked={notifPrefs[key]}
                    onCheckedChange={(v) => setNotifPrefs((p) => ({ ...p, [key]: v }))}
                  />
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => savePrefs.mutate()} disabled={savePrefs.isPending}>
                {savePrefs.isPending ? 'Saving…' : 'Save preferences'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
