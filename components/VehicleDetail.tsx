import React, { useState } from 'react';
import { type Vehicle } from '../types';
import { 
    ArrowLeftIcon, CalendarDaysIcon, GaugeIcon, CogIcon, PaintBrushIcon, MapPinIcon, LightBulbIcon, MegaphoneIcon, TagIcon 
} from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import CampaignGeneratorModal from './CampaignGeneratorModal';
import TodoList from './TodoList';

interface VehicleDetailProps {
  vehicle: Vehicle;
  onClose: () => void;
  onEdit: (vehicle: Vehicle) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
}

const VehicleDetail: React.FC<VehicleDetailProps> = ({ vehicle, onClose, onEdit, onUpdateVehicle }) => {
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);

  const getStatusChipColor = (status: Vehicle['status']) => {
    switch (status) {
        case 'Verfügbar': return 'bg-green-100 text-green-800 border-green-200';
        case 'Reserviert': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'Verkauft': return 'bg-red-100 text-red-800 border-red-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <button onClick={onClose} className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary mb-4 transition-colors">
            <ArrowLeftIcon className="w-5 h-5" />
            Zurück zum Dashboard
          </button>

          <div className="bg-card rounded-2xl shadow-lg border border-gray-200/80 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <img src={vehicle.imageUrl} alt={vehicle.title} className="w-full h-64 lg:h-full object-cover" />
              </div>

              <div className="lg:col-span-2 p-6 flex flex-col">
                <div className="flex-grow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h1 className="text-2xl font-bold text-text-primary">{vehicle.make} {vehicle.model}</h1>
                      <p className="text-sm text-text-secondary">{vehicle.title}</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusChipColor(vehicle.status)}`}>
                        {vehicle.status}
                    </span>
                  </div>
                  
                  <p className="text-4xl font-extrabold text-primary my-4">CHF {vehicle.price.toLocaleString('de-CH')}</p>

                  <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                    <SpecItem icon={<CalendarDaysIcon className="w-5 h-5"/>} label="Jahrgang" value={vehicle.year.toString()} />
                    <SpecItem icon={<GaugeIcon className="w-5 h-5"/>} label="Kilometer" value={`${vehicle.mileage.toLocaleString('de-CH')} km`} />
                    <SpecItem icon={<MapPinIcon className="w-5 h-5"/>} label="1. Inv." value={vehicle.firstRegistration} />
                    <SpecItem icon={<PaintBrushIcon className="w-5 h-5"/>} label="Farbe" value={vehicle.color} />
                    <SpecItem icon={<CogIcon className="w-5 h-5"/>} label="Treibstoff" value={vehicle.fuelType} />
                    <SpecItem icon={<CogIcon className="w-5 h-5"/>} label="Getriebe" value={vehicle.transmission} />
                  </div>
                </div>

                <div className="space-y-2 mt-auto">
                   <button onClick={() => onEdit(vehicle)} className="w-full justify-center inline-flex items-center px-4 py-2.5 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-text-primary bg-white hover:bg-gray-50">
                        Fahrzeug bearbeiten
                    </button>
                    <div className="flex space-x-2">
                        <button onClick={() => setIsCampaignModalOpen(true)} className="w-full justify-center inline-flex items-center gap-2 px-4 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-500 hover:bg-blue-600" title="Social Media Kampagne">
                           <MegaphoneIcon className="w-5 h-5" />
                           <span>Kampagne</span>
                        </button>
                        <button onClick={() => setIsStrategyModalOpen(true)} className="w-full justify-center inline-flex items-center gap-2 px-4 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary/90" title="KI-Verkaufsstrategie">
                            <LightBulbIcon className="w-5 h-5" />
                            <span>Strategie</span>
                        </button>
                    </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 border-t border-gray-200/60">
                <div>
                    <h2 className="text-lg font-semibold text-text-primary mb-3">Beschreibung</h2>
                    <p className="text-text-secondary whitespace-pre-wrap">{vehicle.description}</p>

                    {vehicle.features.length > 0 && (
                        <>
                            <h2 className="text-lg font-semibold text-text-primary mt-6 mb-3">Merkmale</h2>
                            <div className="flex flex-wrap gap-2">
                                {vehicle.features.map((feature, i) => (
                                    <span key={i} className="bg-secondary text-text-secondary text-sm font-medium px-3 py-1.5 rounded-full">
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </>
                    )}
                </div>
                <div>
                    <TodoList vehicle={vehicle} onUpdateVehicle={onUpdateVehicle} />
                </div>
            </div>
          </div>
        </div>
      </div>
      <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
      <CampaignGeneratorModal isOpen={isCampaignModalOpen} onClose={() => setIsCampaignModalOpen(false)} vehicle={vehicle} />
    </>
  );
};

const SpecItem: React.FC<{ icon: React.ReactNode, label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-2">
    <div className="text-text-secondary mt-0.5">{icon}</div>
    <div>
        <p className="font-semibold text-text-primary">{value}</p>
        <p className="text-xs text-text-secondary">{label}</p>
    </div>
  </div>
);

export default VehicleDetail;
