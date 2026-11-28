/**
 * Loading skeleton components for smooth loading states.
 */

export function RouteCardSkeleton() {
  return (
    <div className="p-4 space-y-3 animate-pulse">
      {/* Summary skeleton */}
      <div className="p-3 bg-slate-700/30 border border-slate-600 rounded-lg">
        <div className="h-4 bg-slate-600 rounded w-3/4 mb-2" />
        <div className="h-4 bg-slate-600 rounded w-1/2" />
      </div>

      {/* Route cards skeleton */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 bg-slate-700/30 border border-slate-600 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-slate-600 rounded-full" />
            <div className="h-5 bg-slate-600 rounded w-32" />
          </div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="h-4 bg-slate-600 rounded" />
            <div className="h-4 bg-slate-600 rounded" />
            <div className="h-4 bg-slate-600 rounded" />
          </div>
          <div className="flex gap-2 mb-3">
            <div className="h-5 bg-slate-600 rounded-full w-16" />
            <div className="h-5 bg-slate-600 rounded-full w-16" />
          </div>
          <div className="h-3 bg-slate-600 rounded w-full" />
        </div>
      ))}
    </div>
  );
}

export function MapLoadingSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-4">
          <div className="absolute inset-0 border-4 border-slate-700 rounded-full" />
          <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
        </div>
        <p className="text-slate-400">Analyzing routes...</p>
        <p className="text-slate-500 text-sm mt-1">Fetching weather data along corridors</p>
      </div>
    </div>
  );
}

export function FormLoadingOverlay() {
  return (
    <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center z-10">
      <div className="text-center">
        <div className="relative w-12 h-12 mx-auto mb-3">
          <div className="absolute inset-0 border-4 border-slate-700 rounded-full" />
          <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
        </div>
        <p className="text-slate-300 text-sm">Calculating routes...</p>
      </div>
    </div>
  );
}
