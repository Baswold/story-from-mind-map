import React from 'react';

/**
 * Generic loading skeleton component
 */
export function Skeleton({
  className = '',
  width,
  height,
}: {
  className?: string;
  width?: string | number;
  height?: string | number;
}) {
  const style = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  return (
    <div
      className={`bg-gray-200 rounded animate-pulse ${className}`}
      style={style}
      aria-label="Loading..."
    />
  );
}

/**
 * Loading skeleton for story editor
 */
export function StoryEditorSkeleton() {
  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Skeleton width={20} height={20} />
          <Skeleton width={100} height={20} />
          <Skeleton width={150} height={16} />
        </div>
        <div className="flex gap-2">
          <Skeleton width={160} height={40} className="rounded-lg" />
          <Skeleton width={140} height={40} className="rounded-lg" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-3">
        <Skeleton width="100%" height={20} />
        <Skeleton width="95%" height={20} />
        <Skeleton width="98%" height={20} />
        <Skeleton width="92%" height={20} />
        <Skeleton width="100%" height={20} />
        <Skeleton width="88%" height={20} />
        <Skeleton width="96%" height={20} />
        <Skeleton width="100%" height={20} />
      </div>
    </div>
  );
}

/**
 * Loading skeleton for flowchart view
 */
export function FlowchartSkeleton() {
  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Skeleton width={20} height={20} />
          <Skeleton width={120} height={20} />
          <Skeleton width={140} height={16} />
        </div>
        <Skeleton width={120} height={40} className="rounded-lg" />
      </div>

      {/* Legend */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <Skeleton width={12} height={12} className="rounded" />
            <Skeleton width={60} height={14} />
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div className="flex-1 p-6">
        <div className="grid grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} height={100} className="rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Loading skeleton for settings
 */
export function SettingsSkeleton() {
  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Skeleton width={20} height={20} />
          <Skeleton width={80} height={20} />
        </div>
        <Skeleton width={140} height={40} className="rounded-lg" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Section 1 */}
        <div className="space-y-4">
          <Skeleton width={200} height={20} />
          <Skeleton width="100%" height={16} />
          <div className="space-y-4">
            <div>
              <Skeleton width={100} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
            <div>
              <Skeleton width={80} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
            <div>
              <Skeleton width={60} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="space-y-4">
          <Skeleton width={240} height={20} />
          <Skeleton width="100%" height={16} />
          <div className="space-y-4">
            <div>
              <Skeleton width={100} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
            <div>
              <Skeleton width={80} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
            <div>
              <Skeleton width={60} height={14} className="mb-2" />
              <Skeleton width="100%" height={40} className="rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Loading skeleton for a card
 */
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <Skeleton width={180} height={24} className="mb-4" />
      <Skeleton width="100%" height={16} className="mb-2" />
      <Skeleton width="90%" height={16} className="mb-2" />
      <Skeleton width="95%" height={16} />
    </div>
  );
}

/**
 * Loading skeleton for a list
 */
export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {[...Array(items)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200">
          <Skeleton width={40} height={40} className="rounded-full" />
          <div className="flex-1">
            <Skeleton width={200} height={16} className="mb-2" />
            <Skeleton width={300} height={14} />
          </div>
          <Skeleton width={80} height={32} className="rounded-lg" />
        </div>
      ))}
    </div>
  );
}
