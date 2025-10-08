import React from 'react';
import { cn } from '../../lib/utils';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from './Popover';

const DropdownMenu: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <Popover>{children}</Popover>;
};

// FIX: Added 'asChild' to props to allow wrapping custom trigger components without introducing extra DOM elements. Also cast child to fix cloneElement typing.
const DropdownMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(({ children, asChild, ...props }, ref) => (
  <PopoverTrigger asChild={asChild}>
    {asChild ? React.cloneElement(React.Children.only(children) as React.ReactElement<any>, { ...props, ref }) : <button ref={ref} {...props}>{children}</button>}
  </PopoverTrigger>
));
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

// FIX: Updated DropdownMenuContent to accept and pass down an 'align' prop and other HTML attributes to the underlying PopoverContent.
const DropdownMenuContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { align?: 'start' | 'center' | 'end' }
>(({ className, ...props }, ref) => (
  <PopoverContent
    ref={ref}
    className={cn(
      'w-56 rounded-md border bg-card p-1 text-popover-foreground shadow-md',
      className
    )}
    {...props}
  />
));
DropdownMenuContent.displayName = 'DropdownMenuContent';

const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-secondary focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      inset && 'pl-8',
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = 'DropdownMenuItem';

const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-gray-200/80', className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
};