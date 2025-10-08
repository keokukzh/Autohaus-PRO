import React, { useMemo } from 'react';
import { type Filters } from '../types';
import { useAppContext } from '../context/AppContext';
import { Combobox } from './ui/Combobox';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Button } from './ui/Button';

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
  const years = useMemo(() => [...new Set(allVehicles.map(v => v.year))].sort((a, b) => Number(b) - Number(a)), [allVehicles]);

  const handleChange = (name: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleMakeChange = (value: string) => {
    setFilters(prev => ({
      ...prev,
      make: value,
      model: '', // Reset model when make changes
    }));
  };

  const handleReset = () => {
    setFilters(initialFilters);
  };

  return (
    <div className="bg-card p-4 rounded-xl shadow-sm border border-gray-200/80 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
            <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="make">Marke</Label>
                <Combobox 
                    items={makes.map(make => ({ value: make, label: make }))}
                    value={filters.make}
                    onChange={handleMakeChange}
                    placeholder="Alle Marken"
                    searchPlaceholder="Marke suchen..."
                    emptyText="Keine Marke gefunden."
                />
            </div>

            <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="model">Modell</Label>
                <Combobox 
                    items={models.map(model => ({ value: model, label: model }))}
                    value={filters.model}
                    onChange={value => handleChange('model', value)}
                    placeholder="Alle Modelle"
                    searchPlaceholder="Modell suchen..."
                    emptyText="Kein Modell gefunden."
                    disabled={!filters.make}
                />
            </div>

            <div>
                <Label htmlFor="year">Jahrgang</Label>
                <Combobox 
                    items={years.map(year => ({ value: String(year), label: String(year) }))}
                    value={filters.year}
                    onChange={value => handleChange('year', value)}
                    placeholder="Alle Jahre"
                    searchPlaceholder="Jahr suchen..."
                    emptyText="Kein Jahr gefunden."
                />
            </div>

            <div>
                <Label htmlFor="minPrice">Preis von (CHF)</Label>
                <Input type="number" name="minPrice" id="minPrice" value={filters.minPrice} onChange={(e) => handleChange('minPrice', e.target.value)} placeholder="z.B. 10000" />
            </div>

            <div>
                <Label htmlFor="maxPrice">Preis bis (CHF)</Label>
                <Input type="number" name="maxPrice" id="maxPrice" value={filters.maxPrice} onChange={(e) => handleChange('maxPrice', e.target.value)} placeholder="z.B. 50000" />
            </div>
            
            <div>
                 <Button onClick={handleReset} variant="outline" className="w-full">
                    Zurücksetzen
                </Button>
            </div>
        </div>
    </div>
  );
};

export default FilterControls;
