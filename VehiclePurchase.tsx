import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { CAR_BRANDS_SWISS, UI_STRINGS, YEARS_RANGE, FUEL_TYPE_OPTIONS, TRANSMISSION_OPTIONS } from './constants';
import { type MarketListing, type SearchSource } from './types';
import { getMarketDataWithGoogleSearch, getSearchParamsFromQuery, generatePurchaseInsights } from './services/geminiService';
import { SparklesIcon, SearchIcon, TagIcon } from './components/Icon';
import PurchaseInquiryModal from './components/PurchaseInquiryModal';
import { MarketListingSkeleton } from './components/SkeletonLoader';
import { Label } from './components/ui/Label';
import { Input } from './components/ui/Input';
import { Select } from './components/ui/Select';
import { Textarea } from './components/ui/Textarea';
import { cn } from './lib/utils';

interface SearchFilters {
    make: string;
    model: string;
    year: string;
    fuelType: string;
    transmission: string;
    mileage: string;
    price: string;
}

const VehiclePurchase: React.FC = () => {
    const initialFilters: SearchFilters = {
        make: '', model: '', year: '', fuelType: '',
        transmission: '', mileage: '', price: '',
    };
    
    const [naturalQuery, setNaturalQuery] = useState('');
    const [filters, setFilters] = useState<SearchFilters>(initialFilters);
    const [isLoading, setIsLoading] = useState(false);
    const [isParsingQuery, setIsParsingQuery] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [results, setResults] = useState<{ listings: MarketListing[], sources: SearchSource[] } | null>(null);
    const [modalListing, setModalListing] = useState<MarketListing | null>(null);
    const [aiInsight, setAiInsight] = useState<string | null>(null);
    const [highlightedFields, setHighlightedFields] = useState<Set<string>>(new Set());
    
    const modelsForSelectedMake = useMemo(() => {
        return CAR_BRANDS_SWISS.find(b => b.name === filters.make)?.models || [];
    }, [filters.make]);

    useEffect(() => {
        if (highlightedFields.size > 0) {
            const timer = setTimeout(() => setHighlightedFields(new Set()), 2000);
            return () => clearTimeout(timer);
        }
    }, [highlightedFields]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleMakeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, make: e.target.value, model: '' }));
    };

    const handleSearch = useCallback(async (currentFilters: SearchFilters) => {
        const hasFilters = Object.values(currentFilters).some(v => v !== '');
        if (!hasFilters) {
            setError("Bitte füllen Sie die Suchkriterien aus.");
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setResults(null);
        
        try {
            const query = {
                Marke: currentFilters.make,
                Modell: currentFilters.model,
                Jahrgang: currentFilters.year,
                Treibstoff: currentFilters.fuelType,
                Getriebe: currentFilters.transmission,
                "Max. Kilometerstand": currentFilters.mileage,
                "Max. Preis": currentFilters.price,
            };
            const data = await getMarketDataWithGoogleSearch(query);
            setResults(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleAiAssist = async () => {
        if (!naturalQuery) {
            setError("Bitte geben Sie Ihre Wünsche in das Textfeld ein.");
            return;
        }
        setIsParsingQuery(true);
        setError(null);
        setAiInsight(null);
        setResults(null);
        try {
            const [params, insight] = await Promise.all([
                getSearchParamsFromQuery(naturalQuery),
                generatePurchaseInsights(naturalQuery)
            ]);
            
            const newFilters = { ...initialFilters, ...params };
            setFilters(newFilters);
            setAiInsight(insight);

            const newHighlighted = new Set(Object.keys(params));
            setHighlightedFields(newHighlighted);
            
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
        } finally {
            setIsParsingQuery(false);
        }
    };
    
    const handleOpenInquiryModal = (listing: MarketListing) => {
        setModalListing(listing);
    };

    return (
        <>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-3xl mx-auto">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary">{UI_STRINGS.PURCHASE_HEADING}</h1>
                    <p className="mt-3 text-lg text-text-secondary">{UI_STRINGS.PURCHASE_SUBHEADING}</p>
                </div>
                
                <div className="mt-8 bg-card p-6 rounded-2xl shadow-lg border border-gray-200/80">
                    <h2 className="text-xl font-bold text-text-primary mb-4">Ankauf-Assistent</h2>
                    <div className="relative mb-6">
                        <Textarea
                            value={naturalQuery}
                            onChange={(e) => setNaturalQuery(e.target.value)}
                            placeholder={UI_STRINGS.AI_ASSISTANT_PLACEHOLDER}
                            className="w-full p-4 pr-36 border rounded-xl bg-secondary focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200"
                            rows={3}
                        />
                        <button
                            onClick={handleAiAssist}
                            disabled={isParsingQuery || isLoading}
                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary text-white font-semibold py-2 px-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center space-x-2 disabled:opacity-60"
                        >
                            <SparklesIcon className={`w-5 h-5 ${isParsingQuery ? 'animate-spin' : ''}`} />
                            <span className="hidden sm:inline">Filter anwenden</span>
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
                        <FormField label={UI_STRINGS.MAKE} isHighlighted={highlightedFields.has('make')}>
                            <Select name="make" value={filters.make} onChange={handleMakeChange}>
                                <option value="">Alle Marken</option>
                                {CAR_BRANDS_SWISS.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                            </Select>
                        </FormField>
                        <FormField label={UI_STRINGS.MODEL} isHighlighted={highlightedFields.has('model')}>
                            <Select name="model" value={filters.model} onChange={handleChange} disabled={!filters.make}>
                                <option value="">Alle Modelle</option>
                                {modelsForSelectedMake.map(m => <option key={m} value={m}>{m}</option>)}
                            </Select>
                        </FormField>
                         <FormField label={UI_STRINGS.YEAR} isHighlighted={highlightedFields.has('year')}>
                            <Select name="year" value={filters.year} onChange={handleChange}>
                                <option value="">Max. Jahrgang</option>
                                {YEARS_RANGE.map(y => <option key={y} value={y}>{y}</option>)}
                            </Select>
                        </FormField>
                        <FormField label={UI_STRINGS.FUEL} isHighlighted={highlightedFields.has('fuelType')}>
                            <Select name="fuelType" value={filters.fuelType} onChange={handleChange}>
                                <option value="">Alle</option>
                                {FUEL_TYPE_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                            </Select>
                        </FormField>
                        <FormField label={UI_STRINGS.TRANSMISSION} isHighlighted={highlightedFields.has('transmission')}>
                            <Select name="transmission" value={filters.transmission} onChange={handleChange}>
                                <option value="">Alle</option>
                                {TRANSMISSION_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                            </Select>
                        </FormField>
                         <FormField label="Max. Preis (CHF)" isHighlighted={highlightedFields.has('price')}>
                            <Input type="number" name="price" value={filters.price} onChange={handleChange} placeholder="z.B. 50000" />
                        </FormField>
                        <FormField label="Max. KM-Stand" isHighlighted={highlightedFields.has('mileage')}>
                            <Input type="number" name="mileage" value={filters.mileage} onChange={handleChange} placeholder="z.B. 100000" />
                        </FormField>
                         <div className="col-span-full lg:col-span-1">
                            <button onClick={() => handleSearch(filters)} disabled={isLoading || isParsingQuery} className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-lg hover:shadow-primary/40">
                                {isLoading ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    <SearchIcon className="w-5 h-5"/>
                                )}
                                <span>{isLoading ? 'Suche...' : UI_STRINGS.SEARCH_BUTTON}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {error && <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-lg text-center max-w-4xl mx-auto">{error}</div>}

                <div className="mt-10">
                     {aiInsight && <AiInsightBox text={aiInsight} />}

                     {isLoading && (
                        <div className="space-y-4 max-w-4xl mx-auto mt-8">
                            <h2 className="text-2xl font-bold text-text-primary text-center animate-pulse">Suche Angebote...</h2>
                            {Array.from({ length: 3 }).map((_, i) => <MarketListingSkeleton key={i} />)}
                        </div>
                     )}

                     {results && (
                        <div className="max-w-4xl mx-auto mt-8">
                             <h2 className="text-2xl font-bold text-text-primary mb-6">{UI_STRINGS.SEARCH_RESULTS} ({results.listings.length} gefunden)</h2>
                             {results.listings.length > 0 ? (
                                <div className="space-y-4">
                                    {results.listings.map(listing => (
                                        <MarketListingCard key={listing.id} listing={listing} onInquire={() => handleOpenInquiryModal(listing)} />
                                    ))}
                                </div>
                             ) : (
                                 <div className="text-center py-12 bg-card rounded-xl">
                                    <h3 className="text-lg font-medium text-text-primary">Keine Angebote gefunden</h3>
                                    <p className="mt-1 text-sm text-text-secondary">Versuchen Sie, Ihre Suchkriterien anzupassen.</p>
                                </div>
                             )}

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


const FormField: React.FC<{ label: string; children: React.ReactNode, isHighlighted?: boolean }> = ({ label, children, isHighlighted }) => (
    <div className={cn('transition-all duration-300', isHighlighted && 'animate-highlight rounded-lg p-1 -m-1')}>
        <Label>{label}</Label>
        {children}
    </div>
);


const AiInsightBox: React.FC<{ text: string }> = ({ text }) => (
  <div className="bg-blue-50 border border-blue-200/80 p-4 rounded-xl flex items-start gap-4 animate-fade-in-up max-w-4xl mx-auto">
    <SparklesIcon className="w-8 h-8 text-blue-500 flex-shrink-0 mt-0.5" />
    <div>
      <h3 className="font-bold text-blue-800">KI-Einschätzung</h3>
      <p className="text-sm text-blue-700">{text}</p>
    </div>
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


export default VehiclePurchase;