import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { LightBulbIcon, MegaphoneIcon, ClipboardDocumentListIcon, MoreHorizontalIcon, TrashIcon, PhotoIcon } from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/DropdownMenu';
import { Button } from './ui/Button';

interface VehicleCardProps {
  vehicle: Vehicle;
  onView: (vehicle: Vehicle) => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onStartCampaign: (vehicle: Vehicle) => void;
  index: number;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onView, onEdit, onDelete, onStartCampaign, index }) => {
    const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
    
    const openTodosCount = vehicle.todos?.filter(t => !t.completed).length || 0;

    const getStatusChipColor = (status: Vehicle['status']) => {
        switch (status) {
            case 'Verfügbar': return 'bg-green-100 text-green-800';
            case 'Reserviert': return 'bg-yellow-100 text-yellow-800';
            case 'Verkauft': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <div 
                className="bg-card rounded-xl shadow-sm border border-gray-200/80 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => onView(vehicle)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onView(vehicle)}
                aria-label={`Details for ${vehicle.title}`}
            >
                <div className="relative">
                    {vehicle.imageUrls && vehicle.imageUrls.length > 0 ? (
                        <img src={vehicle.imageUrls[0]} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-48 object-cover" />
                    ) : (
                        <div className="w-full h-48 bg-secondary flex items-center justify-center">
                            <PhotoIcon className="w-16 h-16 text-gray-400" />
                        </div>
                    )}
                    <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full ${getStatusChipColor(vehicle.status)}`}>
                        {vehicle.status}
                    </span>
                     {openTodosCount > 0 && (
                        <div className="absolute top-3 left-3 bg-yellow-400/90 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-sm">
                            <ClipboardDocumentListIcon className="w-4 h-4" />
                            <span>{openTodosCount}</span>
                        </div>
                    )}
                </div>
                <div className="p-5 flex flex-col flex-grow">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm text-text-secondary font-medium">{vehicle.make}</p>
                            <h3 className="text-lg font-bold text-text-primary truncate">{vehicle.title}</h3>
                        </div>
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
                    <p className="text-2xl font-extrabold text-primary my-2">CHF {vehicle.price.toLocaleString('de-CH')}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-text-secondary mt-auto">
                        <InfoItem label="Jahrgang" value={vehicle.year.toString()} />
                        <InfoItem label="Kilometer" value={`${vehicle.mileage.toLocaleString('de-CH')} km`} />
                        <InfoItem label="Treibstoff" value={vehicle.fuelType} />
                        <InfoItem label="Getriebe" value={vehicle.transmission} />
                    </div>
                </div>
            </div>
            <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
        </>
    );
};

const InfoItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between">
    <span className="font-medium">{label}:</span>
    <span className="text-right">{value}</span>
  </div>
);

export default VehicleCard;