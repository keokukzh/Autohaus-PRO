import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { ChartPieIcon, TagIcon } from './Icon';
import { type Vehicle } from '../types';

interface AnalyticsPreviewProps {
    onNavigateToAnalytics: () => void;
}

const AnalyticsPreview: React.FC<AnalyticsPreviewProps> = ({ onNavigateToAnalytics }) => {
    const { filteredVehicles, stats } = useAppContext();

    const topBrand = useMemo(() => {
        if (filteredVehicles.length === 0) return { name: 'N/A', value: 0 };
        const brandCounts = filteredVehicles.reduce((acc, v) => {
            acc[v.make] = (acc[v.make] || 0) + v.price;
            return acc;
        }, {} as Record<string, number>);

        // FIX: Explicitly cast sorting values to Number to prevent TypeScript errors.
        const top = Object.entries(brandCounts).sort((a,b) => Number(b[1]) - Number(a[1]))[0];
        return { name: top[0], value: top[1] };
    }, [filteredVehicles]);

    const topFuelType = useMemo(() => {
        if (filteredVehicles.length === 0) return 'N/A';
         const fuelCounts = filteredVehicles.reduce((acc, v) => {
            acc[v.fuelType] = (acc[v.fuelType] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        // FIX: Explicitly cast sorting values to Number to prevent TypeScript errors.
        return Object.entries(fuelCounts).sort((a,b) => Number(b[1]) - Number(a[1]))[0][0];
    }, [filteredVehicles]);

    return (
        <div 
            onClick={onNavigateToAnalytics}
            className="bg-card p-6 rounded-xl shadow-sm border border-gray-200/80 cursor-pointer group transition-all duration-300 hover:shadow-lg hover:border-primary/50 hover:-translate-y-1"
        >
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                    <ChartPieIcon className="w-6 h-6 text-primary" />
                    Bestandsanalyse
                </h2>
                <span className="text-sm font-semibold text-primary group-hover:underline">
                    Details anzeigen &rarr;
                </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoBox label="Fahrzeuge" value={stats.totalVehicles.toString()} />
                <InfoBox label="Gesamtwert" value={`CHF ${stats.totalValue.toLocaleString('de-CH')}`} />
                <InfoBox label="Wertvollste Marke" value={topBrand.name} subValue={`(CHF ${topBrand.value.toLocaleString('de-CH')})`} />
                <InfoBox label="Häufigster Treibstoff" value={topFuelType} />
            </div>
        </div>
    );
};

const InfoBox: React.FC<{label: string, value: string, subValue?: string}> = ({ label, value, subValue }) => (
    <div className="bg-secondary/60 p-4 rounded-lg">
        <p className="text-xs font-medium text-text-secondary uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-text-primary truncate">{value}</p>
        {subValue && <p className="text-xs text-text-secondary -mt-1">{subValue}</p>}
    </div>
);

export default AnalyticsPreview;
