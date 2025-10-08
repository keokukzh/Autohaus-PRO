import React, { useMemo } from 'react';

const SvgWrapper: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
  <svg className={className} fill="currentColor" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    {children}
  </svg>
);

const AudiLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 6.082a5.918 5.918 0 100 11.836 5.918 5.918 0 000-11.836zm0 2.727a3.191 3.191 0 110 6.382 3.191 3.191 0 010-6.382zM6.082 0a5.918 5.918 0 100 11.836A5.918 5.918 0 006.082 0zm0 2.727a3.191 3.191 0 110 6.382 3.191 3.191 0 010-6.382zm11.836 0a5.918 5.918 0 100 11.836 5.918 5.918 0 000-11.836zm0 2.727a3.191 3.191 0 110 6.382 3.191 3.191 0 010-6.382zM0 12a5.918 5.918 0 1011.836 0A5.918 5.918 0 000 12zm2.727 0a3.191 3.191 0 116.382 0 3.191 3.191 0 01-6.382 0zm21.273 0a5.918 5.918 0 10-11.836 0 5.918 5.918 0 0011.836 0zm-2.727 0a3.191 3.191 0 11-6.382 0 3.191 3.191 0 016.382 0z" /></SvgWrapper>
);
const BmwLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.938 5.503L12 10.38v8.117l3.938-4.877V5.503zm-7.876 0v8.117L12 18.497v-8.118L8.062 5.503zM5.503 8.062L10.38 12l-4.877 3.938H5.503V8.062zm12.994 0v7.876h-3.418L18.497 12l-3.418-3.938h3.418z" /></SvgWrapper>
);
const MercedesLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2.182a9.818 9.818 0 110 19.636A9.818 9.818 0 0112 2.182zm0 1.09L15.42 12H8.58L12 3.272zM3.273 12l3.418-8.58L12 15.42V20.727A8.727 8.727 0 013.273 12zm17.454 0a8.727 8.727 0 01-8.727 8.727V15.42L17.31 3.42 20.727 12z" /></SvgWrapper>
);
const VolkswagenLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-1.09 3.273l-4.364 8.727h2.182L8.182 10.91l.545-1.09h6.546l.545 1.09 1.09-2.182zm2.182 0L17.455 12l-4.364 8.727h-2.182l4.364-8.727h-2.182L12 5.455l-1.09 2.182H8.727l4.364-8.727h2.182z" /></SvgWrapper>
);
const ToyotaLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M21.818 7.636a5.455 5.455 0 10-10.91 0H2.182a10.909 10.909 0 1121.818 0h-2.182zm-5.455 0a5.455 5.455 0 10-10.91 0 5.455 5.455 0 0010.91 0zM12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2.182a9.818 9.818 0 110 19.636A9.818 9.818 0 0112 2.182z" /></SvgWrapper>
);
const PorscheLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 0L3 4.5v15L12 24l9-4.5v-15L12 0zm-6.75 6.281L12 9l6.75-2.719L12 3.562 5.25 6.281zM4.5 18.281V8.438L11.25 11.25v9.563L4.5 18.281zm15 0l-6.75 2.531V11.25L19.5 8.438v9.843z" /></SvgWrapper>
);
const SkodaLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2.182a9.818 9.818 0 110 19.636A9.818 9.818 0 0112 2.182zm-4.364 3.272l8.727 8.727-2.182 2.182-8.727-8.727 2.182-2.182zm6.545-2.181a1.636 1.636 0 11-3.273 0 1.636 1.636 0 013.273 0z" /></SvgWrapper>
);
const TeslaLogo = ({ className }: { className?: string }) => (
  <SvgWrapper className={className}><path d="M12 2.182L3.273 6.545v3.273L12 12l8.727-2.182V6.545L12 2.182zm0 11.999l-8.727 2.182v3.273L12 21.818l8.727-2.182v-3.273L12 14.181zM12 0L0 6v12l12 6 12-6V6L12 0z" /></SvgWrapper>
);

const LOGO_COMPONENTS = [
  AudiLogo, BmwLogo, MercedesLogo, VolkswagenLogo,
  ToyotaLogo, PorscheLogo, SkodaLogo, TeslaLogo
];

const AnimatedLogoBackground: React.FC = () => {
    const logosToRender = useMemo(() => {
        let baseLogos: React.FC<{ className?: string }>[] = [];
        for (let i = 0; i < 20; i++) {
            baseLogos.push(...LOGO_COMPONENTS);
        }
        return baseLogos
            .map(value => ({ value, sort: Math.random() }))
            .sort((a, b) => a.sort - b.sort)
            .map(({ value }) => value);
    }, []);

    const renderLogoGrid = () => (
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-8 md:gap-12 p-6 flex-shrink-0">
            {logosToRender.map((Logo, index) => (
                <div key={index} className="aspect-square flex items-center justify-center">
                    <Logo className="w-full h-full text-gray-900/10" />
                </div>
            ))}
        </div>
    );

    return (
        <div className="fixed inset-0 z-[-10] overflow-hidden" aria-hidden="true">
            <div className="absolute top-0 left-0 flex flex-col animate-scroll-vertical-slow">
                {renderLogoGrid()}
                {renderLogoGrid()}
            </div>
        </div>
    );
};

export default AnimatedLogoBackground;
