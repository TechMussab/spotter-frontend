/**
 * Main application component for Weather-Aware Truck Routing.
 */

import { useState, useCallback } from 'react';
import { Truck, Menu, X, AlertCircle } from 'lucide-react';
import { TripForm } from './components/TripForm';
import { RouteCards } from './components/RouteCards';
import { RouteMap } from './components/RouteMap';
import { ForecastHeatmapBar } from './components/ForecastHeatmapBar';
import { ConnectionBadge } from './components/ConnectionBadge';
import { RouteCardSkeleton, MapLoadingSkeleton } from './components/LoadingSkeleton';
import { analyzeRoutes, RoutingApiError } from './api/routingApi';
import type { AnalyzeRequest, AnalyzeResponse } from './types/routing';

function App() {
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResponse | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Heatmap state
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [heatmapMetric, setHeatmapMetric] = useState<'risk' | 'wind' | 'precipitation'>('risk');
  const [forecastHourOffset, setForecastHourOffset] = useState(0);

  // Handle form submission
  const handleSubmit = useCallback(async (request: AnalyzeRequest) => {
    setIsLoading(true);
    setError(null);
    setAnalyzeResult(null);
    setSelectedRouteId(null);

    try {
      const result = await analyzeRoutes(request);
      setAnalyzeResult(result);
      
      // Auto-select recommended route
      if (result.recommended_route_id) {
        setSelectedRouteId(result.recommended_route_id);
      }
    } catch (err) {
      if (err instanceof RoutingApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
      console.error('Route analysis failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle route selection
  const handleSelectRoute = useCallback((routeId: string) => {
    setSelectedRouteId(routeId);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-slate-900 text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 bg-slate-800 border-b border-slate-700 z-20">
        <div className="flex items-center gap-3 md:gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors lg:hidden"
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-lg bg-blue-600">
              <Truck className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-xl font-bold tracking-tight">
                Spotter Weather-Aware Truck Routing
              </h1>
              <p className="text-xs md:text-sm text-slate-400">Dispatch Dashboard</p>
            </div>
            <h1 className="sm:hidden text-lg font-bold">Spotter</h1>
          </div>
        </div>
        
        <ConnectionBadge />
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar */}
        <aside 
          className={`
            absolute lg:relative inset-y-0 left-0 z-10
            w-80 md:w-96 bg-slate-800 border-r border-slate-700
            transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden'}
            flex flex-col
          `}
        >
          {/* Trip Form */}
          <div className="flex-shrink-0 border-b border-slate-700">
            <TripForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              error={error}
            />
          </div>

          {/* Route Cards */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <RouteCardSkeleton />
            ) : analyzeResult ? (
              <RouteCards
                routes={analyzeResult.routes}
                selectedRouteId={selectedRouteId}
                onSelectRoute={handleSelectRoute}
                recommendationSummary={analyzeResult.recommendation_summary}
              />
            ) : (
              <div className="p-6 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-700/50 flex items-center justify-center">
                  <Truck className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-400 text-sm">
                  Enter your trip details above to analyze routes with weather risk assessment.
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* Sidebar overlay for mobile */}
        {sidebarOpen && (
          <div
            className="absolute inset-0 bg-black/50 z-0 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Map Area */}
        <main className="flex-1 flex flex-col relative">
          {/* Map */}
          <div className="flex-1 relative">
            {isLoading && <MapLoadingSkeleton />}
            <RouteMap
              routes={analyzeResult?.routes || []}
              selectedRouteId={selectedRouteId}
              onSelectRoute={handleSelectRoute}
              showHeatmap={showHeatmap}
              heatmapMetric={heatmapMetric}
              forecastHourOffset={forecastHourOffset}
              corridorForecast={analyzeResult?.corridor_forecast || null}
            />
          </div>

          {/* Forecast Heatmap Bar */}
          <ForecastHeatmapBar
            showHeatmap={showHeatmap}
            onToggleHeatmap={setShowHeatmap}
            heatmapMetric={heatmapMetric}
            onMetricChange={setHeatmapMetric}
            forecastHourOffset={forecastHourOffset}
            onForecastHourChange={setForecastHourOffset}
            departureTime={analyzeResult?.departure_datetime || null}
            isDisabled={!analyzeResult}
          />

          {/* Global Warnings Banner */}
          {analyzeResult && analyzeResult.warnings && analyzeResult.warnings.length > 0 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-2xl w-full px-4 z-20">
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    {analyzeResult.warnings.map((warning, idx) => (
                      <p key={idx} className="text-sm text-amber-300 mb-1 last:mb-0">
                        {warning}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Global Error Banner */}
          {error && !isLoading && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-md w-full px-4">
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg backdrop-blur-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-400">Route Analysis Failed</p>
                  <p className="text-sm text-red-300/80 mt-1">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto p-1 hover:bg-red-500/20 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
