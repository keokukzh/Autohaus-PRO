
import React, { useState } from 'react';
import { useAppContext } from './context/AppContext';
import StatsCard from './components/StatsCard';
import { StatsCardSkeleton, VehicleCardSkeleton, VehicleTileSkeleton, VehicleListItemSkeleton, AnalyticsPreviewSkeleton } from './components/SkeletonLoader';
import FilterControls from './components/FilterControls';
import VehicleCard from './components/VehicleCard';
import VehicleTile from './components/VehicleTile';
import VehicleListItem from './components/VehicleListItem';
import CampaignGeneratorModal from './components/CampaignGeneratorModal';
import { type Vehicle } from './types';
import { ListIcon, GridIcon, TableIcon, TileIcon, TagIcon, CheckCircleIcon, FolderArrowDownIcon } from './components/Icon'; 
import AnalyticsModal from './components/AnalyticsModal';
import AnalyticsPreview from './components/AnalyticsPreview';

interface DashboardProps {
    onViewVehicle: (vehicle: Vehicle) => void;
    onOpenFolderImport: () => void;
}

const ViewModeToggle: React.FC<{ viewMode: string, setViewMode: (mode: 'grid' | 'tile' | 'list') => void }> = ({ viewMode, setViewMode }) => {
    return (
        <div className="flex items-center bg-secondary rounded-lg p-1 space-x-1">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-card shadow-sm text-primary' : 'text-text-secondary hover:bg-gray-300/50'}`}><GridIcon className="w-5 h-5" /></button>
            <button onClick={() => setViewMode('tile')} className={`p-2 rounded-md transition-colors ${viewMode === 'tile' ? 'bg-card shadow-sm text-primary' : 'text-text-secondary hover:bg-gray-300/50'}`}><TileIcon className="w-5 h-5" /></button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-card shadow-sm text-primary' : 'text-text-secondary hover:bg-gray-300/50'}`}><ListIcon className="w-5 h-5" /></button>
        </div>
    );
};

const Dashboard: React.FC<DashboardProps> = ({ onViewVehicle, onOpenFolderImport }) => {
    const { isLoading, filteredVehicles, stats } = useAppContext();
    const [viewMode, setViewMode] = useState<'grid' | 'tile' | 'list'>('grid');
    const [campaignVehicle, setCampaignVehicle] = useState<Vehicle | null>(null);
    const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

    const renderVehicles = () => {
        if (filteredVehicles.length === 0) {
            return (
                <div className="text-center py-16 bg-card rounded-xl border border-gray-200/80">
                    <h3 className="text-lg font-medium text-text-primary">Keine Fahrzeuge gefunden</h3>
                    <p className="mt-1 text-sm text-text-secondary">Passen Sie Ihre Filter an oder fügen Sie ein neues Fahrzeug hinzu.</p>
                </div>
            );
        }

        const vehicleProps = {
            onView: onViewVehicle,
            onStartCampaign: setCampaignVehicle,
        };

        switch (viewMode) {
            case 'tile':
                return (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                        {filteredVehicles.map((vehicle, index) => (
                            <VehicleTile key={vehicle.id} vehicle={vehicle} index={index} {...vehicleProps} />
                        ))}
                    </div>
                );
            case 'list':
                 return (
                    <div className="space-y-3">
                        {filteredVehicles.map((vehicle, index) => (
                           <VehicleListItem key={vehicle.id} vehicle={vehicle} index={index} {...vehicleProps} />
                        ))}
                    </div>
                );
            case 'grid':
            default:
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredVehicles.map((vehicle, index) => (
                            <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} {...vehicleProps} />
                        ))}
                    </div>
                );
        }
    };
    
    const renderSkeletons = () => {
        const skeletonMap = {
            grid: VehicleCardSkeleton,
            tile: VehicleTileSkeleton,
            list: VehicleListItemSkeleton
        };
        const SkeletonComponent = skeletonMap[viewMode];
        const count = viewMode === 'list' ? 6 : (viewMode === 'tile' ? 12 : 4);
        
        const gridClasses = {
            grid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6",
            tile: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4",
            list: "space-y-3"
        };
        
        return (
            <div className={gridClasses[viewMode]}>
                {Array.from({ length: count }).map((_, i) => <SkeletonComponent key={i} />)}
            </div>
        );
    };

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {isLoading ? (
                            <>
                               <StatsCardSkeleton />
                               <StatsCardSkeleton />
                               <StatsCardSkeleton />
                               <StatsCardSkeleton />
                            </>
                        ) : (
                            <>
                                <StatsCard title="Gesamtwert" value={`CHF ${stats.totalValue.toLocaleString('de-CH')}`} icon={<TableIcon className="w-6 h-6" />} color="#3b82f6" />
                                <StatsCard title="Fahrzeuge im Bestand" value={stats.totalVehicles.toString()} icon={<GridIcon className="w-6 h-6" />} color="#10b981" />
                                <StatsCard title="Durchschnittspreis" value={`CHF ${stats.averagePrice.toLocaleString('de-CH')}`} icon={<TagIcon className="w-6 h-6" />} color="#f97316" />
                                <StatsCard title="Verkauft (Monat)" value={stats.soldThisMonth.toString()} icon={<CheckCircleIcon className="w-6 h-6" />} color="#ef4444" />
                            </>
                        )}
                    </div>

                    <div className="mb-8">
                        {isLoading ? <AnalyticsPreviewSkeleton /> : <AnalyticsPreview onOpen={() => setIsAnalyticsModalOpen(true)} />}
                    </div>

                    <FilterControls />
                    
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-text-primary">Fahrzeugbestand</h2>
                        <div className="flex items-center gap-2">
                             <button 
                                onClick={onOpenFolderImport}
                                className="flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-primary bg-secondary px-3 py-2 rounded-lg transition-colors"
                            >
                                <FolderArrowDownIcon className="w-5 h-5"/>
                                <span className="hidden sm:inline">Aus Ordner importieren</span>
                            </button>
                            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
                        </div>
                    </div>
                    
                    {isLoading ? renderSkeletons() : renderVehicles()}
                </div>
            </div>
            <CampaignGeneratorModal 
                isOpen={!!campaignVehicle}
                onClose={() => setCampaignVehicle(null)}
                vehicle={campaignVehicle}
            />
            <AnalyticsModal 
                isOpen={isAnalyticsModalOpen}
                onClose={() => setIsAnalyticsModalOpen(false)}
            />
        </>
    );
};

export default Dashboard;
