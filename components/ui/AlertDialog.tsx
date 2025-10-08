import React from 'react';
import { cn } from '../../lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from './Dialog';
import { Button, ButtonProps } from './Button';

const AlertDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}> = ({ open, onOpenChange, children }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    {children}
  </Dialog>
);

// FIX: Cast child to React.ReactElement<any> to resolve errors related to passing a ref via cloneElement.
const AlertDialogTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
    ({ children, ...props }, ref) => {
      const child = React.Children.only(children) as React.ReactElement<any>;
      return React.cloneElement(child, { ...props, ref });
    }
);
AlertDialogTrigger.displayName = 'AlertDialogTrigger';

const AlertDialogContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <DialogContent className={cn("sm:max-w-[425px]", className)} {...props} />
);

const AlertDialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => (
  <DialogHeader {...props} />
);

const AlertDialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = (props) => (
  <DialogFooter {...props} />
);

const AlertDialogTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = (props) => (
  <DialogTitle {...props} />
);

const AlertDialogDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = (props) => (
  <DialogDescription {...props} />
);

const AlertDialogAction = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ ...props }, ref) => <Button ref={ref} {...props} />
);
AlertDialogAction.displayName = 'AlertDialogAction';

const AlertDialogCancel = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'outline', ...props }, ref) => (
    <DialogClose asChild>
      <Button ref={ref} variant={variant} {...props} />
    </DialogClose>
  )
);
AlertDialogCancel.displayName = 'AlertDialogCancel';

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};