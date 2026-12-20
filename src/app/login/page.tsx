'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@/schemas';
import { useLogin } from '@/hooks/use-auth';
import { ApiError } from '@/lib/api';
import { Logo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3, FolderKanban, ListChecks, Bot } from 'lucide-react';

function BrandPanel() {
  return (
    <div className="brand-gradient relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
      <Logo className="relative [&>span:last-child]:text-white" />
      <div className="relative">
        <h2 className="font-heading text-3xl font-bold leading-tight">
          Your projects,<br />beautifully organized.
        </h2>
        <p className="mt-4 max-w-sm text-primary-foreground/80">
          Track work, measure progress and get insights — all in one premium workspace.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-4">
          {[
            { icon: FolderKanban, label: 'Projects' },
            { icon: ListChecks, label: 'Tasks' },
            { icon: BarChart3, label: 'Analytics' },
            { icon: Bot, label: 'Assistant' },
          ].map((f) => (
            <div key={f.label} className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <f.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{f.label}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="relative text-xs text-primary-foreground/60">© {new Date().getFullYear()} NEXORA AI</p>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      await login.mutateAsync(values);
      router.push('/dashboard');
      router.refresh();
    } catch (e) {
      setServerError(e instanceof ApiError ? e.message : 'Login failed. Please try again.');
    }
  };

  const loading = isSubmitting || login.isPending;

  return (
    <div className="flex min-h-screen bg-background">
      <BrandPanel />
      <div className="aurora flex flex-1 items-center justify-center p-6">
        <Card className="w-full max-w-md border-0 shadow-none sm:border sm:shadow-card">
          <CardContent className="p-8">
            <div className="mb-8 lg:hidden"><Logo /></div>
            <h1 className="font-heading text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to your NEXORA workspace</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive" role="alert">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                </div>
                <div className="relative">
                  <Input
                    id="password" type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password" placeholder="••••••••" className="pr-16"
                    {...register('password')}
                  />
                  <button
                    type="button" onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive" role="alert">{errors.password.message}</p>}
              </div>

              {serverError && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
                  {serverError}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                    Signing in…
                  </span>
                ) : 'Sign In'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">Create one</Link>
            </p>
            <p className="mt-4 rounded-lg bg-muted/60 px-4 py-2.5 text-center text-xs text-muted-foreground">
              Demo tip: run <code className="font-mono">npm run seed</code> in <code className="font-mono">backend/</code> for a demo account.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
