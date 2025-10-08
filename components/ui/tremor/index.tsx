import React from 'react';
import { cn } from '../../../lib/utils';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);


// Main Card component
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('rounded-lg border border-gray-200/80 bg-card text-text-primary shadow-sm', className)}
      {...props}
    />
  )
);
Card.displayName = 'Card';

// Title component for cards
const Title = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-base font-medium text-text-secondary', className)} {...props} />
  )
);
Title.displayName = 'Title';

// Metric component for large numbers
const Metric = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn('text-2xl font-bold text-text-primary sm:text-3xl', className)} {...props} />
  )
);
Metric.displayName = 'Metric';

// Flex component for layouts
const Flex = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center', className)} {...props} />
  )
);
Flex.displayName = 'Flex';


// DonutChart component
interface DonutChartProps {
  data: {
    name: string;
    value: number;
    color: string;
  }[];
}

const DonutChart: React.FC<DonutChartProps> = ({ data }) => {
  const chartData = {
    labels: data.map(item => item.name),
    datasets: [
      {
        data: data.map(item => item.value),
        backgroundColor: data.map(item => item.color),
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
            label: function(context: any) {
                let label = context.label || '';
                if (label) {
                    label += ': ';
                }
                if (context.parsed !== null) {
                    label += context.parsed;
                }
                return label;
            }
        }
      }
    },
  };

  const totalValue = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="relative h-48 w-48 mx-auto">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm text-text-secondary">Total</p>
          <Metric>{totalValue}</Metric>
        </div>
      </div>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};


// BarList component
interface BarListItem {
  name: string;
  value: number;
  href?: string;
}

interface BarListProps {
  data: BarListItem[];
  className?: string;
  currency?: string;
}

const BarList: React.FC<BarListProps> = ({ data, className, currency = '' }) => {
  const maxValue = Math.max(...data.map(item => item.value), 0);

  return (
    <div className={cn('space-y-3', className)}>
      {data.map((item, index) => (
        <div key={item.name + '-' + index} className="space-y-1">
          <div className="flex justify-between items-center text-sm">
            <p className="text-text-primary truncate">{item.name}</p>
            <p className="font-medium text-text-primary">
                {currency}{item.value.toLocaleString('de-CH')}
            </p>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};


export { Card, Title, Metric, Flex, DonutChart, BarList };
