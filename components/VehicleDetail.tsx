import React, { useState, useRef, useEffect } from 'react';
import { type Vehicle, type VehicleDocument, type Conversation } from '../types';
import { 
    ArrowLeftIcon, CalendarDaysIcon, GaugeIcon, CogIcon, PaintBrushIcon, LightBulbIcon, MegaphoneIcon, TrashIcon,
    DocumentTextIcon, ChatBubbleLeftRightIcon, ArrowUpTrayIcon, PhotoIcon, UserGroupIcon, ArrowRightIcon
} from './Icon';
import SalesStrategyModal from './SalesStrategyModal';
import CampaignGeneratorModal from './CampaignGeneratorModal';
import TodoList from './TodoList';
import { Button } from './ui/Button';
import DocumentChatModal from './DocumentChatModal';
import { useAppContext } from '../context/AppContext';
import { useToast } from './ToastProvider';
import { Separator } from './ui/Separator';
import ImageGalleryModal from './ImageGalleryModal';

interface VehicleDetailProps {
  vehicle: Vehicle;
  onClose: () => void;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
}

const VehicleDetail: React.FC<VehicleDetailProps> = ({ vehicle, onClose, onEdit, onDelete, onUpdateVehicle }) => {
  const { addDocumentToVehicle, deleteDocumentFromVehicle, addConversation } = useAppContext();
  const { addToast } = useToast();
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryStartIndex, setGalleryStartIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    setSelectedImageIndex(0);
  }, [vehicle]);

  const openGallery = (index: number) => {
    if (vehicle.imageUrls && vehicle.imageUrls.length > 0) {
        setGalleryStartIndex(index);
        setIsGalleryOpen(true);
    }
  };

  const getStatusChipColor = (status: Vehicle['status']) => {
    switch (status) {
        case 'Verfügbar': return 'bg-green-100 text-green-800 border-green-200';
        case 'Reserviert': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'Verkauft': return 'bg-red-100 text-red-800 border-red-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImageIndex(prev => (prev === 0 ? (vehicle.imageUrls?.length || 1) - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedImageIndex(prev => (prev === (vehicle.imageUrls?.length || 1) - 1 ? 0 : prev + 1));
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

  const simulateCustomerInquiry = () => {
    const now = new Date().toISOString();
    const newConversation: Omit<Conversation, 'id'> = {
        vehicleId: vehicle.id,
        vehicleTitle: vehicle.title,
        vehicleImageUrl: vehicle.imageUrls?.[0] || '',
        contactName: "Interessent A.",
        type: 'inquiry',
        lastMessageTimestamp: now,
        isRead: false,
        messages: [{
            id: '',
            conversationId: '',
            sender: 'customer',
            text: `Hallo, ich interessiere mich für den ${vehicle.title}. Wäre eine Probefahrt möglich?`,
            timestamp: now,
        }]
    };
    addConversation(newConversation);
    addToast('Neue Kundenanfrage im Posteingang!', 'info');
  };

  return (
    <>
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <button onClick={onClose} className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary mb-4 transition-colors">
        <ArrowLeftIcon className="w-5 h-5" />
        Zurück zur Übersicht
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Main column for image and details */}
        <div className="lg:col-span-3">
          <div className="relative group mb-2 cursor-pointer" onClick={() => openGallery(selectedImageIndex)}>
            <div className="aspect-video w-full bg-secondary rounded-2xl flex items-center justify-center overflow-hidden border shadow-lg">
              {(vehicle.imageUrls && vehicle.imageUrls.length > 0) ? (
                  <img src={vehicle.imageUrls[selectedImageIndex]} alt={`${vehicle.make} ${vehicle.model} preview ${selectedImageIndex + 1}`} className="w-full h-full object-cover" />
              ) : (
                  <PhotoIcon className="w-24 h-24 text-gray-400" />
              )}
            </div>
            
            <span className={`absolute top-4 right-4 text-sm font-bold px-3 py-1.5 rounded-full border ${getStatusChipColor(vehicle.status)}`}>
              {vehicle.status}
            </span>

            {vehicle.imageUrls && vehicle.imageUrls.length > 1 && (
              <>
                <button onClick={handlePrevImage} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white">
                  <ArrowLeftIcon className="w-6 h-6" />
                </button>
                <button onClick={handleNextImage} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-white">
                  <ArrowRightIcon className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          
          {vehicle.imageUrls && vehicle.imageUrls.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-2 mb-4">
                {vehicle.imageUrls.map((url, index) => (
                  <button 
                    key={index} 
                    onClick={(e) => { e.stopPropagation(); openGallery(index); }}
                    className={`flex-shrink-0 w-24 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === index ? 'border-primary' : 'border-transparent hover:border-gray-400'}`}
                  >
                    <img src={url} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}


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
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-card p-4 rounded-lg border space-y-3">
                <h2 className="text-lg font-semibold text-text-primary">Aktionen</h2>
                <Button onClick={() => onEdit(vehicle)} variant="secondary" className="w-full font-semibold">Fahrzeug bearbeiten</Button>
                <Button onClick={() => setIsStrategyModalOpen(true)} variant="secondary" className="w-full font-semibold text-blue-600 bg-blue-100 hover:bg-blue-200">
                    <LightBulbIcon className="w-5 h-5 mr-2" /> KI-Verkaufsstrategie
                </Button>
                <Button onClick={() => setIsCampaignModalOpen(true)} variant="secondary" className="w-full font-semibold text-purple-600 bg-purple-100 hover:bg-purple-200">
                    <MegaphoneIcon className="w-5 h-5 mr-2" /> Social Media Kampagne
                </Button>
                 <Button onClick={simulateCustomerInquiry} variant="secondary" className="w-full font-semibold">
                    <UserGroupIcon className="w-5 h-5 mr-2" /> Kundenanfrage simulieren
                </Button>
                 <Button onClick={() => onDelete(vehicle)} variant="secondary" className="w-full font-semibold text-red-600 bg-red-100 hover:bg-red-200">
                    <TrashIcon className="w-5 h-5 mr-2" /> Fahrzeug löschen
                </Button>
            </div>

            <div className="h-96">
                <TodoList vehicle={vehicle} onUpdateVehicle={onUpdateVehicle} />
            </div>
        </div>
        
        {/* Document section spanning full width */}
        <div className="lg:col-span-5 bg-card p-4 sm:p-6 rounded-lg border">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                <h2 className="text-xl font-semibold text-text-primary mb-2 sm:mb-0">Dokumente</h2>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="text-sm font-semibold">
                        <ArrowUpTrayIcon className="w-4 h-4 mr-1.5" /> Hochladen
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple className="hidden" accept="image/*,text/plain" />
                    <Button variant="secondary" onClick={() => setIsChatModalOpen(true)} disabled={(vehicle.documents?.length || 0) === 0} className="text-sm font-semibold">
                         <ChatBubbleLeftRightIcon className="w-4 h-4 mr-1.5" /> Chat
                    </Button>
                </div>
            </div>
            <Separator className="mb-4" />
             {(vehicle.documents?.length || 0) === 0 ? (
                <p className="text-sm text-text-secondary text-center py-8">Keine Dokumente für dieses Fahrzeug vorhanden.</p>
             ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {(vehicle.documents || []).map(doc => (
                        <DocumentItem key={doc.id} doc={doc} onDelete={() => handleDeleteDocument(doc.id)} />
                    ))}
                </div>
             )}
        </div>

      </div>
       <SalesStrategyModal isOpen={isStrategyModalOpen} onClose={() => setIsStrategyModalOpen(false)} vehicle={vehicle} />
       <CampaignGeneratorModal isOpen={isCampaignModalOpen} onClose={() => setIsCampaignModalOpen(false)} vehicle={vehicle} />
       <DocumentChatModal isOpen={isChatModalOpen} onClose={() => setIsChatModalOpen(false)} vehicle={vehicle} />
    </div>
    {isGalleryOpen && vehicle.imageUrls && vehicle.imageUrls.length > 0 && (
      <ImageGalleryModal
        images={vehicle.imageUrls}
        initialIndex={galleryStartIndex}
        onClose={() => setIsGalleryOpen(false)}
      />
    )}
    </>
  );
};

const DocumentItem: React.FC<{ doc: VehicleDocument; onDelete: () => void }> = ({ doc, onDelete }) => {
    const isImage = doc.mimeType.startsWith('image/');
    return (
        <div className="group relative aspect-[4/3] bg-secondary rounded-md border flex flex-col items-center justify-center p-2 text-center">
             <div className="absolute top-1 right-1 z-10">
                <button 
                    onClick={onDelete} 
                    className="p-1.5 bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    aria-label={`Delete ${doc.name}`}
                >
                    <TrashIcon className="w-3 h-3" />
                </button>
            </div>
            {isImage ? (
                <img src={doc.content} alt={doc.name} className="w-full h-full object-cover rounded-sm" />
            ) : (
                <DocumentTextIcon className="w-10 h-10 text-gray-400" />
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-1.5 backdrop-blur-sm">
                <p className="text-xs text-white truncate font-medium">{doc.name}</p>
            </div>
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