import React, { useState, useEffect, useCallback } from 'react';
import { type Vehicle, type SalesStrategy } from '../types';
import { generateSalesStrategy } from '../services/geminiService';
import { LightBulbIcon, SparklesIcon, TagIcon, UserGroupIcon, CheckBadgeIcon } from './Icon';

interface SalesStrategyModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle | null;
}

const SalesStrategyModal: React.FC<SalesStrategyModalProps> = ({ isOpen, onClose, vehicle }) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [strategy, setStrategy] = useState<SalesStrategy | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStrategy = useCallback(async () => {
    if (!vehicle) return;
    setIsLoading(true);
    setError(null);
    setStrategy(null);
    try {
      const result = await generateSalesStrategy(vehicle);
      setStrategy(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
    }
  }, [vehicle]);

  useEffect(() => {
    if (isOpen) {
      fetchStrategy();
    }
  }, [isOpen, fetchStrategy]);

  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };

  if (!isOpen || !vehicle) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
              <LightBulbIcon className="w-6 h-6 text-primary" />
              <span>KI-Verkaufsstrategie</span>
            </h2>
            <p className="text-sm text-text-secondary">{vehicle.title}</p>
          </div>
          <button
            onClick={fetchStrategy}
            disabled={isLoading}
            className="text-xs bg-blue-100 text-blue-600 px-3 py-1.5 rounded-md font-semibold flex items-center space-x-1.5 hover:bg-blue-200 disabled:opacity-60 transition-colors"
          >
            <SparklesIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Neu generieren</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {isLoading && <StrategySkeleton />}
          {error && <div className="text-red-500 text-center p-8 bg-red-50 rounded-lg">{error}</div>}
          {strategy && (
            <div className="space-y-6">
              <StrategySection icon={<UserGroupIcon className="w-6 h-6 text-blue-500" />} title="Zielgruppe">
                <p className="text-text-secondary">{strategy.targetAudience}</p>
              </StrategySection>
              <StrategySection icon={<CheckBadgeIcon className="w-6 h-6 text-green-500" />} title="Hauptverkaufsargumente">
                <ul className="list-disc list-inside space-y-2 text-text-secondary">
                  {strategy.keySellingPoints.map((point, i) => <li key={i}>{point}</li>)}
                </ul>
              </StrategySection>
              <StrategySection icon={<TagIcon className="w-6 h-6 text-orange-500" />} title="Preiseinschätzung">
                <p className="text-text-secondary">{strategy.priceAssessment}</p>
              </StrategySection>
            </div>
          )}
        </div>

        <div className="p-4 bg-secondary/50 border-t flex justify-end">
          <button onClick={handleClose} className="px-6 py-2 rounded-lg bg-gray-200 text-text-secondary font-semibold hover:bg-gray-300 transition-colors">
            Schliessen
          </button>
        </div>
      </div>
    </div>
  );
};

const StrategySection: React.FC<{ icon: React.ReactNode, title: string, children: React.ReactNode }> = ({ icon, title, children }) => (
    <div>
        <div className="flex items-center gap-3 mb-2">
            <div className="bg-secondary p-2 rounded-full">{icon}</div>
            <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        </div>
        <div className="pl-12">{children}</div>
    </div>
);

const SkeletonBase = ({ className }: { className?: string }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
);

const StrategySkeleton: React.FC = () => (
    <div className="space-y-6">
        <div>
            <div className="flex items-center gap-3 mb-2">
                <SkeletonBase className="w-10 h-10 rounded-full" />
                <SkeletonBase className="h-6 w-32" />
            </div>
            <div className="pl-12 space-y-2">
                <SkeletonBase className="h-4 w-full" />
                <SkeletonBase className="h-4 w-5/6" />
            </div>
        </div>
        <div>
            <div className="flex items-center gap-3 mb-2">
                <SkeletonBase className="w-10 h-10 rounded-full" />
                <SkeletonBase className="h-6 w-48" />
            </div>
            <div className="pl-12 space-y-2">
                <SkeletonBase className="h-4 w-4/5" />
                <SkeletonBase className="h-4 w-full" />
                <SkeletonBase className="h-4 w-3/4" />
            </div>
        </div>
        <div>
            <div className="flex items-center gap-3 mb-2">
                <SkeletonBase className="w-10 h-10 rounded-full" />
                <SkeletonBase className="h-6 w-40" />
            </div>
            <div className="pl-12 space-y-2">
                <SkeletonBase className="h-4 w-5/6" />
            </div>
        </div>
    </div>
);


export default SalesStrategyModal;
