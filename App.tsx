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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './components/ui/AlertDialog';
import { useToast } from './components/ToastProvider';
import { Dialog } from './components/ui/Dialog';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import Inbox from './Inbox';

type Page = 'dashboard' | 'price-check' | 'buy' | 'analytics' | 'inbox';

const MainApp: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isFolderImportModalOpen, setIsFolderImportModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const { updateVehicle, deleteVehicle } = useAppContext();
  const { addToast } = useToast();

  const handleAddVehicleClick = () => {
      setEditingVehicle(null);
      setIsAddModalOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsAddModalOpen(true);
  };
  
  const handleViewVehicle = (vehicle: Vehicle) => {
      setViewingVehicle(vehicle);
  }
  
  const handleCloseDetailView = () => {
      setViewingVehicle(null);
  }
  
  const handleDeleteRequest = (vehicle: Vehicle) => {
      setDeletingVehicle(vehicle);
  };

  const confirmDelete = () => {
      if (deletingVehicle) {
          deleteVehicle(deletingVehicle.id);
          addToast(`Fahrzeug "${deletingVehicle.title}" wurde gelöscht.`, 'success');
          setDeletingVehicle(null);
          if(viewingVehicle?.id === deletingVehicle.id) {
            setViewingVehicle(null);
          }
      }
  };
  
  const handleModalOpenChange = (open: boolean) => {
      setIsAddModalOpen(open);
      if (!open) {
          setEditingVehicle(null);
      }
  };

  const renderPage = () => {
    if (viewingVehicle) {
        return <VehicleDetail 
                    vehicle={viewingVehicle} 
                    onClose={handleCloseDetailView} 
                    onEdit={handleEditVehicle}
                    onUpdateVehicle={updateVehicle}
                    onDelete={handleDeleteRequest}
                />
    }
      
    switch (currentPage) {
      case 'price-check':
        return <PriceCheck />;
      case 'buy':
        return <VehiclePurchase />;
      case 'analytics':
        return <AnalyticsDashboard onNavigateBack={() => setCurrentPage('dashboard')} />;
      case 'inbox':
        return <Inbox />;
      case 'dashboard':
      default:
        return <Dashboard 
                  onViewVehicle={handleViewVehicle} 
                  onOpenFolderImport={() => setIsFolderImportModalOpen(true)} 
                  onEditVehicle={handleEditVehicle}
                  onDeleteVehicle={handleDeleteRequest}
                  onNavigateToAnalytics={() => setCurrentPage('analytics')}
                />;
    }
  };

  return (
      <div className="min-h-screen bg-background text-text-primary font-sans antialiased">
          <AnimatedLogoBackground />
          <div className="relative z-10">
              <Header
                  onNavigate={setCurrentPage}
                  currentPage={currentPage}
                  onOpenSettings={() => setIsSettingsModalOpen(true)}
                  onAddVehicleClick={handleAddVehicleClick}
              />
              <main>
                 <div key={currentPage + (viewingVehicle?.id || '')} className="animate-fade-in-fast">
                    {renderPage()}
                 </div>
              </main>
          </div>
          
          <Dialog open={isAddModalOpen} onOpenChange={handleModalOpenChange}>
            <AddVehicleModal vehicleToEdit={editingVehicle} />
          </Dialog>

          <SettingsModal 
              isOpen={isSettingsModalOpen}
              onClose={() => setIsSettingsModalOpen(false)}
          />
          <FolderImportModal
              isOpen={isFolderImportModalOpen}
              onClose={() => setIsFolderImportModalOpen(false)}
          />
          <AlertDialog open={!!deletingVehicle} onOpenChange={(open) => !open && setDeletingVehicle(null)}>
              <AlertDialogContent>
                  <AlertDialogHeader>
                      <AlertDialogTitle>Sind Sie sicher?</AlertDialogTitle>
                      <AlertDialogDescription>
                         Diese Aktion kann nicht rückgängig gemacht werden. Das Fahrzeug "{deletingVehicle?.title}" wird endgültig aus Ihrer Datenbank gelöscht.
                      </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                      <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                      <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">Löschen</AlertDialogAction>
                  </AlertDialogFooter>
              </AlertDialogContent>
          </AlertDialog>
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