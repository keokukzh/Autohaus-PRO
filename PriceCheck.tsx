
import React, { useState, useMemo } from 'react';
import { CAR_BRANDS_SWISS, UI_STRINGS, YEARS_RANGE, FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from './constants';
import CarIllustrations from './components/CarIllustrations';
import { type MarketListing, type SearchSource } from './types';
import { getMarketDataWithGoogleSearch } from './services/geminiService';
import { SparklesIcon, SearchIcon, TagIcon } from './components/Icon';
import PurchaseInquiryModal from './components/PurchaseInquiryModal';
import { MarketListingSkeleton } from './components/SkeletonLoader';

const PriceCheck: React.FC = () => {
    const initialFilters = {
        make: '',
        model: '',
        year: new Date().getFullYear().toString(),
        fuelType: '',
        transmission: '',
        mileage: '',
        price: '',
    };
    
    const [filters, setFilters] = useState(initialFilters);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<{ listings: MarketListing[], sources: SearchSource[] } | null>(null);

    const [modalListing, setModalListing] = useState<MarketListing | null>(null);
    
    const modelsForSelectedMake = useMemo(() => {
        return CAR_BRANDS_SWISS.find(b => b.name === filters.make)?.models || [];
    }, [filters.make]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleMakeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, make: e.target.value, model: '' }));
    };

    const handleSearch = async () => {
        if (!filters.make || !filters.model || !filters.year) {
            setError("Bitte füllen Sie mindestens Marke, Modell und Jahr aus.");
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setResults(null);
        
        try {
            const query = {
                Marke: filters.make,
                Modell: filters.model,
                Jahrgang: filters.year,
                Treibstoff: filters.fuelType,
                Getriebe: filters.transmission,
                Kilometerstand: filters.mileage,
                Preis: filters.price,
            };
            const data = await getMarketDataWithGoogleSearch(query);
            setResults(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const averagePrice = useMemo(() => {
        if (!results || results.listings.length === 0) return 0;
        const total = results.listings.reduce((sum, item) => sum + item.price, 0);
        return Math.round(total / results.listings.length);
    }, [results]);

    const handleOpenInquiryModal = (listing: MarketListing) => {
        setModalListing(listing);
    };

    return (
        <>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <div className="text-center">
                    <SparklesIcon className="w-12 h-12 text-primary mx-auto" />
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary mt-4">{UI_STRINGS.PRICE_CHECK_HEADING}</h1>
                    <p className="mt-3 text-lg text-text-secondary max-w-2xl mx-auto">{UI_STRINGS.PRICE_CHECK_SUBHEADING}</p>
                    <CarIllustrations />
                </div>
                
                <div className="mt-8 bg-card p-6 rounded-2xl shadow-lg border border-gray-200/80">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                        <FormField label={UI_STRINGS.MAKE}>
                            <select name="make" value={filters.make} onChange={handleMakeChange} className="form-input">
                                <option value="">Marke wählen...</option>
                                {CAR_BRANDS_SWISS.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                            </select>
                        </FormField>
                        <FormField label={UI_STRINGS.MODEL}>
                            <select name="model" value={filters.model} onChange={handleChange} disabled={!filters.make} className="form-input">
                                <option value="">Modell wählen...</option>
                                {modelsForSelectedMake.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </FormField>
                         <FormField label={UI_STRINGS.YEAR}>
                            <select name="year" value={filters.year} onChange={handleChange} className="form-input">
                                {YEARS_RANGE.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </FormField>
                        <FormField label={UI_STRINGS.FUEL}>
                            <select name="fuelType" value={filters.fuelType} onChange={handleChange} className="form-input">
                                <option value="">Alle</option>
                                {FUEL_TYPE_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </FormField>
                        <FormField label={UI_STRINGS.TRANSMISSION}>
                            <select name="transmission" value={filters.transmission} onChange={handleChange} className="form-input">
                                <option value="">Alle</option>
                                {TRANSMISSION_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </FormField>
                        <FormField label={UI_STRINGS.MILEAGE}>
                            <input type="number" name="mileage" value={filters.mileage} onChange={handleChange} className="form-input" placeholder="z.B. 50000" />
                        </FormField>
                        
                    </div>
                     <div className="mt-6">
                        <button onClick={handleSearch} disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-lg hover:shadow-primary/40">
                            {isLoading ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            ) : (
                                <SearchIcon className="w-5 h-5"/>
                            )}
                            <span>{isLoading ? 'Analysiere Markt...' : 'Marktwert analysieren'}</span>
                        </button>
                    </div>
                </div>

                {error && <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-lg text-center">{error}</div>}

                <div className="mt-10">
                     {isLoading && (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold text-text-primary text-center animate-pulse">Suche Angebote...</h2>
                            {Array.from({ length: 3 }).map((_, i) => <MarketListingSkeleton key={i} />)}
                        </div>
                     )}
                     {results && (
                        <div>
                             <h2 className="text-2xl font-bold text-text-primary mb-2">{UI_STRINGS.MARKET_ANALYSIS_FOR} {filters.make} {filters.model}</h2>
                             <div className="flex flex-col sm:flex-row gap-4 mb-6">
                                <div className="bg-green-100 p-4 rounded-lg flex-1 text-center">
                                    <p className="text-sm font-medium text-green-800">{UI_STRINGS.AVERAGE_MARKET_PRICE}</p>
                                    <p className="text-3xl font-bold text-green-900">CHF {averagePrice.toLocaleString('de-CH')}</p>
                                </div>
                                 <div className="bg-blue-100 p-4 rounded-lg flex-1 text-center">
                                    <p className="text-sm font-medium text-blue-800">{UI_STRINGS.LISTINGS_FOUND}</p>
                                    <p className="text-3xl font-bold text-blue-900">{results.listings.length}</p>
                                </div>
                             </div>

                             <div className="space-y-4">
                                {results.listings.map(listing => (
                                    <MarketListingCard key={listing.id} listing={listing} onInquire={() => handleOpenInquiryModal(listing)} />
                                ))}
                             </div>

                             {results.sources.length > 0 && (
                                 <div className="mt-8 pt-6 border-t">
                                     <h3 className="text-lg font-semibold text-text-primary">Datenquellen</h3>
                                     <ul className="list-disc list-inside mt-2 text-sm text-text-secondary space-y-1">
                                        {results.sources.map(source => (
                                            <li key={source.uri}><a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{source.title || source.uri}</a></li>
                                        ))}
                                     </ul>
                                 </div>
                             )}
                        </div>
                     )}
                </div>
            </div>
        </main>
        <PurchaseInquiryModal
            isOpen={!!modalListing}
            onClose={() => setModalListing(null)}
            vehicle={modalListing}
        />
        </>
    );
};


const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-text-secondary mb-1">{label}</label>
        {children}
    </div>
);


const MarketListingCard: React.FC<{ listing: MarketListing, onInquire: () => void }> = ({ listing, onInquire }) => {
    return (
        <div className="bg-card p-4 rounded-xl border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                 <img src={listing.imageUrl} alt={listing.title} className="w-full sm:w-40 h-32 sm:h-24 object-cover rounded-md flex-shrink-0" />
                 <div className="flex-1 min-w-0">
                     <p className="text-xs text-text-secondary">{listing.platform}</p>
                     <a href={listing.url} target="_blank" rel="noopener noreferrer" className="font-bold text-text-primary hover:text-primary truncate block">{listing.title}</a>
                     <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-text-secondary">
                        <span>{listing.year}</span>
                        <span>{listing.mileage.toLocaleString('de-CH')} km</span>
                        <span>{listing.fuelType}</span>
                        <span>{listing.transmission}</span>
                     </div>
                 </div>
                 <div className="w-full sm:w-auto text-left sm:text-right flex-shrink-0 border-t sm:border-t-0 sm:border-l border-gray-200/50 pt-4 sm:pt-0 sm:pl-4 mt-4 sm:mt-0 ml-0 sm:ml-4">
                     <p className="text-xl font-extrabold text-primary">CHF {listing.price.toLocaleString('de-CH')}</p>
                     <button onClick={onInquire} className="mt-2 text-sm bg-primary/10 text-primary font-semibold py-1.5 px-3 rounded-md hover:bg-primary/20 transition-colors flex items-center gap-1.5">
                        <TagIcon className="w-4 h-4" />
                        Kaufanfrage
                     </button>
                 </div>
            </div>
        </div>
    );
};


export default PriceCheck;
