/**
 * Route comparison cards component displaying analyzed routes.
 */

import { 
  Trophy, 
  AlertTriangle, 
  Clock, 
  Route as RouteIcon, 
  Gauge,
  ChevronRight,
  AlertOctagon
} from 'lucide-react';
import type { RouteOption, RiskTier } from '../types/routing';
import { RISK_BG_COLORS } from '../types/routing';

interface RouteCardsProps {
  routes: RouteOption[];
  selectedRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
  recommendationSummary: string;
}

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function RiskPill({ tier, miles }: { tier: RiskTier; miles: number }) {
  if (miles === 0) return null;
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${RISK_BG_COLORS[tier]}`}>
      {miles.toFixed(0)} mi
    </span>
  );
}

function RouteCard({ 
  route, 
  isSelected, 
  onClick 
}: { 
  route: RouteOption; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  const { ranking, score } = route;
  const mileage = score.mileage_by_risk;
  const isRecommended = ranking.is_recommended;
  const hasNoTravel = score.has_no_travel;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border transition-all ${
        isSelected
          ? 'bg-blue-500/10 border-blue-500/50 ring-1 ring-blue-500/50'
          : 'bg-slate-700/30 border-slate-600 hover:border-slate-500 hover:bg-slate-700/50'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
            isRecommended ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-slate-300'
          }`}>
            {ranking.rank}
          </span>
          <span className="font-semibold text-slate-200">{route.label}</span>
          {isRecommended && (
            <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Trophy className="w-3 h-3" />
              Recommended
            </span>
          )}
        </div>
        <ChevronRight className={`w-5 h-5 transition-transform ${isSelected ? 'rotate-90 text-blue-400' : 'text-slate-500'}`} />
      </div>

      {/* No Travel Warning */}
      {hasNoTravel && (
        <div className="mb-3 p-2 bg-purple-500/10 border border-purple-500/30 rounded-md flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-purple-400 flex-shrink-0" />
          <span className="text-xs text-purple-300">
            Contains {mileage.no_travel_miles.toFixed(0)} mi of No Travel conditions
          </span>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="flex items-center gap-1.5">
          <RouteIcon className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-300">{route.distance_miles.toFixed(0)} mi</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-300">{formatDuration(route.duration_hours)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Gauge className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-300">{score.average_risk_score.toFixed(1)}/5</span>
        </div>
      </div>

      {/* Risk Mileage Pills */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <RiskPill tier="Low" miles={mileage.low_miles} />
        <RiskPill tier="Moderate" miles={mileage.moderate_miles} />
        <RiskPill tier="High" miles={mileage.high_miles} />
        <RiskPill tier="Severe" miles={mileage.severe_miles} />
        <RiskPill tier="No Travel" miles={mileage.no_travel_miles} />
      </div>

      {/* Recommendation Reason */}
      <p className="text-xs text-slate-400 line-clamp-2">
        {ranking.recommendation_reason}
      </p>

      {/* Warnings */}
      {ranking.warnings.length > 0 && (
        <div className="mt-2 space-y-1">
          {ranking.warnings.slice(0, 2).map((warning, idx) => (
            <div key={idx} className="flex items-start gap-1.5 text-xs text-amber-400">
              <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-1">{warning}</span>
            </div>
          ))}
        </div>
      )}
    </button>
  );
}

export function RouteCards({ 
  routes, 
  selectedRouteId, 
  onSelectRoute,
  recommendationSummary 
}: RouteCardsProps) {
  if (routes.length === 0) {
    return (
      <div className="p-4 text-center text-slate-500">
        <RouteIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Enter trip details and calculate routes to see comparison</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Recommendation Summary */}
      <div className="p-3 bg-slate-700/30 border border-slate-600 rounded-lg">
        <p className="text-sm text-slate-300">{recommendationSummary}</p>
      </div>

      {/* Route Cards */}
      <div className="space-y-3">
        {routes.map((route) => (
          <RouteCard
            key={route.id}
            route={route}
            isSelected={selectedRouteId === route.id}
            onClick={() => onSelectRoute(route.id)}
          />
        ))}
      </div>
    </div>
  );
}
