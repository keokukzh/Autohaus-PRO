import React, { createContext, useContext, useState } from 'react';
import { cn } from '../../lib/utils';
import { SearchIcon } from '../Icon';

const CommandContext = createContext<{
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
}>({
  searchTerm: '',
  setSearchTerm: () => {},
});

export const Command: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => {
  const [searchTerm, setSearchTerm] = useState('');
  return (
    <CommandContext.Provider value={{ searchTerm, setSearchTerm }}>
      <div className={cn("flex h-full w-full flex-col overflow-hidden rounded-md bg-card text-text-primary", className)}>
        {children}
      </div>
    </CommandContext.Provider>
  );
};

export const CommandInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  const { setSearchTerm } = useContext(CommandContext);
  return (
    <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
      <SearchIcon className="mr-2 h-4 w-4 shrink-0 opacity-50" />
      <input
        {...props}
        onChange={(e) => {
            setSearchTerm(e.target.value)
            if (props.onChange) props.onChange(e);
        }}
        className={cn(
          'flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-text-secondary disabled:cursor-not-allowed disabled:opacity-50',
          props.className
        )}
      />
    </div>
  );
};

export const CommandList: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return <div className="max-h-[300px] overflow-y-auto overflow-x-hidden">{children}</div>
};

export const CommandEmpty: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { searchTerm } = useContext(CommandContext);
    // This is a simplified implementation. A real one would track rendered items.
    // For now, we assume it's shown when there's a search term but no results are rendered by the parent.
    // The parent logic will need to handle showing/hiding this component.
    return <p className="py-6 text-center text-sm">{children}</p>;
};


export const CommandGroup: React.FC<{ children: React.ReactNode, heading?: string }> = ({ children, heading }) => {
    return (
        <div>
            {heading && <div className="px-2 py-1.5 text-xs font-medium text-text-secondary">{heading}</div>}
            {children}
        </div>
    )
};

export const CommandItem: React.FC<{ onSelect: () => void; children: React.ReactNode, className?: string }> = ({ onSelect, children, className }) => {
    return (
        <div
            onClick={onSelect}
            className={cn("relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-secondary aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className)}
        >
            {children}
        </div>
    );
};
