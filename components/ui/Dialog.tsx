import React from 'react';
import { cn } from '../../lib/utils';
import { XMarkIcon } from '../Icon';

const DialogContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({
  open: false,
  setOpen: () => {},
});

export const useDialog = () => {
  const context = React.useContext(DialogContext);
  if (context === undefined) {
    throw new Error('useDialog must be used within a Dialog provider');
  }
  return context;
};

const Dialog: React.FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}> = ({ open: controlledOpen, onOpenChange, children }) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const setOpen = onOpenChange !== undefined ? onOpenChange : setUncontrolledOpen;

  return (
    <DialogContext.Provider value={{ open, setOpen }}>
      {children}
    </DialogContext.Provider>
  );
};


// FIX: Re-implemented to correctly handle `asChild` prop and combine `onClick` handlers, resolving type errors and logical flaws.
const DialogTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }
>(({ children, asChild, ...props }, ref) => {
  const { setOpen } = useDialog();

  const handleClick = (e: React.MouseEvent) => {
    // Propagate onClick from props if it exists.
    // The `as any` cast is a pragmatic solution to the type mismatch inherent in the `asChild` pattern
    // where the trigger can be any element, but the component's props are typed for a button.
    props.onClick?.(e as any);
    setOpen(true);
  };

  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement<any>;
    return React.cloneElement(child, {
      ...props,
      ref,
      // Compose the child's onClick with our own.
      onClick: (e: React.MouseEvent) => {
        if (child.props.onClick) {
          child.props.onClick(e);
        }
        handleClick(e);
      },
    });
  }

  return (
    <button {...props} ref={ref} onClick={handleClick}>
      {children}
    </button>
  );
});
DialogTrigger.displayName = 'DialogTrigger';


const DialogOverlay: React.FC = () => {
    const { setOpen } = useDialog();
    return (
        <div 
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in-fast"
        />
    )
};

const DialogContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { open } = useDialog();
  if (!open) return null;

  return (
    <>
      <DialogOverlay />
      <div
        ref={ref}
        className={cn(
          "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-card p-6 shadow-lg duration-200 animate-scale-up-fast",
          "rounded-2xl",
          className
        )}
        {...props}
      >
        {children}
        <DialogClose asChild>
          <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <XMarkIcon className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </button>
        </DialogClose>
      </div>
    </>
  );
});
DialogContent.displayName = 'DialogContent';

const DialogHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)}
    {...props}
  />
);
DialogHeader.displayName = 'DialogHeader';

const DialogFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className)}
    {...props}
  />
);
DialogFooter.displayName = 'DialogFooter';


const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("text-xl font-bold leading-none tracking-tight text-text-primary", className)}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-text-secondary", className)}
    {...props}
  />
));
DialogDescription.displayName = 'DialogDescription';

const DialogClose: React.FC<{ children: React.ReactNode, asChild?: boolean }> = ({ children, asChild }) => {
  const { setOpen } = useDialog();
  const child = React.Children.only(children) as React.ReactElement<any>;
  
  const closeProps = { onClick: () => setOpen(false) };

  if (asChild) {
    return React.cloneElement(child, closeProps);
  }

  return <div {...closeProps}>{children}</div>;
}


export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
};