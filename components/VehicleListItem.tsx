import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { MoreHorizontalIcon, TrashIcon, PhotoIcon } from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/DropdownMenu';
import { Button } from './ui/Button';

interface VehicleListItemProps {
  vehicle: Vehicle;
  onView: (vehicle: Vehicle) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onStartCampaign: (vehicle: Vehicle) => void;
  index: number;
}

const VehicleListItem: React.FC<VehicleListItemProps> = ({ vehicle, onView, onEdit, onDelete, onStartCampaign, index }) => {
    const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);

    const getStatusChipColor = (status: Vehicle['status']) => {
        switch (status) {
            case 'Verfügbar': return 'bg-green-100 text-green-800';
            case 'Reserviert': return 'bg-yellow-100 text-yellow-800';
            case 'Verkauft': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onView(vehicle);
      }
    };

    return (
        <>
            <div 
                className="bg-card p-3 rounded-lg border border-gray-200/80 grid grid-cols-12 gap-4 items-center transition-shadow hover:shadow-sm cursor-pointer opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => onView(vehicle)}
                role="button"
                tabIndex={0}
                onKeyDown={handleKeyDown}
                aria-label={`Details for ${vehicle.title}`}
            >
                <div className="col-span-1">
                    {vehicle.imageUrls && vehicle.imageUrls.length > 0 ? (
                        <img src={vehicle.imageUrls[0]} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-12 object-cover rounded-md" />
                    ) : (
                        <div className="w-full h-12 bg-secondary flex items-center justify-center rounded-md">
                            <PhotoIcon className="w-6 h-6 text-gray-400" />
                        </div>
                    )}
                </div>
                <div className="col-span-3">
                    <div>
                        <p className="font-bold text-text-primary truncate">{vehicle.title}</p>
                        <p className="text-sm text-text-secondary">{vehicle.make} {vehicle.model}</p>
                    </div>
                </div>
                <div className="col-span-2 text-right">
                    <p className="font-bold text-lg text-primary">CHF {vehicle.price.toLocaleString('de-CH')}</p>
                </div>
                <div className="col-span-1 text-center text-sm text-text-secondary">
                    {vehicle.year}
                </div>
                <div className="col-span-2 text-right text-sm text-text-secondary">
                    {vehicle.mileage.toLocaleString('de-CH')} km
                </div>
                <div className="col-span-2 flex justify-center">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getStatusChipColor(vehicle.status)}`}>
                        {vehicle.status}
                    </span>
                </div>
                <div className="col-span-1 flex justify-end">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0" onClick={e => e.stopPropagation()}>
                                <span className="sr-only">Menü öffnen</span>
                                <MoreHorizontalIcon className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
                            <DropdownMenuItem onSelect={() => onEdit(vehicle)}>Bearbeiten</DropdownMenuItem>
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
            <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
        </>
    );
};

export default VehicleListItem;