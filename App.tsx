import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './Dashboard';
import PriceCheck from './PriceCheck';
import VehiclePurchase from './VehiclePurchase';
import AddVehicleModal from './components/AddVehicleModal';
import { AppContextProvider, useAppContext } from './context/AppContext';
import ErrorBoundary from './components/ErrorBoundary';
import { type Vehicle } from './types';
import AnimatedLogoBackground from './components/AnimatedLogoBackground';
import SettingsModal from './components/SettingsModal';
import VehicleDetail from './components/VehicleDetail';
import { ToastProvider } from './components/ToastProvider';
import FolderImportModal from './components/FolderImportModal';

type Page = 'dashboard' | 'price-check' | 'buy';

const MainApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isFolderImportModalOpen, setIsFolderImportModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<Vehicle | null>(null);
  const { updateVehicle } = useAppContext();

  const handleAddVehicleClick = () => {
    setEditingVehicle(null);
    setIsAddModalOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsAddModalOpen(true);
  };
  
  const handleCloseAddModal = () => {
      setIsAddModalOpen(false);
      setEditingVehicle(null);
  };
  
  const handleViewVehicle = (vehicle: Vehicle) => {
      setViewingVehicle(vehicle);
  }
  
  const handleCloseDetailView = () => {
      setViewingVehicle(null);
  }

  const renderPage = () => {
    if (viewingVehicle) {
        return <VehicleDetail 
                    vehicle={viewingVehicle} 
                    onClose={handleCloseDetailView} 
                    onEdit={handleEditVehicle}
                    onUpdateVehicle={updateVehicle}
                />
    }
      
    switch (currentPage) {
      case 'price-check':
        return <PriceCheck />;
      case 'buy':
        return <VehiclePurchase />;
      case 'dashboard':
      default:
        return <Dashboard onViewVehicle={handleViewVehicle} onOpenFolderImport={() => setIsFolderImportModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans antialiased">
        <AnimatedLogoBackground />
        <div className="relative z-10">
            <Header
                onAddVehicleClick={handleAddVehicleClick}
                onNavigate={setCurrentPage}
                currentPage={currentPage}
                onOpenSettings={() => setIsSettingsModalOpen(true)}
            />
            <main>
               <div key={currentPage + (viewingVehicle?.id || '')} className="animate-fade-in-fast">
                  {renderPage()}
               </div>
            </main>
            <AddVehicleModal
                isOpen={isAddModalOpen}
                onClose={handleCloseAddModal}
                vehicleToEdit={editingVehicle}
            />
            <SettingsModal 
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
            />
            <FolderImportModal
                isOpen={isFolderImportModalOpen}
                onClose={() => setIsFolderImportModalOpen(false)}
            />
        </div>
    </div>
  );
}


const App: React.FC = () => {
  return (
    <AppContextProvider>
      <ToastProvider>
        <ErrorBoundary>
          <MainApp />
        </ErrorBoundary>
       </ToastProvider>
    </AppContextProvider>
  );
};

export default App;
