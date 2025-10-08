import React, { useState, useEffect, useCallback, useRef } from 'react';
import { type Vehicle } from '../types';
import { UI_STRINGS, CAR_BRANDS_SWISS, FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from '../constants';
import { SparklesIcon, PhotoIcon, ArrowUpTrayIcon, LightBulbIcon } from './Icon';
import { optimizeTextWithAI, optimizeFeaturesWithAI, extractVehicleDataFromImage, generateVehicleImage, extractVehicleDataFromScreenshot } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { useToast } from './ToastProvider';

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicleToEdit: Vehicle | null;
}

const initialVehicleState: Omit<Vehicle, 'id'> = {
  make: '', model: '', year: new Date().getFullYear(), price: 0, mileage: 0,
  fuelType: 'Benzin', transmission: 'Automatik', imageUrl: '', title: '',
  description: '', status: 'Verfügbar', firstRegistration: '', features: [], color: ''
};

const AddVehicleModal: React.FC<AddVehicleModalProps> = ({ isOpen, onClose, vehicleToEdit }) => {
  const { addVehicle, updateVehicle } = useAppContext();
  const { addToast } = useToast();
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  // FIX: The state type for vehicleData was incorrect for handling both create and edit scenarios.
  // It now correctly allows for an optional 'id', accommodating both new vehicles (no id) and existing ones (with id).
  const [vehicleData, setVehicleData] = useState<Omit<Vehicle, 'id'> & { id?: string }>(initialVehicleState);
  const [models, setModels] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const registrationCardInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (vehicleToEdit) {
        setVehicleData(vehicleToEdit);
        const makeData = CAR_BRANDS_SWISS.find(b => b.name === vehicleToEdit.make);
        setModels(makeData ? makeData.models : []);
      } else {
        setVehicleData(initialVehicleState);
        setModels([]);
      }
      setError(null);
      setIsLoading({});
    }
  }, [isOpen, vehicleToEdit]);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setVehicleData(prev => ({ ...prev, [name]: name === 'year' || name === 'price' || name === 'mileage' ? parseInt(value, 10) || 0 : value }));
  };
  
  const handleMakeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const make = e.target.value;
    setVehicleData(prev => ({ ...prev, make, model: '' }));
    const makeData = CAR_BRANDS_SWISS.find(b => b.name === make);
    setModels(makeData ? makeData.models : []);
  };
  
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
      const { make, model, color } = vehicleData;
      if (!make || !model || !color) {
          const msg = "Bitte Marke, Modell und Farbe für die Bildgenerierung angeben.";
          setError(msg);
          addToast(msg, 'error');
          return;
      }
      setIsLoading(prev => ({...prev, image: true}));
      setError(null);
      try {
          const imageBase64 = await generateVehicleImage(make, model, color);
          setVehicleData(prev => ({...prev, imageUrl: `data:image/jpeg;base64,${imageBase64}`}));
          addToast('KI-Bild erfolgreich generiert.', 'success');
      } catch(e) {
          const errorMessage = e instanceof Error ? `Fehler bei KI-Bildgenerierung: ${e.message}`: 'Unbekannter Fehler';
          setError(errorMessage);
          addToast(errorMessage, 'error');
      } finally {
          setIsLoading(prev => ({...prev, image: false}));
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onload = (event) => {
              if (event.target?.result) {
                  setVehicleData(prev => ({ ...prev, imageUrl: event.target!.result as string }));
              }
          };
          reader.readAsDataURL(e.target.files[0]);
      }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicleToEdit) {
      updateVehicle(vehicleData as Vehicle);
      addToast('Fahrzeug erfolgreich aktualisiert.', 'success');
    } else {
      addVehicle(vehicleData as Omit<Vehicle, 'id'>);
      addToast('Fahrzeug erfolgreich hinzugefügt.', 'success');
    }
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`} onClick={handleClose}>
      <div className={`bg-card rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`} onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-text-primary">{vehicleToEdit ? UI_STRINGS.EDIT_VEHICLE : UI_STRINGS.ADD_VEHICLE}</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 overflow-y-auto">
            {/* Import Section */}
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
                    {/* AutoScout import simulation */}
                    <ImportButton label={UI_STRINGS.AUTOSCOUT_IMPORT} isLoading={false} onClick={() => addToast('AutoScout24 Import-Simulation', 'info')} />
                </div>
                 <input type="file" accept="image/*" ref={registrationCardInputRef} onChange={(e) => e.target.files && handleFileAnalysis(e.target.files[0], 'registration')} className="hidden" />
                 <input type="file" accept="image/*" ref={screenshotInputRef} onChange={(e) => e.target.files && handleFileAnalysis(e.target.files[0], 'screenshot')} className="hidden" />
            </div>

            {/* Left Column */}
            <div className="space-y-4">
                <FormField label={UI_STRINGS.MAKE}>
                    <select name="make" value={vehicleData.make} onChange={handleMakeChange} className="form-input">
                        <option value="">Wählen...</option>
                        {CAR_BRANDS_SWISS.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                    </select>
                </FormField>
                <FormField label={UI_STRINGS.MODEL}>
                    <select name="model" value={vehicleData.model} onChange={handleChange} disabled={!vehicleData.make} className="form-input">
                        <option value="">Wählen...</option>
                        {models.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                    <FormField label={UI_STRINGS.YEAR}><input type="number" name="year" value={vehicleData.year} onChange={handleChange} className="form-input" /></FormField>
                    <FormField label={UI_STRINGS.COLOR}><input type="text" name="color" value={vehicleData.color} onChange={handleChange} className="form-input" /></FormField>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <FormField label={UI_STRINGS.PRICE_OPTIONAL}><input type="number" name="price" value={vehicleData.price} onChange={handleChange} className="form-input" /></FormField>
                    <FormField label={UI_STRINGS.MILEAGE}><input type="number" name="mileage" value={vehicleData.mileage} onChange={handleChange} className="form-input" /></FormField>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <FormField label={UI_STRINGS.FUEL}>
                        <select name="fuelType" value={vehicleData.fuelType} onChange={handleChange} className="form-input">
                            {FUEL_TYPE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </FormField>
                    <FormField label={UI_STRINGS.TRANSMISSION}>
                        <select name="transmission" value={vehicleData.transmission} onChange={handleChange} className="form-input">
                            {TRANSMISSION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </FormField>
                </div>
                <FormField label="Status">
                  <select name="status" value={vehicleData.status} onChange={handleChange} className="form-input">
                    <option value="Verfügbar">Verfügbar</option>
                    <option value="Reserviert">Reserviert</option>
                    <option value="Verkauft">Verkauft</option>
                  </select>
                </FormField>
            </div>
            
            {/* Right Column */}
            <div className="space-y-4">
                 <FormField label={UI_STRINGS.VEHICLE_IMAGE}>
                    <div className="w-full aspect-video bg-secondary rounded-lg flex items-center justify-center overflow-hidden border">
                         {vehicleData.imageUrl ? <img src={vehicleData.imageUrl} alt="Vorschau" className="w-full h-full object-cover"/> : <PhotoIcon className="w-12 h-12 text-gray-400" />}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm bg-gray-200 text-text-secondary font-semibold py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-1.5"><ArrowUpTrayIcon className="w-4 h-4" /> {UI_STRINGS.UPLOAD_IMAGE}</button>
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                        <button type="button" onClick={handleAIGenerateImage} disabled={isLoading.image} className="text-sm bg-blue-100 text-blue-600 font-semibold py-2 px-3 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60">
                           <SparklesIcon className={`w-4 h-4 ${isLoading.image ? 'animate-spin' : ''}`} />
                           {isLoading.image ? UI_STRINGS.GENERATING_IMAGE : UI_STRINGS.GENERATE_AI_IMAGE}
                        </button>
                    </div>
                </FormField>
                
                <FormField label={UI_STRINGS.TITLE}>
                     <div className="relative">
                        <input type="text" name="title" value={vehicleData.title} onChange={handleChange} className="form-input pr-28" />
                        <AIOptimizeButton isLoading={isLoading.title} onClick={() => handleAIOptimize('title')} />
                     </div>
                </FormField>
                 <FormField label={UI_STRINGS.DESCRIPTION}>
                     <div className="relative">
                        <textarea name="description" value={vehicleData.description} onChange={handleChange} className="form-input pr-28" rows={4}></textarea>
                        <AIOptimizeButton isLoading={isLoading.description} onClick={() => handleAIOptimize('description')} />
                    </div>
                </FormField>
                <FormField label="Merkmale">
                     <div className="relative">
                        <textarea value={(vehicleData.features || []).join(', ')} onChange={e => handleFeaturesChange(e.target.value.split(',').map(s => s.trim()))} className="form-input pr-28" rows={2} placeholder="z.B. Panoramadach, Ledersitze..."></textarea>
                         <button type="button" disabled={isLoading.features} onClick={handleAISuggestFeatures} className="absolute right-1 top-1 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-md font-semibold flex items-center space-x-1 hover:bg-blue-200 disabled:opacity-60 transition-colors">
                           <LightBulbIcon className={`w-4 h-4 ${isLoading.features ? 'animate-spin' : ''}`} /> <span>{UI_STRINGS.SUGGEST_FEATURES}</span>
                        </button>
                    </div>
                </FormField>
            </div>
             {error && <p className="md:col-span-2 text-red-500 text-center text-sm">{error}</p>}
        </form>

        <div className="p-4 bg-secondary/50 border-t flex justify-end items-center space-x-3">
          <button type="button" onClick={handleClose} className="px-6 py-2 rounded-lg bg-gray-200 text-text-secondary font-semibold hover:bg-gray-300 transition-colors">{UI_STRINGS.CANCEL}</button>
          <button type="submit" onClick={handleSubmit} className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors">{UI_STRINGS.SAVE_CHANGES}</button>
        </div>
      </div>
    </div>
  );
};


const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">{label}</label>
        {children}
    </div>
);

const AIOptimizeButton: React.FC<{ isLoading?: boolean, onClick: () => void }> = ({ isLoading, onClick }) => (
    <button type="button" disabled={isLoading} onClick={onClick} className="absolute right-1 top-1/2 -translate-y-1/2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-md font-semibold flex items-center space-x-1 hover:bg-blue-200 disabled:opacity-60 transition-colors">
        <SparklesIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> <span>{UI_STRINGS.OPTIMIZE_WITH_AI}</span>
    </button>
);

const ImportButton: React.FC<{ label: string; isLoading?: boolean, onClick: () => void }> = ({ label, isLoading, onClick }) => (
    <button type="button" onClick={onClick} disabled={isLoading} className="w-full text-center bg-secondary p-3 rounded-lg text-sm font-semibold text-text-primary hover:bg-gray-200/80 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
         {isLoading && <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
         {label}
    </button>
);


export default AddVehicleModal;