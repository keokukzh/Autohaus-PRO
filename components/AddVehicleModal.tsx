import React, { useState, useEffect, useRef } from 'react';
import { type Vehicle } from '../types';
import { UI_STRINGS, CAR_BRANDS_SWISS, FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from '../constants';
import { SparklesIcon, PhotoIcon, ArrowUpTrayIcon, LightBulbIcon, TrashIcon, XMarkIcon } from './Icon';
import { 
    optimizeTextWithAI, 
    optimizeFeaturesWithAI, 
    extractVehicleDataFromImage, 
    generateVehicleImage, 
    extractVehicleDataFromScreenshot,
    generateToDoListForVehicle
} from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { useToast } from './ToastProvider';
import { Combobox } from './ui/Combobox';
import AgentProcessingOverlay from './AgentProcessingOverlay';
import { Label } from './ui/Label';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, useDialog } from './ui/Dialog';

interface AddVehicleModalProps {
  vehicleToEdit: Vehicle | null;
}

const initialVehicleState: Omit<Vehicle, 'id'> = {
  make: '', model: '', year: new Date().getFullYear(), price: 0, mileage: 0,
  fuelType: 'Benzin', transmission: 'Automatik', imageUrls: [], title: '',
  description: '', status: 'Verfügbar', firstRegistration: '', features: [], color: '', todos: []
};

const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ vehicleToEdit }) => {
  const { setOpen } = useDialog();
  const { addVehicle, updateVehicle } = useAppContext();
  const { addToast } = useToast();
  const [vehicleData, setVehicleData] = useState<Omit<Vehicle, 'id'> & { id?: string }>(initialVehicleState);
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const [isProcessingAgent, setIsProcessingAgent] = useState(false);
  const [agentStatus, setAgentStatus] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const registrationCardInputRef = useRef<HTMLInputElement>(null);

  // Drag-and-drop state for image reordering
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const models = CAR_BRANDS_SWISS.find(b => b.name === vehicleData.make)?.models || [];

  useEffect(() => {
    if (vehicleToEdit) {
      setVehicleData(vehicleToEdit);
    } else {
      setVehicleData(initialVehicleState);
    }
    setError(null);
    setIsLoading({});
    setIsProcessingAgent(false);
  }, [vehicleToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setVehicleData(prev => ({ ...prev, [name]: name === 'year' || name === 'price' || name === 'mileage' ? parseInt(value, 10) || 0 : value }));
  };
  
  const handleComboboxChange = (name: 'make' | 'model', value: string) => {
      if (name === 'make') {
        setVehicleData(prev => ({ ...prev, make: value, model: '' }));
      } else {
        setVehicleData(prev => ({ ...prev, model: value }));
      }
  }
  
  const handleFeaturesChange = (features: string[]) => {
      setVehicleData(prev => ({ ...prev, features }));
  }

  const handleAIOptimize = async (field: 'title' | 'description') => {
    setIsLoading(prev => ({ ...prev, [field]: true }));
    try {
        const optimizedText = await optimizeTextWithAI(vehicleData as Vehicle, field);
        setVehicleData(prev => ({...prev, [field]: optimizedText}));
        addToast('Text erfolgreich optimiert.', 'success');
    } catch(e) {
        const errorMessage = e instanceof Error ? `Fehler bei KI-Optimierung: ${e.message}`: 'Unbekannter Fehler';
        setError(errorMessage);
        addToast(errorMessage, 'error');
    } finally {
        setIsLoading(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleAISuggestFeatures = async () => {
    setIsLoading(prev => ({ ...prev, features: true }));
    try {
        const suggestedFeatures = await optimizeFeaturesWithAI(vehicleData as Vehicle);
        setVehicleData(prev => ({...prev, features: [...new Set([...(prev.features || []), ...suggestedFeatures])]}));
        addToast('Neue Merkmale vorgeschlagen.', 'success');
    } catch(e) {
        const errorMessage = e instanceof Error ? `Fehler bei Merkmals-Vorschlag: ${e.message}`: 'Unbekannter Fehler';
        setError(errorMessage);
        addToast(errorMessage, 'error');
    } finally {
        setIsLoading(prev => ({ ...prev, features: false }));
    }
  };
  
  const handleAIGenerateImage = async () => {
      const { make, model, color, imageUrls = [] } = vehicleData;
      if (!make || !model || !color) {
          const msg = "Bitte Marke, Modell und Farbe für die Bildgenerierung angeben.";
          setError(msg);
          addToast(msg, 'error');
          return;
      }
      if (imageUrls.length >= 12) {
          addToast('Maximale Anzahl von 12 Bildern erreicht.', 'error');
          return;
      }
      setIsLoading(prev => ({...prev, image: true}));
      setError(null);
      try {
          const imageBase64 = await generateVehicleImage(make, model, color);
          const newImageUrl = `data:image/jpeg;base64,${imageBase64}`;
          setVehicleData(prev => ({...prev, imageUrls: [...(prev.imageUrls || []), newImageUrl]}));
          addToast('KI-Bild erfolgreich generiert und hinzugefügt.', 'success');
      } catch(e) {
          const errorMessage = e instanceof Error ? `Fehler bei KI-Bildgenerierung: ${e.message}`: 'Unbekannter Fehler';
          setError(errorMessage);
          addToast(errorMessage, 'error');
      } finally {
          setIsLoading(prev => ({...prev, image: false}));
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
          const files = Array.from(e.target.files);
          const currentImageCount = vehicleData.imageUrls?.length || 0;
          const remainingSlots = 12 - currentImageCount;

          if (files.length > remainingSlots) {
              addToast(`Sie können nur noch ${remainingSlots} Bilder hochladen. Es wurden die ersten ${remainingSlots} Bilder ausgewählt.`, 'error');
              files.splice(remainingSlots);
          }

          files.forEach(file => {
              const reader = new FileReader();
              reader.onload = (event) => {
                  if (event.target?.result) {
                      setVehicleData(prev => ({ ...prev, imageUrls: [...(prev.imageUrls || []), event.target.result as string] }));
                  }
              };
              reader.readAsDataURL(file);
          });
          // Reset file input to allow selecting same files again if needed
          e.target.value = '';
      }
  };

  const handleRemoveImage = (indexToRemove: number) => {
      setVehicleData(prev => ({ ...prev, imageUrls: (prev.imageUrls || []).filter((_, index) => index !== indexToRemove) }));
  };

  const handleImageDragSort = () => {
      if (dragItem.current === null || dragOverItem.current === null) return;
      const newImageUrls = [...(vehicleData.imageUrls || [])];
      const draggedImage = newImageUrls.splice(dragItem.current, 1)[0];
      newImageUrls.splice(dragOverItem.current, 0, draggedImage);
      dragItem.current = null;
      dragOverItem.current = null;
      setVehicleData(prev => ({ ...prev, imageUrls: newImageUrls }));
  };
  
  const handleFileAnalysis = async (file: File, type: 'registration' | 'screenshot') => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
        const base64data = (reader.result as string).split(',')[1];
        setIsLoading(prev => ({ ...prev, [type]: true }));
        setError(null);
        try {
            const extractedData = type === 'registration'
                ? await extractVehicleDataFromImage(base64data, file.type)
                : (await extractVehicleDataFromScreenshot(base64data, file.type)).vehicleData;
            
            setVehicleData(prev => ({...prev, ...extractedData}));
            addToast('Daten erfolgreich extrahiert.', 'success');
        } catch (e) {
            const errorMessage = e instanceof Error ? `Fehler bei der Analyse: ${e.message}` : 'Unbekannter Fehler';
            setError(errorMessage);
            addToast(errorMessage, 'error');
        } finally {
            setIsLoading(prev => ({ ...prev, [type]: false }));
        }
    };
  };

  const runOnboardingAgent = async (initialVehicle: Omit<Vehicle, 'id'>) => {
    let processedVehicle = { ...initialVehicle };

    try {
        setAgentStatus('Optimiere Titel...');
        processedVehicle.title = await optimizeTextWithAI(processedVehicle as Vehicle, 'title');
        
        setAgentStatus('Generiere Beschreibung...');
        processedVehicle.description = await optimizeTextWithAI(processedVehicle as Vehicle, 'description');

        setAgentStatus('Schlage Merkmale vor...');
        const newFeatures = await optimizeFeaturesWithAI(processedVehicle as Vehicle);
        processedVehicle.features = [...new Set([...(processedVehicle.features || []), ...newFeatures])];

        setAgentStatus('Erstelle To-Do Liste...');
        const todos = await generateToDoListForVehicle(processedVehicle as Vehicle);
        processedVehicle.todos = todos.map(t => ({...t, id: `todo_${Date.now()}_${Math.random()}`, completed: false }));

        addVehicle(processedVehicle);
        addToast('Fahrzeug mit KI-Onboarding erfolgreich erstellt!', 'success');
        setOpen(false);

    } catch(e) {
        const errorMessage = e instanceof Error ? `Agenten-Fehler: ${e.message}`: 'Unbekannter Fehler im Agenten';
        addToast(errorMessage, 'error');
        // Even if agent fails, add the vehicle with the data we have
        addVehicle(processedVehicle);
        setOpen(false);
    } finally {
        setIsProcessingAgent(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicleToEdit) {
      updateVehicle(vehicleData as Vehicle);
      addToast('Fahrzeug erfolgreich aktualisiert.', 'success');
      setOpen(false);
    } else {
      setIsProcessingAgent(true);
      setAgentStatus('Fahrzeug wird initialisiert...');
      runOnboardingAgent(vehicleData);
    }
  };
  
  return (
    <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        {isProcessingAgent && <AgentProcessingOverlay statusText={agentStatus} />}

        <DialogHeader>
            <DialogTitle>{vehicleToEdit ? UI_STRINGS.EDIT_VEHICLE : UI_STRINGS.ADD_VEHICLE}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
            <div className="p-0 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 overflow-y-auto flex-grow pr-6">
                 <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <ImportButton
                            label={UI_STRINGS.UPLOAD_REGISTRATION_CARD}
                            isLoading={isLoading.registration}
                            onClick={() => registrationCardInputRef.current?.click()}
                        />
                        <ImportButton
                            label={UI_STRINGS.IMPORT_FROM_SCREENSHOT}
                            isLoading={isLoading.screenshot}
                            onClick={() => screenshotInputRef.current?.click()}
                        />
                        <ImportButton label={UI_STRINGS.AUTOSCOUT_IMPORT} isLoading={false} onClick={() => addToast('AutoScout24 Import-Simulation', 'info')} />
                    </div>
                    {/* FIX: Added a check to ensure a file is selected before calling handleFileAnalysis to prevent passing undefined. */}
                    <input type="file" accept="image/*" ref={registrationCardInputRef} onChange={(e) => e.target.files && e.target.files.length > 0 && handleFileAnalysis(e.target.files[0], 'registration')} className="hidden" />
                    <input type="file" accept="image/*" ref={screenshotInputRef} onChange={(e) => e.target.files && e.target.files.length > 0 && handleFileAnalysis(e.target.files[0], 'screenshot')} className="hidden" />
                </div>

                <div className="space-y-4">
                    <FormField label={UI_STRINGS.MAKE}>
                        <Combobox
                            items={CAR_BRANDS_SWISS.map(b => ({ value: b.name, label: b.name }))}
                            value={vehicleData.make}
                            onChange={(value) => handleComboboxChange('make', value)}
                            placeholder="Marke wählen..."
                            searchPlaceholder="Marke suchen..."
                            emptyText="Keine Marke gefunden."
                        />
                    </FormField>
                    <FormField label={UI_STRINGS.MODEL}>
                        <Combobox
                            items={models.map(m => ({ value: m, label: m }))}
                            value={vehicleData.model}
                            onChange={(value) => handleComboboxChange('model', value)}
                            placeholder="Modell wählen..."
                            searchPlaceholder="Modell suchen..."
                            emptyText="Kein Modell gefunden."
                            disabled={!vehicleData.make}
                        />
                    </FormField>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label={UI_STRINGS.YEAR}><Input type="number" name="year" value={vehicleData.year} onChange={handleChange} /></FormField>
                        <FormField label="1. Inverkehrsetzung"><Input type="text" name="firstRegistration" value={vehicleData.firstRegistration} onChange={handleChange} placeholder="z.B. 03.2022" /></FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label={UI_STRINGS.PRICE_OPTIONAL}><Input type="number" name="price" value={vehicleData.price} onChange={handleChange} /></FormField>
                        <FormField label={UI_STRINGS.MILEAGE}><Input type="number" name="mileage" value={vehicleData.mileage} onChange={handleChange} /></FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label={UI_STRINGS.FUEL}>
                            <Select name="fuelType" value={vehicleData.fuelType} onChange={handleChange}>
                                {FUEL_TYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                            </Select>
                        </FormField>
                        <FormField label={UI_STRINGS.TRANSMISSION}>
                            <Select name="transmission" value={vehicleData.transmission} onChange={handleChange}>
                                {TRANSMISSION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                            </Select>
                        </FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField label={UI_STRINGS.COLOR}><Input type="text" name="color" value={vehicleData.color} onChange={handleChange} /></FormField>
                        <FormField label="Status">
                            <Select name="status" value={vehicleData.status} onChange={handleChange}>
                                <option value="Verfügbar">Verfügbar</option>
                                <option value="Reserviert">Reserviert</option>
                                <option value="Verkauft">Verkauft</option>
                            </Select>
                        </FormField>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <FormField label={`${UI_STRINGS.VEHICLE_IMAGE} (${vehicleData.imageUrls?.length || 0}/12)`}>
                        <div className="w-full aspect-video bg-secondary rounded-lg flex items-center justify-center overflow-hidden border">
                            {vehicleData.imageUrls && vehicleData.imageUrls.length > 0 ? <img src={vehicleData.imageUrls[0]} alt="Vorschau" className="w-full h-full object-cover"/> : <PhotoIcon className="w-12 h-12 text-gray-400" />}
                        </div>
                        <div className="grid grid-cols-4 gap-2 mt-2">
                            {(vehicleData.imageUrls || []).map((url, index) => (
                                <div
                                    key={url}
                                    className="relative group aspect-square cursor-grab"
                                    draggable
                                    onDragStart={() => dragItem.current = index}
                                    onDragEnter={() => dragOverItem.current = index}
                                    onDragEnd={handleImageDragSort}
                                    onDragOver={(e) => e.preventDefault()}
                                >
                                    <img src={url} alt={`Fahrzeugbild ${index + 1}`} className="w-full h-full object-cover rounded-md border"/>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(index)}
                                        className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 hover:bg-red-500 transition-colors"
                                        aria-label={`Bild ${index + 1} entfernen`}
                                    >
                                        <XMarkIcon className="w-3 h-3"/>
                                    </button>
                                </div>
                            ))}
                             {(vehicleData.imageUrls?.length || 0) < 12 && (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="aspect-square bg-secondary rounded-lg flex flex-col items-center justify-center text-text-secondary hover:bg-gray-200/80 transition-colors border border-dashed"
                                >
                                    <ArrowUpTrayIcon className="w-6 h-6"/>
                                    <span className="text-xs mt-1">Hochladen</span>
                                </button>
                            )}
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" multiple />
                         <Button type="button" variant="secondary" onClick={handleAIGenerateImage} disabled={isLoading.image || (vehicleData.imageUrls?.length || 0) >= 12} className="w-full mt-2 font-semibold text-blue-600 bg-blue-100 hover:bg-blue-200 flex items-center justify-center gap-1.5 disabled:opacity-60">
                            <SparklesIcon className={`w-4 h-4 ${isLoading.image ? 'animate-spin' : ''}`} />
                            {isLoading.image ? UI_STRINGS.GENERATING_IMAGE : UI_STRINGS.GENERATE_AI_IMAGE}
                        </Button>
                    </FormField>
                    
                    <FormField label={UI_STRINGS.TITLE}>
                        <div className="relative">
                            <Input type="text" name="title" value={vehicleData.title} onChange={handleChange} className="pr-28" />
                            <AIOptimizeButton isLoading={isLoading.title} onClick={() => handleAIOptimize('title')} />
                        </div>
                    </FormField>
                    <FormField label={UI_STRINGS.DESCRIPTION}>
                        <div className="relative">
                            <Textarea name="description" value={vehicleData.description} onChange={handleChange} className="pr-28" rows={4}></Textarea>
                            <AIOptimizeButton isLoading={isLoading.description} onClick={() => handleAIOptimize('description')} />
                        </div>
                    </FormField>
                    <FormField label="Merkmale">
                        <div className="relative">
                            <Textarea value={(vehicleData.features || []).join(', ')} onChange={e => handleFeaturesChange(e.target.value.split(',').map(s => s.trim()))} rows={2} placeholder="z.B. Panoramadach, Ledersitze..."></Textarea>
                            <button type="button" disabled={isLoading.features} onClick={handleAISuggestFeatures} className="absolute right-1 top-1 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-md font-semibold flex items-center space-x-1 hover:bg-blue-200 disabled:opacity-60 transition-colors">
                            <LightBulbIcon className={`w-4 h-4 ${isLoading.features ? 'animate-spin' : ''}`} /> <span>{UI_STRINGS.SUGGEST_FEATURES}</span>
                            </button>
                        </div>
                    </FormField>
                </div>
                {error && <p className="md:col-span-2 text-red-500 text-center text-sm">{error}</p>}
            </div>
            <DialogFooter className="pt-4 pr-6">
                <DialogClose asChild>
                    <Button type="button" variant="secondary" disabled={isProcessingAgent} className="font-semibold">{UI_STRINGS.CANCEL}</Button>
                </DialogClose>
                <Button type="submit" disabled={isProcessingAgent} className="font-semibold min-w-[120px]">{vehicleToEdit ? UI_STRINGS.SAVE_CHANGES : UI_STRINGS.SAVE}</Button>
            </DialogFooter>
        </form>
    </DialogContent>
  );
};


const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <Label>{label}</Label>
        {children}
    </div>
);

const AIOptimizeButton: React.FC<{ isLoading?: boolean, onClick: () => void }> = ({ isLoading, onClick }) => (
    <button type="button" disabled={isLoading} onClick={onClick} className="absolute right-1 top-1/2 -translate-y-1/2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-md font-semibold flex items-center space-x-1 hover:bg-blue-200 disabled:opacity-60 transition-colors">
        <SparklesIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> <span>{UI_STRINGS.OPTIMIZE_WITH_AI}</span>
    </button>
);

const ImportButton: React.FC<{ label: string; isLoading?: boolean, onClick: () => void }> = ({ label, isLoading, onClick }) => (
    <Button type="button" variant="secondary" onClick={onClick} disabled={isLoading} className="w-full font-semibold">
         {isLoading && <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
         {label}
    </Button>
);


export default AddVehicleModal;