import React, { useState } from 'react';
import { Charts } from './Charts';
import { ChartPieIcon } from './Icon';

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AnalyticsModal: React.FC<AnalyticsModalProps> = ({ isOpen, onClose }) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-card rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
            <ChartPieIcon className="w-6 h-6 text-primary" />
            <span>Bestandsanalyse</span>
          </h2>
          <p className="text-sm text-text-secondary">Detaillierte Aufschlüsselung Ihres aktuellen Fahrzeugbestands.</p>
        </div>

        <div className="p-6 flex-grow overflow-y-auto">
          <Charts />
        </div>

        <div className="p-4 bg-secondary/50 border-t flex justify-end">
          <button onClick={handleClose} className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 transition-colors">
            Schliessen
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsModal;
