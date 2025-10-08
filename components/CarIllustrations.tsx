import React from 'react';

const CarIllustrations: React.FC = () => {
  return (
    <div className="mt-12 w-full max-w-4xl mx-auto">
      <svg
        viewBox="0 0 800 150"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        style={{ filter: 'url(#sketch-filter)' }}
      >
        <defs>
          <filter id="sketch-filter">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Car 1: Hatchback */}
          <g transform="translate(50, 40) scale(0.9)">
            <path d="M10 50 Q15 40, 30 40 L70 40 Q85 40, 90 50 L100 70 L10 70 Z" />
            <path d="M30 40 L40 25 L60 25 L70 40" />
            <rect x="42" y="27" width="16" height="12" />
            <circle cx="25" cy="70" r="8" />
            <circle cx="85" cy="70" r="8" />
          </g>
          {/* Car 2: SUV */}
          <g transform="translate(250, 15) scale(1.1)">
            <path d="M10 60 Q12 50, 20 50 L80 50 Q85 50, 90 55 L100 75 L10 75 Z" />
            <path d="M20 50 L30 30 L70 30 L80 50" />
            <rect x="32" y="32" width="15" height="15" />
            <rect x="53" y="32" width="15" height="15" />
            <circle cx="25" cy="75" r="10" />
            <circle cx="85" cy="75" r="10" />
            <path d="M0 75 H15 M95 75 H110" />
          </g>
          {/* Car 3: Sports Car */}
          <g transform="translate(500, 50) scale(0.9)">
            <path d="M10 55 Q20 40, 40 40 L80 40 Q100 45, 110 55 L120 70 L0 70 Z" />
            <path d="M30 42 L45 30 L75 30 L85 42" />
            <circle cx="20" cy="70" r="8" />
            <circle cx="100" cy="70" r="8" />
            <path d="M90 50 L110 50" />
          </g>
          {/* Car 4: Convertible */}
          <g transform="translate(680, 45) scale(0.85)">
            <path d="M10 70 L30 70 L40 50 L90 50 L100 70 L120 70" />
            <path d="M10 70 Q 5 60, 10 50 L20 50" />
            <path d="M120 70 Q 125 60, 120 50 L100 50" />
            <path d="M20 50 L40 50" />
            <circle cx="25" cy="70" r="8" />
            <circle cx="105" cy="70" r="8" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default CarIllustrations;
