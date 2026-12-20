import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/shared/logo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <Logo className="mb-8" />
      <p className="font-heading text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 font-heading text-xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">The page you are looking for does not exist or was moved.</p>
      <Button className="mt-6" asChild><Link href="/">Back to homepage</Link></Button>
    </div>
  );
}
