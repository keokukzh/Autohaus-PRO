import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { LightBulbIcon, MegaphoneIcon, ClipboardDocumentListIcon } from './Icon';
import SalesStrategyModal from './SalesStrategyModal';

interface VehicleTileProps {
  vehicle: Vehicle;
  onView: (vehicle: Vehicle) => void;
  onStartCampaign: (vehicle: Vehicle) => void;
  index: number;
}

const VehicleTile: React.FC<VehicleTileProps> = ({ vehicle, onView, onStartCampaign, index }) => {
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const openTodosCount = vehicle.todos?.filter(t => !t.completed).length || 0;
  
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
          className="group relative bg-card rounded-lg shadow-sm border border-gray-200/80 overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/50 opacity-0 animate-fade-in-up"
          style={{ animationDelay: `${index * 50}ms` }}
          onClick={() => onView(vehicle)}
          role="button"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          aria-label={`Details for ${vehicle.title}`}
      >
        <div className="relative">
            <img src={vehicle.imageUrl} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-24 object-cover" />
             {openTodosCount > 0 && (
                <div className="absolute top-1 left-1 bg-yellow-400/90 text-white text-xs font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 backdrop-blur-sm">
                    <ClipboardDocumentListIcon className="w-3 h-3" />
                    <span>{openTodosCount}</span>
                </div>
            )}
        </div>
        <div className="p-2 flex flex-col flex-grow">
            <p className="text-xs text-text-secondary font-medium truncate">{vehicle.make}</p>
            <p className="text-sm font-bold text-text-primary truncate">{vehicle.model}</p>
            <p className="text-base font-extrabold text-primary mt-auto">CHF {vehicle.price.toLocaleString('de-CH')}</p>
        </div>
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
              <button 
                onClick={(e) => handleActionClick(e, () => onStartCampaign(vehicle))} 
                className="p-1.5 rounded-full bg-blue-500/80 text-white backdrop-blur-sm hover:bg-blue-600"
                title="Social Media Kampagne"
              >
                  <MegaphoneIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={(e) => handleActionClick(e, () => setIsStrategyModalOpen(true))} 
                className="p-1.5 rounded-full bg-primary/80 text-white backdrop-blur-sm hover:bg-primary"
                title="KI-Verkaufsstrategie"
              >
                  <LightBulbIcon className="w-4 h-4" />
              </button>
          </div>
      </div>
      <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
    </>
  );
};

export default VehicleTile;