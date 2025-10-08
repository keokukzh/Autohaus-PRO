import React from 'react';
import { AILogoIcon } from './Icon';

interface AgentProcessingOverlayProps {
  statusText: string;
}

const AgentProcessingOverlay: React.FC<AgentProcessingOverlayProps> = ({ statusText }) => {
  return (
    <div className="absolute inset-0 bg-card/95 backdrop-blur-sm flex flex-col items-center justify-center z-20 animate-fade-in-fast">
      <AILogoIcon className="w-16 h-16 text-primary animate-spin-slow" />
      <h3 className="mt-4 text-lg font-bold text-text-primary">AI Onboarding Agent arbeitet...</h3>
      <p className="mt-1 text-text-secondary animate-pulse">{statusText}</p>
    </div>
  );
};

export default AgentProcessingOverlay;
