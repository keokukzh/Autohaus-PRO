import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { MoreHorizontalIcon, TrashIcon, PhotoIcon } from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/DropdownMenu';
import { Button } from './ui/Button';

interface VehicleTileProps {
  vehicle: Vehicle;
  onView: (vehicle: Vehicle) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onStartCampaign: (vehicle: Vehicle) => void;
  index: number;
}

const VehicleTile: React.FC<VehicleTileProps> = ({ vehicle, onView, onEdit, onDelete, onStartCampaign, index }) => {
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onView(vehicle);
    }
  };

  return (
    <>
      <div 
          className="group relative bg-card rounded-lg shadow-sm border border-gray-200/80 overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/50 opacity-0 animate-fade-in-up"
          style={{ animationDelay: `${index * 50}ms` }}
          onClick={() => onView(vehicle)}
          role="button"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label={`Details for ${vehicle.title}`}
      >
        <div className="relative">
            {vehicle.imageUrls && vehicle.imageUrls.length > 0 ? (
                <img src={vehicle.imageUrls[0]} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-24 object-cover" />
            ) : (
                 <div className="w-full h-24 bg-secondary flex items-center justify-center">
                    <PhotoIcon className="w-10 h-10 text-gray-400" />
                </div>
            )}
             <div className="absolute top-1 right-1">
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="secondary" size="sm" className="h-7 w-7 p-0 bg-black/40 text-white backdrop-blur-sm border-none hover:bg-black/60" onClick={e => e.stopPropagation()}>
                            <span className="sr-only">Menü öffnen</span>
                            <MoreHorizontalIcon className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
                        <DropdownMenuItem onSelect={() => onView(vehicle)}>Details anzeigen</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onEdit(vehicle)}>Bearbeiten</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => onStartCampaign(vehicle)}>Kampagne starten</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setIsStrategyModalOpen(true)}>Strategie anzeigen</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600" onSelect={() => onDelete(vehicle)}>
                            <TrashIcon className="mr-2 h-4 w-4" />
                            Löschen
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
             </div>
        </div>
        <div className="p-2 flex flex-col flex-grow">
            <p className="text-xs text-text-secondary font-medium truncate">{vehicle.make}</p>
            <p className="text-sm font-bold text-text-primary truncate">{vehicle.model}</p>
            <p className="text-base font-extrabold text-primary mt-auto">CHF {vehicle.price.toLocaleString('de-CH')}</p>
        </div>
      </div>
      <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
    </>
  );
};

export default VehicleTile;