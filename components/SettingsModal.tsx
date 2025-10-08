import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { ArrowUpTrayIcon } from './Icon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const THEME_COLORS = [
    { name: 'Blau (Standard)', hex: '#007aff' },
    { name: 'Rot', hex: '#ff3b30' },
    { name: 'Grün', hex: '#34c759' },
    { name: 'Orange', hex: '#ff9500' },
    { name: 'Violett', hex: '#af52de' },
    { name: 'Grau', hex: '#8e8e93' },
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { branding, setBranding } = useAppContext();
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBranding({ customLogo: event.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleResetSettings = () => {
      setBranding({ customLogo: null, themeColor: THEME_COLORS[0].hex });
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-card rounded-2xl shadow-2xl w-full max-w-lg ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-text-primary">Einstellungen</h2>
          <p className="text-sm text-text-secondary">Passen Sie das Erscheinungsbild der App an.</p>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-3">Eigenes Logo</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center border">
                {branding.customLogo ? (
                  <img src={branding.customLogo} alt="Custom Logo" className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="text-xs text-text-secondary text-center">Kein Logo</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm bg-gray-200 text-text-secondary font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowUpTrayIcon className="w-4 h-4" /> Logo hochladen
              </button>
              <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
            </div>
          </div>
          
          <div>
             <h3 className="text-lg font-semibold text-text-primary mb-3">Farbschema</h3>
             <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {THEME_COLORS.map(color => (
                     <button key={color.hex} onClick={() => setBranding({ themeColor: color.hex })} className="text-center group">
                        <div 
                            className={`w-full aspect-square rounded-lg border-2 transition-all ${branding.themeColor === color.hex ? 'border-primary scale-105' : 'border-transparent hover:scale-105'}`}
                            style={{ backgroundColor: color.hex }}
                        />
                        <span className={`text-xs mt-1 transition-colors ${branding.themeColor === color.hex ? 'text-primary font-semibold' : 'text-text-secondary group-hover:text-text-primary'}`}>{color.name}</span>
                    </button>
                ))}
             </div>
          </div>
        </div>
        
        <div className="p-4 bg-secondary/50 border-t flex justify-between items-center">
          <button onClick={handleResetSettings} className="text-sm text-text-secondary hover:text-red-500 font-semibold transition-colors">
            Auf Standard zurücksetzen
          </button>
          <button
            onClick={handleClose}
            className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;