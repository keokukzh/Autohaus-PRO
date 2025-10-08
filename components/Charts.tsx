import React, { useMemo } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { useAppContext } from '../context/AppContext';
import { type Vehicle } from '../types';
import { Card } from './ui/tremor';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const aggregateData = (vehicles: Vehicle[], key: keyof Vehicle) => {
    return vehicles.reduce((acc, vehicle) => {
        const value = vehicle[key];
        if (typeof value === 'string' || typeof value === 'number') {
            const strValue = String(value);
            acc[strValue] = (acc[strValue] || 0) + 1;
        }
        return acc;
    }, {} as Record<string, number>);
};

export const Charts: React.FC = () => {
  const { filteredVehicles } = useAppContext();

  const brandData = useMemo(() => {
    const data = aggregateData(filteredVehicles, 'make');
    const sortedBrands = Object.entries(data).sort((a, b) => Number(b[1]) - Number(a[1]));
    return {
      labels: sortedBrands.map(item => item[0]),
      datasets: [
        {
          label: 'Anzahl Fahrzeuge',
          data: sortedBrands.map(item => item[1]),
          backgroundColor: 'rgba(59, 130, 246, 0.7)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    };
  }, [filteredVehicles]);
  
  const fuelTypeData = useMemo(() => {
    const data = aggregateData(filteredVehicles, 'fuelType');
    const sortedData = Object.entries(data).sort((a,b) => Number(b[1]) - Number(a[1]));
    return {
        labels: sortedData.map(d => d[0]),
        datasets: [
            {
                label: 'Anzahl Fahrzeuge',
                data: sortedData.map(d => d[1]),
                backgroundColor: 'rgba(249, 115, 22, 0.7)',
                borderColor: 'rgba(249, 115, 22, 1)',
                borderWidth: 1,
                borderRadius: 4,
            }
        ]
    }
  }, [filteredVehicles]);
  
   const priceTrendData = useMemo(() => {
    if (filteredVehicles.length === 0) {
      return { labels: [], datasets: [] };
    }

    const pricesByYear = filteredVehicles.reduce((acc, vehicle) => {
      const year = vehicle.year;
      if (!acc[year]) {
        acc[year] = { total: 0, count: 0 };
      }
      acc[year].total += vehicle.price;
      acc[year].count += 1;
      return acc;
    }, {} as Record<number, { total: number; count: number }>);

    const sortedYears = Object.keys(pricesByYear).map(Number).sort((a, b) => a - b);
    
    const averagePrices = sortedYears.map(year => Math.round(pricesByYear[year].total / pricesByYear[year].count));

    return {
      labels: sortedYears,
      datasets: [
        {
          label: 'Durchschnittspreis (CHF)',
          data: averagePrices,
          fill: true,
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderColor: 'rgba(16, 185, 129, 1)',
          tension: 0.2,
          pointBackgroundColor: 'rgba(16, 185, 129, 1)',
          pointBorderColor: '#fff',
          pointHoverRadius: 7,
        },
      ],
    };
  }, [filteredVehicles]);
  
  const baseBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        font: { size: 16, weight: '600' },
        color: '#1c1c1e',
        padding: { bottom: 20 }
      },
    },
    scales: {
        y: {
            beginAtZero: true,
            ticks: {
                stepSize: 1
            }
        },
        x: {
            grid: {
                display: false,
            }
        }
    }
  };
  
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Preis-Entwicklung nach Jahrgang',
        font: { size: 16, weight: '600' },
        color: '#1c1c1e',
        padding: { bottom: 20 }
      },
    },
    scales: {
      y: {
        ticks: {
          callback: (value: string | number) => `CHF ${Number(value).toLocaleString('de-CH')}`
        }
      }
    }
  };

  if (filteredVehicles.length === 0) {
     return (
        <Card className="text-center py-16">
            <h3 className="text-lg font-medium text-text-primary">Keine Daten für die Analyse</h3>
            <p className="mt-1 text-sm text-text-secondary">Die Diagramme werden angezeigt, sobald Fahrzeuge vorhanden sind, die den Filtern entsprechen.</p>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-4 sm:p-6">
                <div className="h-80">
                    <Bar options={{...baseBarOptions, plugins: {...baseBarOptions.plugins, title: {...baseBarOptions.plugins.title, text: 'Fahrzeuge pro Marke'}}}} data={brandData} />
                </div>
            </Card>
            <Card className="p-4 sm:p-6">
                 <div className="h-80">
                    <Bar options={{...baseBarOptions, plugins: {...baseBarOptions.plugins, title: {...baseBarOptions.plugins.title, text: 'Verteilung Treibstoffart'}}}} data={fuelTypeData} />
                </div>
            </Card>
        </div>
         <Card className="p-4 sm:p-6">
            <div className="h-80">
                <Line options={lineOptions} data={priceTrendData} />
            </div>
        </Card>
    </div>
  );
};

export default Charts;
