import React, { useState, useEffect } from 'react';
import { UI_STRINGS } from '../constants';
import { ShoppingCartIcon, Bars3Icon, XMarkIcon, Cog6ToothIcon, ChartPieIcon, ChatBubbleLeftRightIcon } from './Icon';
import { useAppContext } from '../context/AppContext';
import { Button } from './ui/Button';
import { DialogTrigger } from './ui/Dialog';

const DefaultLogo = () => (
    <img 
        src="data:image/png;base64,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" 
        alt="AIDevelo.AI Logo" 
        className="h-10 w-auto"
    />
);

interface HeaderProps {
    onNavigate: (page: 'dashboard' | 'price-check' | 'buy' | 'analytics' | 'inbox') => void;
    currentPage: 'dashboard' | 'price-check' | 'buy' | 'analytics' | 'inbox';
    onOpenSettings: () => void;
    onAddVehicleClick: () => void;
}

interface NavLinkProps {
    onClick: () => void;
    isActive: boolean;
    children: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ onClick, isActive, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors duration-200 ${
            isActive ? 'bg-card text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'
        }`}
    >
        {children}
    </button>
);

const Header: React.FC<HeaderProps> = ({ onNavigate, currentPage, onOpenSettings, onAddVehicleClick }) => {
    const { branding } = useAppContext();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        if (isMenuOpen) {
            setIsMenuOpen(false);
        }
    }, [currentPage]);

    const navItems = (
        <>
            <NavLink onClick={() => onNavigate('dashboard')} isActive={currentPage === 'dashboard'}>
                {UI_STRINGS.DASHBOARD_TITLE}
            </NavLink>
             <NavLink onClick={() => onNavigate('inbox')} isActive={currentPage === 'inbox'}>
                 <div className="flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="w-4 h-4" />
                    {UI_STRINGS.INBOX_TITLE}
                </div>
            </NavLink>
            <NavLink onClick={() => onNavigate('analytics')} isActive={currentPage === 'analytics'}>
                 <div className="flex items-center gap-2">
                    <ChartPieIcon className="w-4 h-4" />
                    Analyse
                </div>
            </NavLink>
            <NavLink onClick={() => onNavigate('price-check')} isActive={currentPage === 'price-check'}>
                {UI_STRINGS.PRICE_CHECK_TITLE}
            </NavLink>
            <NavLink onClick={() => onNavigate('buy')} isActive={currentPage === 'buy'}>
                <div className="flex items-center gap-2">
                    <ShoppingCartIcon className="w-4 h-4" />
                    {UI_STRINGS.PURCHASE_TITLE}
                </div>
            </NavLink>
        </>
    );
    
    const AppLogo = () => branding.customLogo 
      ? <img src={branding.customLogo} alt="Custom Logo" className="h-10 w-auto object-contain" />
      : <DefaultLogo />;
      
    const handleLogoClick = () => onNavigate('dashboard');
    const handleLogoKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleLogoClick();
        }
    };

    return (
        <>
            <header className="bg-card/80 backdrop-blur-lg border-b border-gray-200/60 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative flex justify-between items-center py-3">
                        {/* Left Side: Logo & Title */}
                        <div 
                            className="flex items-center space-x-4 cursor-pointer" 
                            onClick={handleLogoClick}
                            role="button"
                            tabIndex={0}
                            onKeyDown={handleLogoKeyDown}
                            aria-label="Go to dashboard"
                        >
                            <AppLogo />
                            <h1 className="text-xl font-bold text-text-primary hidden sm:block whitespace-nowrap">
                                Autohandel Pro
                            </h1>
                        </div>

                        {/* Center: Desktop Navigation */}
                        <nav className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-secondary p-1.5 rounded-full items-center space-x-1">
                            {navItems}
                        </nav>

                        {/* Right Side: Actions */}
                        <div className="flex items-center space-x-2">
                             <button
                                onClick={onOpenSettings}
                                className="p-2.5 rounded-lg text-text-secondary hover:text-primary hover:bg-secondary transition-colors"
                                aria-label="Einstellungen"
                            >
                                <Cog6ToothIcon className="w-6 h-6" />
                            </button>
                            <Button onClick={onAddVehicleClick}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-0 sm:mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                <span className="hidden sm:block">{UI_STRINGS.ADD_VEHICLE}</span>
                            </Button>
                            <button
                                onClick={() => setIsMenuOpen(true)}
                                className="md:hidden p-2 rounded-lg text-text-primary hover:bg-secondary transition-colors"
                                aria-label="Menü öffnen"
                            >
                                <Bars3Icon className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <div className={`fixed inset-0 z-50 bg-background/95 backdrop-blur-lg transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} >
                <div className={`p-4 transition-transform duration-300 ${isMenuOpen ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
                    <div className="flex justify-between items-center mb-16">
                         <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onNavigate('dashboard')}>
                            <AppLogo />
                            <h1 className="text-xl font-bold text-text-primary">Autohandel Pro</h1>
                        </div>
                        <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-lg text-text-primary hover:bg-secondary transition-colors" aria-label="Menü schliessen">
                            <XMarkIcon className="w-7 h-7" />
                        </button>
                    </div>
                    <nav className="flex flex-col items-center space-y-8">
                        <button onClick={() => onNavigate('dashboard')} className="text-2xl font-semibold text-text-secondary hover:text-primary transition-colors">{UI_STRINGS.DASHBOARD_TITLE}</button>
                        <button onClick={() => onNavigate('inbox')} className="text-2xl font-semibold text-text-secondary hover:text-primary transition-colors">{UI_STRINGS.INBOX_TITLE}</button>
                        <button onClick={() => onNavigate('analytics')} className="text-2xl font-semibold text-text-secondary hover:text-primary transition-colors">Analyse</button>
                        <button onClick={() => onNavigate('price-check')} className="text-2xl font-semibold text-text-secondary hover:text-primary transition-colors">{UI_STRINGS.PRICE_CHECK_TITLE}</button>
                        <button onClick={() => onNavigate('buy')} className="text-2xl font-semibold text-text-secondary hover:text-primary transition-colors">{UI_STRINGS.PURCHASE_TITLE}</button>
                    </nav>
                </div>
            </div>
        </>
    );
};

export default Header;