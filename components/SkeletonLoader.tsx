import React from 'react';

export const SkeletonBase = ({ className }: { className?: string }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
);

export const StatsCardSkeleton: React.FC = () => (
  <div className="bg-card p-6 rounded-xl shadow-sm border border-gray-200/80 flex items-center space-x-4">
    <SkeletonBase className="w-12 h-12 rounded-full" />
    <div className="flex-1 space-y-2">
      <SkeletonBase className="h-4 w-24" />
      <SkeletonBase className="h-6 w-32" />
    </div>
  </div>
);

export const VehicleCardSkeleton: React.FC = () => (
  <div className="bg-card rounded-xl shadow-sm border border-gray-200/80 overflow-hidden flex flex-col">
    <SkeletonBase className="w-full h-48" />
    <div className="p-5 flex flex-col flex-grow">
      <SkeletonBase className="h-4 w-1/3 mb-2" />
      <SkeletonBase className="h-5 w-full mb-3" />
      <SkeletonBase className="h-8 w-1/2 mb-4" />
      <div className="grid grid-cols-2 gap-4 mb-4">
        <SkeletonBase className="h-4 w-full" />
        <SkeletonBase className="h-4 w-full" />
        <SkeletonBase className="h-4 w-full" />
        <SkeletonBase className="h-4 w-full" />
      </div>
      <div className="mt-auto pt-4 flex space-x-2">
        <SkeletonBase className="h-10 w-full rounded-lg" />
        <SkeletonBase className="h-10 w-12 rounded-lg" />
      </div>
    </div>
  </div>
);

export const VehicleTileSkeleton: React.FC = () => (
    <div className="bg-card rounded-lg shadow-sm border border-gray-200/80 overflow-hidden flex flex-col">
        <SkeletonBase className="w-full h-24" />
        <div className="p-2 space-y-2">
            <SkeletonBase className="h-3 w-1/2" />
            <SkeletonBase className="h-4 w-3/4" />
            <SkeletonBase className="h-5 w-5/6" />
        </div>
    </div>
);

export const VehicleListItemSkeleton: React.FC = () => (
    <div className="bg-card p-3 rounded-lg border border-gray-200/80 grid grid-cols-12 gap-4 items-center">
        <div className="col-span-1">
            <SkeletonBase className="w-full h-12 rounded-md" />
        </div>
        <div className="col-span-3 space-y-2">
            <SkeletonBase className="h-5 w-full" />
            <SkeletonBase className="h-4 w-3/4" />
        </div>
        <div className="col-span-2">
            <SkeletonBase className="h-6 w-3/4 ml-auto" />
        </div>
        <div className="col-span-1 flex justify-center">
            <SkeletonBase className="h-4 w-12" />
        </div>
        <div className="col-span-2">
            <SkeletonBase className="h-4 w-3/4 ml-auto" />
        </div>
        <div className="col-span-2 flex justify-center">
            <SkeletonBase className="h-6 w-20 rounded-full" />
        </div>
        <div className="col-span-1 flex justify-end space-x-2">
            <SkeletonBase className="h-8 w-8 rounded-md" />
            <SkeletonBase className="h-8 w-8 rounded-md" />
        </div>
    </div>
);

export const MarketListingSkeleton: React.FC = () => (
  <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <SkeletonBase className="w-full sm:w-40 h-32 sm:h-24 rounded-md flex-shrink-0" />
      <div className="flex-1 w-full space-y-2">
        <SkeletonBase className="h-5 w-full" />
        <SkeletonBase className="h-5 w-2/3" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
            <SkeletonBase className="h-4 w-16" />
            <SkeletonBase className="h-4 w-20" />
            <SkeletonBase className="h-4 w-14" />
        </div>
      </div>
      <div className="w-full sm:w-auto text-center sm:text-right flex-shrink-0 border-t sm:border-t-0 sm:border-l border-transparent pt-4 sm:pt-0 sm:pl-4 mt-4 sm:mt-0 ml-0 sm:ml-4">
        <SkeletonBase className="h-8 w-28 mx-auto sm:ml-auto" />
        <SkeletonBase className="h-4 w-20 mx-auto sm:ml-auto mt-2" />
      </div>
    </div>
  </div>
);

export const AnalyticsPreviewSkeleton: React.FC = () => (
    <div className="bg-card p-6 rounded-xl shadow-sm border border-gray-200/80 mb-8">
        <div className="flex justify-between items-center mb-4">
            <SkeletonBase className="h-6 w-48" />
            <SkeletonBase className="h-5 w-24" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
                <SkeletonBase className="h-4 w-20" />
                <SkeletonBase className="h-7 w-28" />
            </div>
            <div className="space-y-2">
                <SkeletonBase className="h-4 w-24" />
                <SkeletonBase className="h-7 w-20" />
            </div>
            <div className="space-y-2">
                <SkeletonBase className="h-4 w-16" />
                <SkeletonBase className="h-7 w-24" />
            </div>
             <div className="space-y-2">
                <SkeletonBase className="h-4 w-20" />
                <SkeletonBase className="h-7 w-16" />
            </div>
        </div>
    </div>
);
