import React, { useState, useRef } from 'react';
import { type Vehicle, type VehicleDocument } from '../types';
import { 
    ArrowLeftIcon, CalendarDaysIcon, GaugeIcon, CogIcon, PaintBrushIcon, MapPinIcon, LightBulbIcon, MegaphoneIcon, TrashIcon,
    DocumentTextIcon, ChatBubbleLeftRightIcon, ArrowUpTrayIcon
} from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import CampaignGeneratorModal from './CampaignGeneratorModal';
import TodoList from './TodoList';
import { Button } from './ui/Button';
import DocumentChatModal from './DocumentChatModal';
import { useAppContext } from '../context/AppContext';
import { useToast } from './ToastProvider';

interface VehicleDetailProps {
  vehicle: Vehicle;
  onClose: () => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
}

const VehicleDetail: React.FC<VehicleDetailProps> = ({ vehicle, onClose, onEdit, onDelete, onUpdateVehicle }) => {
  const { addDocumentToVehicle, deleteDocumentFromVehicle } = useAppContext();
  const { addToast } = useToast();
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getStatusChipColor = (status: Vehicle['status']) => {
    switch (status) {
        case 'Verfügbar': return 'bg-green-100 text-green-800 border-green-200';
        case 'Reserviert': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'Verkauft': return 'bg-red-100 text-red-800 border-red-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file) continue;
        try {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                if (!content) return;
                
                const newDoc: VehicleDocument = {
                    id: `doc_${Date.now()}_${Math.random()}`,
                    name: file.name,
                    content: content,
                    mimeType: file.type,
                };
                addDocumentToVehicle(vehicle.id, newDoc);
            };
            
            if (file.type.startsWith('image/') || file.type === 'text/plain') {
                 if (file.type.startsWith('image/')) {
                    reader.readAsDataURL(file);
                 } else {
                    reader.readAsText(file);
                 }
                 addToast(`Dokument "${file.name}" hinzugefügt.`, 'success');
            } else {
                 addToast(`Dateityp "${file.type}" wird nicht unterstützt.`, 'error');
            }
           
        } catch (error) {
            addToast(`Fehler beim Lesen der Datei ${file.name}`, 'error');
        }
    }
    if (event.target) event.target.value = '';
  };

  const handleDeleteDocument = (docId: string) => {
      deleteDocumentFromVehicle(vehicle.id, docId);
      addToast('Dokument erfolgreich gelöscht.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <button onClick={onClose} className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary mb-4 transition-colors">
        <ArrowLeftIcon className="w-5 h-5" />
        Zurück zur Übersicht
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column for image and primary info */}
        <div className="lg:col-span-2">
          <div className="relative mb-6">
            <img src={vehicle.imageUrl} alt={`${vehicle.make} ${vehicle.model}`} className="w-full h-auto max-h-[60vh] object-cover rounded-2xl shadow-lg border" />
            <span className={`absolute top-4 right-4 text-sm font-bold px-3 py-1.5 rounded-full border ${getStatusChipColor(vehicle.status)}`}>
              {vehicle.status}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start mb-4">
            <div>
              <p className="text-base font-semibold text-text-secondary">{vehicle.make} {vehicle.model}</p>
              <h1 className="text-3xl font-extrabold text-text-primary">{vehicle.title}</h1>
            </div>
            <p className="text-4xl font-extrabold text-primary mt-2 sm:mt-0">CHF {vehicle.price.toLocaleString('de-CH')}</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center bg-secondary/70 p-4 rounded-lg border mb-6">
            <InfoPill icon={<CalendarDaysIcon className="w-6 h-6"/>} label="Erstzulassung" value={vehicle.firstRegistration} />
            <InfoPill icon={<GaugeIcon className="w-6 h-6"/>} label="Kilometerstand" value={`${vehicle.mileage.toLocaleString('de-CH')} km`} />
            <InfoPill icon={<CogIcon className="w-6 h-6"/>} label="Getriebe" value={vehicle.transmission} />
            <InfoPill icon={<PaintBrushIcon className="w-6 h-6"/>} label="Farbe" value={vehicle.color} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-text-primary mb-2">Beschreibung</h2>
            <p className="text-text-secondary whitespace-pre-wrap">{vehicle.description}</p>
          </div>
          
           <div className="mt-6">
            <h2 className="text-xl font-bold text-text-primary mb-3">Merkmale</h2>
            <div className="flex flex-wrap gap-2">
                {vehicle.features.map(feature => (
                    <span key={feature} className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1.5 rounded-full">{feature}</span>
                ))}
            </div>
          </div>

        </div>

        {/* Right column for actions and todos */}
        <div className="space-y-6">
            <div className="bg-card p-4 rounded-lg border space-y-3">
                <h2 className="text-lg font-semibold text-text-primary">Aktionen</h2>
                <Button onClick={() => onEdit(vehicle)} variant="secondary" className="w-full font-semibold">Fahrzeug bearbeiten</Button>
                <Button onClick={() => setIsStrategyModalOpen(true)} variant="secondary" className="w-full font-semibold text-blue-600 bg-blue-100 hover:bg-blue-200">
                    <LightBulbIcon className="w-5 h-5 mr-2" /> KI-Verkaufsstrategie
                </Button>
                <Button onClick={() => setIsCampaignModalOpen(true)} variant="secondary" className="w-full font-semibold text-purple-600 bg-purple-100 hover:bg-purple-200">
                    <MegaphoneIcon className="w-5 h-5 mr-2" /> Social Media Kampagne
                </Button>
                 <Button onClick={() => onDelete(vehicle)} variant="secondary" className="w-full font-semibold text-red-600 bg-red-100 hover:bg-red-200">
                    <TrashIcon className="w-5 h-5 mr-2" /> Fahrzeug löschen
                </Button>
            </div>

            <div className="bg-card p-4 rounded-lg border">
                <h2 className="text-lg font-semibold text-text-primary mb-3">Dokumente</h2>
                <div className="space-y-2 mb-4 max-h-48 overflow-y-auto pr-2">
                    {(vehicle.documents || []).map(doc => (
                        <div key={doc.id} className="flex items-center justify-between bg-secondary p-2 rounded-md group">
                            <div className="flex items-center gap-2 text-sm text-text-primary">
                                <DocumentTextIcon className="w-5 h-5 flex-shrink-0" />
                                <span className="truncate">{doc.name}</span>
                            </div>
                            <button onClick={() => handleDeleteDocument(doc.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                    ))}
                    {(vehicle.documents?.length || 0) === 0 && <p className="text-sm text-text-secondary text-center py-2">Keine Dokumente.</p>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="text-sm font-semibold">
                        <ArrowUpTrayIcon className="w-4 h-4 mr-1.5" /> Hochladen
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple className="hidden" />
                    <Button variant="secondary" onClick={() => setIsChatModalOpen(true)} disabled={(vehicle.documents?.length || 0) === 0} className="text-sm font-semibold">
                         <ChatBubbleLeftRightIcon className="w-4 h-4 mr-1.5" /> Chat
                    </Button>
                </div>
            </div>

            <div className="h-96">
                <TodoList vehicle={vehicle} onUpdateVehicle={onUpdateVehicle} />
            </div>
        </div>
      </div>
       <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
       <CampaignGeneratorModal isOpen={isCampaignModalOpen} onClose={() => setIsCampaignModalOpen(false)} vehicle={vehicle} />
       <DocumentChatModal isOpen={isChatModalOpen} onClose={() => setIsChatModalOpen(false)} vehicle={vehicle} />
    </div>
  );
};

const InfoPill: React.FC<{ icon: React.ReactNode, label: string, value: string }> = ({ icon, label, value }) => (
    <div>
        <div className="flex items-center justify-center gap-2 text-text-secondary">{icon} <span className="text-sm font-medium">{label}</span></div>
        <p className="text-base font-bold text-text-primary mt-1">{value}</p>
    </div>
);


export default VehicleDetail;