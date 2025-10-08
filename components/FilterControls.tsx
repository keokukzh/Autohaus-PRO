import React, { useMemo } from 'react';
import { type Filters } from '../types';
import { useAppContext } from '../context/AppContext';

const initialFilters: Filters = {
    make: '',
    model: '',
    year: '',
    minPrice: '',
    maxPrice: '',
};

const FilterControls: React.FC = () => {
  const { allVehicles, filters, setFilters } = useAppContext();

  const makes = useMemo(() => [...new Set(allVehicles.map(v => v.make))].sort(), [allVehicles]);
  const models = useMemo(() => {
    if (!filters.make) return [];
    return [...new Set(allVehicles.filter(v => v.make === filters.make).map(v => v.model))].sort();
  }, [allVehicles, filters.make]);
  // FIX: Coerce years to numbers for sorting to prevent runtime errors if `v.year` is a string.
  const years = useMemo(() => [...new Set(allVehicles.map(v => v.year))].sort((a, b) => Number(b) - Number(a)), [allVehicles]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleMakeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({
      ...filters,
      make: e.target.value,
      model: '', // Reset model when make changes
    });
  };

  const handleReset = () => {
    setFilters(initialFilters);
  };

  return (
    <div className="bg-card p-4 rounded-xl shadow-sm border border-gray-200/80 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
            {/* Make */}
            <div className="col-span-2 sm:col-span-1">
                <label htmlFor="make" className="block text-sm font-medium text-text-secondary">Marke</label>
                <select id="make" name="make" value={filters.make} onChange={handleMakeChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300/50 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-secondary">
                    <option value="">Alle Marken</option>
                    {makes.map(make => <option key={make} value={make}>{make}</option>)}
                </select>
            </div>

            {/* Model */}
            <div className="col-span-2 sm:col-span-1">
                <label htmlFor="model" className="block text-sm font-medium text-text-secondary">Modell</label>
                <select id="model" name="model" value={filters.model} onChange={handleChange} disabled={!filters.make} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300/50 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-secondary disabled:bg-gray-200/50 disabled:cursor-not-allowed">
                    <option value="">Alle Modelle</option>
                    {models.map(model => <option key={model} value={model}>{model}</option>)}
                </select>
            </div>

            {/* Year */}
            <div>
                <label htmlFor="year" className="block text-sm font-medium text-text-secondary">Jahrgang</label>
                <select id="year" name="year" value={filters.year} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300/50 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md bg-secondary">
                    <option value="">Alle Jahre</option>
                    {/* FIX: Removed 'as any' cast. The value will be coerced to a string, which is valid. */}
                    {years.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
            </div>

            {/* Min Price */}
            <div>
                <label htmlFor="minPrice" className="block text-sm font-medium text-text-secondary">Preis von (CHF)</label>
                <input type="number" name="minPrice" id="minPrice" value={filters.minPrice} onChange={handleChange} className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300/50 rounded-md bg-secondary" placeholder="z.B. 10000" />
            </div>

            {/* Max Price */}
            <div>
                <label htmlFor="maxPrice" className="block text-sm font-medium text-text-secondary">Preis bis (CHF)</label>
                <input type="number" name="maxPrice" id="maxPrice" value={filters.maxPrice} onChange={handleChange} className="mt-1 focus:ring-primary focus:border-primary block w-full shadow-sm sm:text-sm border-gray-300/50 rounded-md bg-secondary" placeholder="z.B. 50000" />
            </div>
            
            {/* Reset Button */}
            <div>
                 <button onClick={handleReset} className="w-full justify-center inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-text-secondary bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                    Zurücksetzen
                </button>
            </div>
        </div>
    </div>
  );
};

export default FilterControls;