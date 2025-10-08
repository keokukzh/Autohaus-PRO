import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface PopoverContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const PopoverContext = createContext<PopoverContextType | undefined>(undefined);

const usePopover = () => {
  const context = useContext(PopoverContext);
  if (!context) {
    throw new Error('usePopover must be used within a Popover provider');
  }
  return context;
};

export const Popover: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div className="relative">{children}</div>
    </PopoverContext.Provider>
  );
};

export const PopoverTrigger: React.FC<{ children: React.ReactNode; asChild?: boolean }> = ({ children, asChild }) => {
  const { open, setOpen } = usePopover();
  const child = React.Children.only(children) as React.ReactElement<any>;

  const triggerProps = {
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      setOpen(!open);
      if (child.props.onClick) {
        child.props.onClick(e);
      }
    },
    'aria-expanded': open,
    'aria-haspopup': 'dialog' as const,
  };

  if (asChild) {
    return React.cloneElement(child, triggerProps);
  }

  return <div {...triggerProps}>{children}</div>;
};

export const PopoverContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { align?: 'start' | 'center' | 'end' }>(
    ({ children, className, align = 'center', ...props }, ref) => {
        const { open, setOpen } = usePopover();
        const popoverRef = useRef<HTMLDivElement>(null);
        
        // This allows parent to get a ref to the div.
        React.useImperativeHandle(ref, () => popoverRef.current!, []);

        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
            };
            if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            }
            return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            };
        }, [open, setOpen]);

        if (!open) return null;
        
        const alignClasses = {
            start: 'left-0',
            center: 'left-1/2 -translate-x-1/2',
            end: 'right-0'
        };

        return (
            <div
            ref={popoverRef}
            className={cn(
                'absolute z-50 w-full mt-1 bg-card rounded-md shadow-lg border p-1 animate-fade-in-fast',
                alignClasses[align],
                className
            )}
            style={{ top: '100%' }}
            {...props}
            >
            {children}
            </div>
        );
    }
);
PopoverContent.displayName = 'PopoverContent';