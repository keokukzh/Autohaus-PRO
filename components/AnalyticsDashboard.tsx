import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { StatsCardSkeleton } from './SkeletonLoader';
import FilterControls from './FilterControls';
import Charts from './Charts';
import { ArrowLeftIcon } from './Icon';
import { type Vehicle } from '../types';
import { Card, Title, Metric, Flex, DonutChart, BarList } from './ui/tremor';

interface AnalyticsDashboardProps {
    onNavigateBack: () => void;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onNavigateBack }) => {
    const { isLoading, stats, filteredVehicles } = useAppContext();
    
    const statusDistribution = useMemo(() => {
        if (filteredVehicles.length === 0) return [];
        const counts = filteredVehicles.reduce((acc, v) => {
            acc[v.status] = (acc[v.status] || 0) + 1;
            return acc;
        }, {} as Record<Vehicle['status'], number>);

        const statusColors: Record<Vehicle['status'], string> = {
            'Verfügbar': '#10b981', // green-500
            'Reserviert': '#f97316', // orange-500
            'Verkauft': '#ef4444', // red-500
        };

        return Object.entries(counts)
          .map(([name, value]) => ({
            name,
            value,
            color: statusColors[name as Vehicle['status']] || '#6b7280', // gray-500
          }))
          // FIX: Explicitly cast sorting values to Number to prevent TypeScript errors.
          .sort((a, b) => Number(b.value) - Number(a.value));

    }, [filteredVehicles]);

    const mostValuableVehicles = useMemo(() => {
        return [...filteredVehicles]
            .filter(v => v.status !== 'Verkauft')
            // FIX: Explicitly cast sorting values to Number to prevent TypeScript errors.
            .sort((a, b) => Number(b.price) - Number(a.price))
            .slice(0, 5)
            .map(v => ({
                name: `${v.make} ${v.model}`,
                value: v.price,
            }));
    }, [filteredVehicles]);


    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <button onClick={onNavigateBack} className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-text-primary mb-4 transition-colors">
                    <ArrowLeftIcon className="w-5 h-5" />
                    Zurück zum Dashboard
                </button>

                <h1 className="text-3xl font-extrabold text-text-primary mb-6">Bestandsanalyse</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {isLoading ? (
                        <>
                           <StatsCardSkeleton />
                           <StatsCardSkeleton />
                           <StatsCardSkeleton />
                           <StatsCardSkeleton />
                        </>
                    ) : (
                        <>
                           <Card className="p-4 sm:p-6">
                                <Title>Gesamtwert</Title>
                                <Metric>CHF {stats.totalValue.toLocaleString('de-CH')}</Metric>
                           </Card>
                           <Card className="p-4 sm:p-6">
                                <Title>Fahrzeuge im Bestand</Title>
                                <Metric>{stats.totalVehicles.toString()}</Metric>
                           </Card>
                           <Card className="p-4 sm:p-6">
                                <Title>Durchschnittspreis</Title>
                                <Metric>CHF {stats.averagePrice.toLocaleString('de-CH')}</Metric>
                           </Card>
                           <Card className="p-4 sm:p-6">
                                <Title>Verkauft (Monat)</Title>
                                <Metric>{stats.soldThisMonth.toString()}</Metric>
                           </Card>
                        </>
                    )}
                </div>

                <FilterControls />
                
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
                    <div className="lg:col-span-3">
                        <Charts />
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <Card className="p-4 sm:p-6">
                            <Title>Fahrzeug-Status</Title>
                            {statusDistribution.length > 0 ? (
                                <Flex className="mt-4 justify-between items-center">
                                    <div className="w-1/2">
                                        <DonutChart data={statusDistribution} />
                                    </div>
                                    <div className="w-1/2 space-y-2">
                                        {statusDistribution.map(item => (
                                            <div key={item.name} className="flex items-center justify-between">
                                                <Flex>
                                                    <span className="h-2.5 w-2.5 rounded-full mr-2" style={{ backgroundColor: item.color }}/>
                                                    <p className="text-sm text-text-secondary">{item.name}</p>
                                                </Flex>
                                                <p className="text-sm font-medium text-text-primary">{item.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </Flex>
                            ) : (
                                <p className="text-sm text-text-secondary mt-4 text-center">Keine Statusdaten verfügbar.</p>
                            )}
                        </Card>
                        
                         <Card className="p-4 sm:p-6">
                             <Title>Top 5 Wertvollste Fahrzeuge</Title>
                             <BarList data={mostValuableVehicles} className="mt-4" currency="CHF " />
                         </Card>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AnalyticsDashboard;