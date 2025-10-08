import React, { createContext, useContext, useState, useMemo, ReactNode, useEffect } from 'react';
import { type Vehicle, type Filters, type Stats, type VehicleDocument } from '../types';
import { MOCK_VEHICLES } from '../constants';

const LOCAL_STORAGE_KEY_VEHICLES = 'autohandel_vehicles';
const LOCAL_STORAGE_KEY_BRANDING = 'autohandel_branding';
const DEFAULT_THEME_COLOR = '#007aff';

const initialFilters: Filters = {
  make: '', model: '', year: '', minPrice: '', maxPrice: '',
};

interface BrandingSettings {
    customLogo: string | null;
    themeColor: string;
}

interface AppContextType {
  isLoading: boolean;
  allVehicles: Vehicle[];
  filteredVehicles: Vehicle[];
  stats: Stats;
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  deleteVehicle: (vehicleId: string) => void;
  addMultipleVehicles: (vehicles: Omit<Vehicle, 'id'>[]) => void;
  branding: BrandingSettings;
  setBranding: (settings: Partial<BrandingSettings>) => void;
  addDocumentToVehicle: (vehicleId: string, document: VehicleDocument) => void;
  deleteDocumentFromVehicle: (vehicleId: string, documentId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const hexToRgb = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}` : '0 122 255';
};

const applyTheme = (color: string) => {
    const rgb = hexToRgb(color);
    document.documentElement.style.setProperty('--color-primary-rgb', rgb);
};

export const AppContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [branding, setBrandingState] = useState<BrandingSettings>({
      customLogo: null,
      themeColor: DEFAULT_THEME_COLOR
  });

  useEffect(() => {
    // Load vehicles
    try {
        const storedVehicles = localStorage.getItem(LOCAL_STORAGE_KEY_VEHICLES);
        if (storedVehicles) {
            setVehicles(JSON.parse(storedVehicles));
        } else {
            setVehicles(MOCK_VEHICLES); // First time load
        }
    } catch (error) {
        console.error("Could not load vehicles from local storage", error);
        setVehicles(MOCK_VEHICLES);
    }

    // Load branding
     try {
        const storedBranding = localStorage.getItem(LOCAL_STORAGE_KEY_BRANDING);
        if (storedBranding) {
            const parsedBranding = JSON.parse(storedBranding);
            setBrandingState(parsedBranding);
            applyTheme(parsedBranding.themeColor || DEFAULT_THEME_COLOR);
        } else {
            applyTheme(DEFAULT_THEME_COLOR);
        }
    } catch (error) {
        console.error("Could not load branding from local storage", error);
        applyTheme(DEFAULT_THEME_COLOR);
    }


    setIsLoading(false);
  }, []);
  
  const setBranding = (settings: Partial<BrandingSettings>) => {
      setBrandingState(prev => {
          const newSettings = { ...prev, ...settings };
          if(settings.themeColor) {
              applyTheme(settings.themeColor);
          }
          localStorage.setItem(LOCAL_STORAGE_KEY_BRANDING, JSON.stringify(newSettings));
          return newSettings;
      });
  };

  const updateAndStoreVehicles = (newVehicles: Vehicle[]) => {
      setVehicles(newVehicles);
      localStorage.setItem(LOCAL_STORAGE_KEY_VEHICLES, JSON.stringify(newVehicles));
  };

  const addVehicle = (vehicleData: Omit<Vehicle, 'id'>) => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `v_${new Date().getTime()}`,
    };
    updateAndStoreVehicles([newVehicle, ...vehicles]);
  };

  const addMultipleVehicles = (vehiclesData: Omit<Vehicle, 'id'>[]) => {
    const newVehicles: Vehicle[] = vehiclesData.map(vehicleData => ({
        ...vehicleData,
        id: `v_${new Date().getTime()}_${Math.random().toString(36).substr(2, 9)}`,
    }));
    updateAndStoreVehicles([...newVehicles, ...vehicles]);
  };

  const updateVehicle = (updatedVehicle: Vehicle) => {
    updateAndStoreVehicles(vehicles.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
  };
  
  const deleteVehicle = (vehicleId: string) => {
      updateAndStoreVehicles(vehicles.filter(v => v.id !== vehicleId));
  }

  const addDocumentToVehicle = (vehicleId: string, document: VehicleDocument) => {
    const newVehicles = vehicles.map(v => {
      if (v.id === vehicleId) {
        const newDocs = [...(v.documents || []), document];
        return { ...v, documents: newDocs };
      }
      return v;
    });
    updateAndStoreVehicles(newVehicles);
  };

  const deleteDocumentFromVehicle = (vehicleId: string, documentId: string) => {
      const newVehicles = vehicles.map(v => {
          if (v.id === vehicleId) {
              const newDocs = (v.documents || []).filter(doc => doc.id !== documentId);
              return { ...v, documents: newDocs };
          }
          return v;
      });
      updateAndStoreVehicles(newVehicles);
  };

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      const { make, model, year, minPrice, maxPrice } = filters;
      if (make && v.make !== make) return false;
      if (model && v.model !== model) return false;
      if (year && v.year.toString() !== year) return false;
      if (minPrice && v.price < parseInt(minPrice, 10)) return false;
      if (maxPrice && v.price > parseInt(maxPrice, 10)) return false;
      return true;
    });
  }, [vehicles, filters]);

  const stats = useMemo(() => {
    const soldThisMonthVehicles = vehicles.filter(v => v.status === 'Verkauft');
    const totalValue = vehicles.reduce((sum, v) => sum + (v.status !== 'Verkauft' ? v.price : 0), 0);
    const availableVehicles = vehicles.filter(v => v.status !== 'Verkauft');
    const availableVehiclesCount = availableVehicles.length;

    return {
      totalVehicles: availableVehiclesCount,
      totalValue,
      averagePrice: availableVehiclesCount > 0 ? Math.round(totalValue / availableVehiclesCount) : 0,
      soldThisMonth: soldThisMonthVehicles.length,
    };
  }, [vehicles]);

  const value = {
    isLoading,
    allVehicles: vehicles,
    filteredVehicles,
    stats,
    filters,
    setFilters,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addMultipleVehicles,
    branding,
    setBranding,
    addDocumentToVehicle,
    deleteDocumentFromVehicle,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
