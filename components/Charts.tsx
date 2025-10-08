import React, { useMemo } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { useAppContext } from '../context/AppContext';
import { type Vehicle } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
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
    // FIX: Explicitly cast to Number to prevent potential type errors during sorting.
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
        },
      ],
    };
  }, [filteredVehicles]);
  
  const fuelTypeData = useMemo(() => {
    const data = aggregateData(filteredVehicles, 'fuelType');
    // FIX: Explicitly cast to Number to prevent potential type errors during sorting.
    const sortedData = Object.entries(data).sort((a,b) => Number(b[1]) - Number(a[1]));
    return {
        labels: sortedData.map(d => d[0]),
        datasets: [
            {
                data: sortedData.map(d => d[1]),
                backgroundColor: [
                    '#3b82f6', // blue-500
                    '#10b981', // emerald-500
                    '#f97316', // orange-500
                    '#ef4444', // red-500
                ],
                borderColor: '#ffffff',
                borderWidth: 2,
            }
        ]
    }
  }, [filteredVehicles]);
  
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Fahrzeuge pro Marke',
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
        }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' as const },
      title: {
        display: true,
        text: 'Verteilung Treibstoffart',
        font: { size: 16, weight: '600' },
        color: '#1c1c1e',
        padding: { bottom: 20 }
      },
    },
  };

  if (filteredVehicles.length === 0) {
    return null; // Don't show charts if there is no data
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
        <div className="lg:col-span-3 bg-card p-6 rounded-xl shadow-sm border border-gray-200/80">
            <div className="h-80">
                <Bar options={barOptions} data={brandData} />
            </div>
        </div>
        <div className="lg:col-span-2 bg-card p-6 rounded-xl shadow-sm border border-gray-200/80">
             <div className="h-80">
                <Pie options={pieOptions} data={fuelTypeData} />
            </div>
        </div>
    </div>
  );
};

export default Charts;
