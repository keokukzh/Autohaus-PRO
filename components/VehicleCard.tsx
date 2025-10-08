import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { LightBulbIcon, MegaphoneIcon, ClipboardDocumentListIcon } from './Icon';
import SalesStrategyModal from './SalesStrategyModal';

interface VehicleCardProps {
  vehicle: Vehicle;
  onView: (vehicle: Vehicle) => void;
  onStartCampaign: (vehicle: Vehicle) => void;
  index: number;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onView, onStartCampaign, index }) => {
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
    
    const handleActionClick = (e: React.MouseEvent, action: () => void) => {
        e.stopPropagation();
        action();
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onView(vehicle);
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
                onKeyDown={handleKeyDown}
                aria-label={`Details for ${vehicle.title}`}
            >
                <div className="relative">
                    <img src={vehicle.imageUrl} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-48 object-cover" />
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
                    <p className="text-sm text-text-secondary font-medium">{vehicle.make}</p>
                    <h3 className="text-lg font-bold text-text-primary truncate">{vehicle.title}</h3>
                    <p className="text-2xl font-extrabold text-primary my-2">CHF {vehicle.price.toLocaleString('de-CH')}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-text-secondary mb-4">
                        <InfoItem label="Jahrgang" value={vehicle.year.toString()} />
                        <InfoItem label="Kilometer" value={`${vehicle.mileage.toLocaleString('de-CH')} km`} />
                        <InfoItem label="Treibstoff" value={vehicle.fuelType} />
                        <InfoItem label="Getriebe" value={vehicle.transmission} />
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-200/60 flex space-x-2">
                         <button onClick={(e) => handleActionClick(e, () => onStartCampaign(vehicle))} className="flex-grow justify-center inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-500 hover:bg-blue-600" title="Social Media Kampagne">
                           <MegaphoneIcon className="w-5 h-5" />
                           <span>Kampagne</span>
                        </button>
                        <button onClick={(e) => handleActionClick(e, () => setIsStrategyModalOpen(true))} className="flex-grow justify-center inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90" title="KI-Verkaufsstrategie">
                            <LightBulbIcon className="w-5 h-5" />
                            <span>Strategie</span>
                        </button>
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