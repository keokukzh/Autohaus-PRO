import React, { useState, useRef } from 'react';
import { type Vehicle } from '../types';
import { FolderArrowDownIcon, SparklesIcon } from './Icon';
import { useAppContext } from '../context/AppContext';
import { extractVehicleDataFromText } from '../services/geminiService';
import { useToast } from './ToastProvider';
import { Checkbox } from './ui/Checkbox';

interface FolderImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ImportedVehiclePreview extends Partial<Vehicle> {
    previewId: string;
    folderName: string;
    imageObjectURL?: string;
    isSelected: boolean;
    isProcessed: boolean;
}

const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

const FolderImportModal: React.FC<FolderImportModalProps> = ({ isOpen, onClose }) => {
  const { addMultipleVehicles } = useAppContext();
  const { addToast } = useToast();
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [previews, setPreviews] = useState<ImportedVehiclePreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const directoryInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setPreviews([]);
      setIsAnimatingOut(false);
    }, 200);
  };
  
  const handleDirectoryFilesSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) {
          return;
      }

      try {
          setIsLoading(true);
          setPreviews([]);
          setProcessingStatus('Lese Ordnerstruktur...');

          // Group files by their parent directory using webkitRelativePath
          const folders = Array.from(files).reduce((acc, file) => {
              const pathParts = (file as any).webkitRelativePath.split('/');
              if (pathParts.length > 1) {
                  const folderName = pathParts[0];
                  if (!acc[folderName]) {
                      acc[folderName] = [];
                  }
                  acc[folderName].push(file);
              }
              return acc;
          }, {} as Record<string, File[]>);

          const vehicleFolders: ImportedVehiclePreview[] = Object.keys(folders).map(name => ({
              previewId: name,
              folderName: name,
              isSelected: true,
              isProcessed: false,
          }));

          setPreviews(vehicleFolders);
          
          for (let i = 0; i < vehicleFolders.length; i++) {
              const folderName = vehicleFolders[i].folderName;
              setProcessingStatus(`Analysiere Fahrzeug ${i + 1}/${vehicleFolders.length}: ${folderName}`);
              
              const filesInFolder = folders[folderName];
              let descriptionText = '';
              let imageFile: File | null = null;
              
              for (const file of filesInFolder) {
                  if (file.type.startsWith('image/') && !imageFile) {
                      imageFile = file;
                  } else if (file.name.toLowerCase().includes('info.txt')) {
                      descriptionText = await file.text();
                  }
              }

              const imageObjectURL = imageFile ? URL.createObjectURL(imageFile) : undefined;
              const imageUrl = imageFile ? await fileToDataURL(imageFile) : '';

              const aiData = await extractVehicleDataFromText(descriptionText, folderName);
              
              setPreviews(prev => prev.map(p => 
                  p.previewId === folderName 
                  ? { 
                      ...p, 
                      ...aiData,
                      description: aiData.description || descriptionText,
                      imageUrls: imageUrl ? [imageUrl] : [],
                      imageObjectURL: imageObjectURL,
                      isProcessed: true
                    } 
                  : p
              ));
          }
          setProcessingStatus('Analyse abgeschlossen.');
          
      } catch (error) {
          console.error('Error processing directory:', error);
          addToast('Fehler beim Verarbeiten des Ordners.', 'error');
      } finally {
          setIsLoading(false);
          // Reset file input to allow selecting the same folder again
          if (event.target) {
            event.target.value = '';
          }
      }
  };


  const handleToggleSelection = (previewId: string) => {
      setPreviews(prev => prev.map(p => p.previewId === previewId ? {...p, isSelected: !p.isSelected} : p));
  };
  
  const handleImport = () => {
      const vehiclesToImport: Omit<Vehicle, 'id'>[] = previews
          .filter(p => p.isSelected && p.isProcessed)
          .map(p => {
              return {
                  make: p.make || 'Unbekannt',
                  model: p.model || p.folderName,
                  title: p.title || p.folderName,
                  description: p.description || '',
                  year: p.year || new Date().getFullYear(),
                  price: p.price || 0,
                  mileage: p.mileage || 0,
                  fuelType: p.fuelType || 'Benzin',
                  transmission: p.transmission || 'Manuell',
                  status: 'Verfügbar',
                  firstRegistration: p.firstRegistration || '',
                  color: p.color || '',
                  features: p.features || [],
                  imageUrls: p.imageUrls || [],
              };
          });

      if (vehiclesToImport.length > 0) {
          addMultipleVehicles(vehiclesToImport);
          addToast(`${vehiclesToImport.length} Fahrzeug(e) erfolgreich importiert.`, 'success');
      }
      handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`} onClick={handleClose}>
        <div className={`bg-card rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`} onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-text-primary">Bestand aus Ordner importieren</h2>
              <p className="text-sm text-text-secondary">Wählen Sie Ihren Hauptordner. Die KI analysiert die darin enthaltenen Unterordner.</p>
            </div>

            <div className="p-6 flex-grow overflow-y-auto">
                {previews.length === 0 ? (
                    <div className="text-center flex flex-col items-center justify-center h-full">
                        <FolderArrowDownIcon className="w-16 h-16 text-gray-300 mb-4"/>
                        <button onClick={() => directoryInputRef.current?.click()} disabled={isLoading} className="bg-primary text-white font-semibold py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-lg hover:shadow-primary/40 flex items-center gap-2">
                             {isLoading ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                             ) : 'Ordner auswählen'}
                        </button>
                        <input
                            type="file"
                            ref={directoryInputRef}
                            onChange={handleDirectoryFilesSelected}
                            className="hidden"
                            {...{ webkitdirectory: "", directory: "" }}
                        />
                        {isLoading && <p className="mt-4 text-text-secondary animate-pulse">{processingStatus}</p>}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {previews.map(p => (
                             <div key={p.previewId} className={`p-3 rounded-lg border flex items-center gap-4 transition-all ${p.isSelected ? 'bg-primary/10 border-primary/30' : 'bg-secondary'}`}>
                                <Checkbox checked={p.isSelected} onChange={() => handleToggleSelection(p.previewId)} className="h-5 w-5"/>
                                <img src={p.imageObjectURL} alt={p.folderName} className="w-24 h-16 object-cover rounded-md bg-gray-200"/>
                                <div className="flex-grow">
                                    <p className="font-bold text-text-primary">{p.isProcessed ? (p.title || p.folderName) : p.folderName}</p>
                                    <p className="text-sm text-text-secondary">
                                      {p.isProcessed ? `CHF ${p.price?.toLocaleString('de-CH') || 'N/A'} | ${p.mileage?.toLocaleString('de-CH') || 'N/A'} km` : 'Wird analysiert...'}
                                    </p>
                                </div>
                                {!p.isProcessed && <SparklesIcon className="w-5 h-5 text-primary animate-spin" />}
                             </div>
                        ))}
                    </div>
                )}
            </div>
            
            {previews.length > 0 && (
              <div className="p-4 bg-secondary/50 border-t flex justify-between items-center">
                  <span className="text-sm text-text-secondary font-medium">{previews.filter(p=>p.isSelected).length} von {previews.length} Fahrzeugen ausgewählt</span>
                  <div>
                      <button onClick={handleClose} className="px-6 py-2 rounded-lg bg-gray-200 text-text-secondary font-semibold hover:bg-gray-300 transition-colors mr-3">Abbrechen</button>
                      <button onClick={handleImport} className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors">{`Importieren`}</button>
                  </div>
              </div>
            )}
        </div>
    </div>
  );
};

export default FolderImportModal;