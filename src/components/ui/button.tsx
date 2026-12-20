'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
        outline: 'border border-input bg-background hover:bg-muted hover:text-foreground',
        ghost: 'hover:bg-muted hover:text-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        accent: 'bg-accent text-accent-foreground hover:bg-accent/90',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

interface Ripple { id: number; x: number; y: number; size: number }

function useRipple() {
  const [ripples, setRipples] = React.useState<Ripple[]>([]);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget.getBoundingClientRect();
    const size = Math.max(el.width, el.height) * 1.2;
    const id = Date.now() + Math.random();
    setRipples((r) => [...r, { id, x: e.clientX - el.left, y: e.clientY - el.top, size }]);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 650);
  };
  const nodes = ripples.map((r) => (
    <span
      key={r.id}
      className="btn-ripple"
      style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }}
    />
  ));
  return { onPointerDown, nodes };
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, onPointerDown, ...props }, ref) => {
    const { onPointerDown: rippleDown, nodes } = useRipple();
    const classes = cn(buttonVariants({ variant, size, className }));
    const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      rippleDown(e);
      onPointerDown?.(e);
    };
    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<Record<string, unknown>>;
      return React.cloneElement(child, {
        className: cn(classes, child.props.className as string | undefined),
        ref,
        onPointerDown: handlePointerDown,
        children: (
          <>
            <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
              {nodes}
            </span>
            {child.props.children as React.ReactNode}
          </>
        ),
        ...props,
      } as Record<string, unknown>);
    }
    return (
      <button className={classes} ref={ref} onPointerDown={handlePointerDown} {...props}>
        <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          {nodes}
        </span>
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
